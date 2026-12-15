import React, { useLayoutEffect, useRef, useState } from "react";
import {
  Animated as A,
  Easing,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { native, useReduced } from "./Pio";

export const Handoff = React.createContext<A.Value | null>(null);
type Frame = { id: string; order: number; children: React.ReactNode };
type Run = { from: Frame; to: string; t: A.Value; flight: boolean };
export function track(t: A.Value, inputRange: number[], outputRange: number[]) {
  return t.interpolate({ inputRange, outputRange, extrapolate: "clamp" });
}

// Keep the outgoing tree mounted (including its scroll position) only for the
// current animation. A quick second navigation supersedes the previous pair.
export function Switch({
  id,
  order,
  children,
  compact = false,
}: Frame & { compact?: boolean }) {
  const last = useRef<Frame>({ id, order, children });
  const [run, setRun] = useState<Run>();
  const reduced = useReduced();
  const { width } = useWindowDimensions();
  const [shown, setShown] = useState(id);
  // Change the pair before committing a new key. Otherwise React unmounts
  // the old deck first and loses its selected card during the exit.
  if (shown !== id) {
    setShown(id);
    setRun(
      reduced
        ? undefined
        : {
            from: last.current,
            to: id,
            t: new A.Value(0),
            flight: shown === "deck" && id === "answer",
          },
    );
  }
  useLayoutEffect(() => {
    last.current = { id, order, children };
  });
  useLayoutEffect(() => {
    if (!run) return;
    if (reduced) {
      setRun(undefined);
      return;
    }
    const a = A.timing(run.t, {
      toValue: 1,
      duration: run.flight ? 1030 : compact ? 235 : 355,
      easing: run.flight ? Easing.linear : Easing.bezier(0.22, 0.72, 0.18, 1),
      useNativeDriver: native,
    });
    a.start(({ finished }) => {
      if (finished) setRun((old) => (old === run ? undefined : old));
    });
    return () => a.stop();
  }, [run, reduced]);
  const active = run?.to === id && !reduced ? run : undefined;
  const dist =
    (compact ? Math.min(width, 470) : width) *
    (compact ? 0.12 : 1) *
    (order < (active?.from.order ?? order) ? -1 : 1);
  function page(frame: Frame, exit: boolean) {
    const t = active?.t;
    const style = !t
      ? undefined
      : active.flight
        ? { zIndex: exit ? 2 : 1 }
        : {
            opacity: compact
              ? exit
                ? track(t, [0, 0.55], [1, 0])
                : track(t, [0.22, 1], [0, 1])
              : exit
                ? track(t, [0, 1], [1, 0.68])
                : 1,
            transform: [
              {
                translateX: track(
                  t,
                  [0, 1],
                  exit ? [0, -dist * 0.32] : [dist, 0],
                ),
              },
            ],
          };
    return (
      <A.View
        key={frame.id}
        style={[StyleSheet.absoluteFill, style]}
        pointerEvents={exit || active?.flight ? "none" : "auto"}
        accessibilityElementsHidden={exit}
        importantForAccessibility={exit ? "no-hide-descendants" : "auto"}
        aria-hidden={exit}
      >
        {frame.children}
      </A.View>
    );
  }
  return (
    <View style={{ flex: 1, overflow: "hidden", backgroundColor: "white" }}>
      <Handoff.Provider value={active?.flight ? active.t : null}>
        {active && page(active.from, true)}
        {page({ id, order, children }, false)}
      </Handoff.Provider>
    </View>
  );
}

export function Pop({
  children,
  trigger,
}: {
  children: React.ReactNode;
  trigger: boolean;
}) {
  const v = useRef(new A.Value(1)).current;
  const prev = useRef(trigger);
  const reduced = useReduced();
  useLayoutEffect(() => {
    const pulse = trigger && !prev.current && !reduced;
    prev.current = trigger;
    if (!pulse) {
      v.setValue(1);
      return;
    }
    v.setValue(0);
    const run = A.timing(v, {
      toValue: 1,
      duration: 320,
      useNativeDriver: native,
      easing: Easing.linear,
    });
    run.start();
    return () => run.stop();
  }, [trigger, reduced, v]);
  return (
    <A.View
      style={{
        transform: [
          { scale: track(v, [0, 0.33, 0.7, 1], [0.76, 1.22, 0.96, 1]) },
        ],
      }}
    >
      {children}
    </A.View>
  );
}

export function Reveal({
  children,
  enabled = true,
}: {
  children: React.ReactNode;
  enabled?: boolean;
}) {
  const reduced = useReduced();
  const value = useRef(new A.Value(reduced || !enabled ? 1 : 0)).current;
  useLayoutEffect(() => {
    if (reduced || !enabled) {
      value.setValue(1);
      return;
    }
    const animation = A.timing(value, {
      toValue: 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: native,
    });
    animation.start();
    return () => animation.stop();
  }, [enabled, reduced, value]);
  return (
    <A.View
      style={{
        opacity: value,
        transform: [{ translateY: track(value, [0, 1], [12, 0]) }],
      }}
    >
      {children}
    </A.View>
  );
}
