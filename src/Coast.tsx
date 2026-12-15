import React from "react";
import { Animated as A, View } from "react-native";
import { SvgXml } from "react-native-svg";

const cloud =
  '<path fill="#fff" d="M0 24Q2 13 15 14C18 -3 44 -6 49 14Q68 8 70 24Z"/>';
const coast = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1020 360">
<path fill="#94d9d4" d="M0 234Q46 220 62 178T125 199T196 225Q284 201 312 158T361 194T420 228Q536 198 600 215T752 192T902 222T1020 170V274H0Z"/>
<path fill="#429da6" d="M0 187Q28 175 53 208T159 257H0ZM231 258Q288 204 350 227T461 255ZM604 255Q693 232 731 207T832 255ZM933 255L1020 180V255Z"/>
<path fill="#54c6df" d="M0 247Q79 254 203 247T489 249T730 249T1020 245V360H0Z"/>
<path fill="#219fc7" d="M0 289Q41 279 139 294T320 293T539 290T808 293T1020 288V360H0Z"/>
<path fill="#1776ab" d="M0 332Q70 305 196 323T425 324T701 327T1020 315V360H0Z"/>
${Array.from({ length: 34 }, (_, i) => `<path d="M${i * 30} ${258 + ((i * 37) % 84)}q10 3 ${10 + ((i * 7) % 20)} 0" stroke="#c5f8f2" stroke-width="2.2" fill="none" stroke-linecap="round"/>`).join("")}
<g transform="translate(44 224)"><path d="M0 46H48L39 54H9Z" fill="#17355d"/><path fill="#fff9dc" d="M22 0V43H0Z"/><path fill="#ff5c44" d="M26 10L44 42H26Z"/></g>
<path fill="#125579" d="M315 269Q360 235 397 257L441 281H297Z"/>
<g transform="translate(338 146)"><path d="M0 116L9 28H35L45 116Z" fill="#fff8da"/><path fill="#ff5951" d="M8 44H37L40 69H5ZM3 93H42L44 115H0ZM0 17L22 0L45 17Z"/><path fill="#163e61" d="M7 16H37V34H7Z"/><path fill="#ffe09c" d="M14 18H30V30H14Z"/></g>
<path fill="#156979" d="M809 311Q878 272 1020 257V360H763Z"/>
${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(${827 + i * 40} ${238 - i * 7})"><path fill="${i % 2 ? "#ffc975" : "#fff3cc"}" d="M0 24H40V64H0Z"/><path fill="#e55642" d="M-2 24L20 5L42 24Z"/><path fill="#235774" d="M7 31H15V43H7ZM24 31H32V43H24Z"/></g>`).join("")}
</svg>`;
const clouds = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 360">${[
  [-9, 97],
  [225, 64],
  [350, 126],
  [482, 76],
  [623, 47],
]
  .map(([x, y]) => `<g transform="translate(${x} ${y})">${cloud}</g>`)
  .join("")}</svg>`;
export function Coast({ u, scroll }: { u: number; scroll: A.Value }) {
  const dx = (distance: number) =>
    scroll.interpolate({ inputRange: [0, 2], outputRange: [0, -distance * u] });
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        width: u,
        height: u,
        overflow: "hidden",
        borderRadius: 32,
        backgroundColor: "#c4efff",
      }}
    >
      <A.View
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#ffdfc3",
          opacity: scroll.interpolate({
            inputRange: [0, 1, 2],
            outputRange: [0, 0.2, 1],
          }),
        }}
      />
      <A.View
        style={{
          position: "absolute",
          top: u * 0.13,
          left: u * 0.65,
          width: u * 0.18,
          height: u * 0.18,
          borderRadius: u,
          backgroundColor: "#ffbd49",
          transform: [{ translateX: dx(0.53) }],
        }}
      />
      {[clouds, coast].map((xml, i) => (
        <A.View
          key={i}
          style={{
            position: "absolute",
            height: u,
            width: u * (i ? 1020 / 360 : 2),
            transform: [{ translateX: dx(i ? 660 / 360 : 1) }],
          }}
        >
          <SvgXml xml={xml} width="100%" height="100%" />
        </A.View>
      ))}
    </View>
  );
}
