import React, { useEffect, useState } from "react";
import { AccessibilityInfo, Platform, View } from "react-native";
import Motion from "./Motion";

export const native = Platform.OS !== "web";
const Reduced = React.createContext(true);
export const useReduced = () => React.useContext(Reduced);
export function MotionPreference({ children }: { children: React.ReactNode }) {
  const [reduced, set] = useState(true);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(set);
    const listener = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      set,
    );
    return () => listener.remove();
  }, []);
  return <Reduced.Provider value={reduced}>{children}</Reduced.Provider>;
}
const clips = {
  angry: require("../assets/motion/angry.json"),
  cry: require("../assets/motion/cry.json"),
  fly: require("../assets/motion/fly.json"),
  hug: require("../assets/motion/hug.json"),
  deliver: require("../assets/motion/deliver.json"),
};
export function Pio({
  size,
  mode = "fly",
}: {
  size: number;
  mode?: keyof typeof clips | "collect" | "rest";
}) {
  const reduced = useReduced();
  const scene = mode === "collect" || mode === "rest" ? "hug" : mode;
  const side = size * 1.5;
  return (
    <View
      accessible
      accessibilityLabel="Pip, a andorinha carteiro"
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Motion
        source={clips[scene]}
        size={side}
        loop={mode === "fly"}
        frame={
          reduced || mode === "rest"
            ? scene === "angry"
              ? 78
              : scene === "cry"
                ? 53
                : scene === "deliver"
                  ? 18
                  : scene === "fly"
                    ? 39
                    : 120
            : undefined
        }
      />
    </View>
  );
}
