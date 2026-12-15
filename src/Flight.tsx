import React from "react";
import { Animated as A, View, StyleSheet } from "react-native";
import { Pio } from "./Pio";

// Sample a smooth curve once. Each smaller circle follows the same route
// a few milliseconds later, so the streak catches up when Pip stops.
function route(w: number, startX: number) {
  const points = [
    [0, startX, -0.484 * w],
    [0.08, startX + 4, -0.421 * w],
    [0.17, 0.25 * w, -0.566 * w],
    [0.26, -0.13 * w, -0.47 * w],
    [0.35, -0.41 * w, -0.18 * w],
    [0.42, -0.37 * w, 0.095 * w],
    [0.49, -0.17 * w, 0.205 * w],
    [0.57, 0, 0.035 * w],
    [0.635, 0, 0.055 * w],
    [0.73, 0, -0.065 * w],
    [0.82, 0, 0.016 * w],
    [0.9, 0, 0],
    [1, 0, 0],
  ];
  const samples: number[][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p = points[i],
      q = points[i + 1],
      a = points[i - 1] || p,
      b = points[i + 2] || q;
    for (let j = 0; j < 5; j++) {
      const u = j / 5;
      const axis = (k: number) =>
        p[k] +
        (q[k] - p[k]) * u * u * (3 - 2 * u) +
        0.5 * u * (1 - u) * ((1 - u) * (q[k] - a[k]) - u * (b[k] - p[k]));
      samples.push([p[0] + (q[0] - p[0]) * u, axis(1), axis(2)]);
    }
  }
  return [...samples, points[points.length - 1]];
}
export function Flight({
  w,
  startX,
  t,
}: {
  w: number;
  startX: number;
  t: A.Value;
}) {
  const curve = route(w, startX);
  const tween = (inputRange: number[], outputRange: number[]) =>
    t.interpolate({ inputRange, outputRange, extrapolate: "clamp" });
  const follow = (delay = 0) =>
    [1, 2].map((k) => {
      const d = tween(
        curve.map((p) => p[0] + delay),
        curve.map((p) => p[k]),
      );
      return k === 1 ? { translateX: d } : { translateY: d };
    });
  const radius = w * 0.069;
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        { alignItems: "center", justifyContent: "center" },
      ]}
      pointerEvents="none"
    >
      {Array.from({ length: 31 }, (_, j) => {
        const n = 30 - j,
          lag = n * 0.0044,
          r = radius * (1 - 0.029 * n);
        return (
          <A.View
            key={n}
            style={{
              position: "absolute",
              height: r * 2,
              width: r * 2,
              borderRadius: r,
              backgroundColor:
                n > 20 ? "#73caff" : n > 10 ? "#389dff" : "#157afb",
              opacity: tween(
                [0.105 + lag, 0.19 + lag, n ? 0.47 : 0.65, n ? 0.57 : 0.715],
                [0, 1, 1, 0],
              ),
              transform: [
                ...follow(lag),
                {
                  scale: tween(
                    [0.1, 0.22, 0.48, 0.565, 0.65, 0.715],
                    [0.01, 1, 0.95, 1.32, 0.95, 0.01],
                  ),
                },
              ],
            }}
          />
        );
      })}
      {Array.from({ length: 9 }, (_, i) => {
        const a = (2 * Math.PI * i) / 9,
          d = tween([0.62, 0.81], [w * 0.1, w * (i % 2 ? 0.44 : 0.49)]);
        return (
          <A.View
            key={"spark" + i}
            style={{
              position: "absolute",
              height: i % 2 ? 7 : 17,
              width: 7,
              borderRadius: 6,
              backgroundColor: ["#ffc035", "#177bff", "#26c9ad"][i % 3],
              opacity: tween([0.62, 0.66, 0.73, 0.83], [0, 1, 1, 0]),
              transform: [
                { rotate: a + "rad" },
                { translateY: d },
                { scale: tween([0.62, 0.69, 0.83], [0.1, 1, 0.1]) },
              ],
            }}
          />
        );
      })}
      <A.View
        style={{
          position: "absolute",
          transform: [
            ...follow(),
            {
              rotate: t.interpolate({
                inputRange: [0, 0.09, 0.22, 0.54, 0.67, 0.77, 0.88, 1],
                outputRange: [
                  "11deg",
                  "16deg",
                  "-35deg",
                  "-25deg",
                  "-14deg",
                  "7deg",
                  "-2deg",
                  "0deg",
                ],
              }),
            },
            {
              scale: tween(
                [0, 0.08, 0.13, 0.23, 0.65, 0.752, 0.81, 0.9, 0.96, 1],
                [0.5, 0.45, 0.55, 0.001, 0.001, 1.12, 0.96, 1, 1, 0.82],
              ),
            },
          ],
          opacity: tween([0, 0.19, 0.23], [1, 1, 0]),
        }}
      >
        <Pio size={w * 0.77} mode="fly" />
      </A.View>
    </View>
  );
}
