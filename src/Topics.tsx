import React, { useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Animated as A,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SvgXml } from "react-native-svg";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Pio, native, useReduced } from "./Pio";
import { Pop } from "./Transitions";
import { PlayPio } from "./PlayPio";
const blue = "#1944ce",
  ink = "#112850";
const topics = [
  [
    "Viagens",
    "Vou buscar uma foto de viagem!",
    '<g transform="rotate(-10 50 45)"><rect x="28" y="12" width="41" height="23" rx="7" fill="#1c3974"/><rect x="35" y="18" width="27" height="12" rx="3" fill="white"/><rect x="9" y="26" width="80" height="52" rx="11" fill="#f78a19"/><rect x="9" y="24" width="80" height="45" rx="10" fill="#ffbe2e"/><path d="M27 24V78M70 24V78" stroke="#b65521" stroke-width="7"/><circle cx="47" cy="48" r="12" fill="#fff"/><path d="M37 52L45 42L50 48L55 44L58 52" fill="#18b492"/><path d="M58 14L79 8L85 21L62 24Z" fill="#f95247"/></g>',
  ],
  [
    "Pets",
    "Achei um focinho pra você!",
    '<path fill="#a64a23" d="M27 16Q8 14 4 50Q6 66 28 53M73 16Q92 14 96 50Q94 66 72 53"/><rect x="17" y="10" width="66" height="66" rx="29" fill="#f79c38"/><path d="M45 10L55 10Q49 36 66 51Q79 77 50 77Q21 77 34 51Q51 36 45 10" fill="#fff4de"/><path stroke="#202b49" stroke-width="7" stroke-linecap="round" d="M32 38v4M68 38v4"/><path fill="#ff6965" d="M42 58h16v10a8 8 0 0 1-16 0"/><path fill="#202b49" d="M41 50Q50 46 59 50Q60 55 50 60Q40 55 41 50"/>',
  ],
  [
    "Comida",
    "Espero que você esteja com fome!",
    '<path stroke="#80371e" stroke-width="4" stroke-linecap="round" d="M53 44L82 4M57 46L94 13"/><ellipse cx="48" cy="44" rx="42" ry="13" fill="#f89f18"/><path d="M10 43Q24 19 46 39T79 37M18 44Q30 31 41 43T73 42" fill="none" stroke="#ffdc54" stroke-width="5"/><circle cx="34" cy="32" r="16" fill="#ffeed8"/><circle cx="34" cy="32" r="9" fill="#ffb324"/><path fill="#ed4540" d="M6 44Q48 54 90 44Q88 68 62 74V79H33V74Q9 68 6 44"/><path d="M13 55Q48 62 83 55" fill="none" stroke="#ffddd0" stroke-width="5"/>',
  ],
  [
    "Música",
    "Bora trocar umas músicas?",
    '<g transform="rotate(12 50 45)"><path d="M16 56V43A34 34 0 0 1 84 43V56" fill="none" stroke="#472791" stroke-width="10"/><path d="M25 18Q50 -5 75 18" fill="none" stroke="#9d68ff" stroke-width="13" stroke-linecap="round"/><rect x="8" y="42" width="26" height="32" rx="9" fill="#9156ec"/><rect x="66" y="42" width="26" height="32" rx="9" fill="#9156ec"/><path d="M31 45V72M69 45V72" stroke="#3f287a" stroke-width="12" stroke-linecap="round"/><path fill="#ff7383" d="M47 28v21a7 6 0 1 0 5 6V37L63 34V24Z"/></g>',
  ],
  [
    "Natureza",
    "Vamos pegar um ar lá fora?",
    '<circle cx="68" cy="23" r="16" fill="#ffb826"/><path fill="#00a685" d="M2 69L36 14Q40 8 44 14L79 69Z"/><path fill="#007e73" d="M32 69L62 30Q66 24 70 30L99 69Z"/><path fill="white" d="M24 34L36 14Q40 8 44 14L57 34L45 30L39 38L33 31Z"/><path d="M13 70h73M27 79h36" stroke="#49bbff" stroke-width="6" stroke-linecap="round"/>',
  ],
  [
    "Arte",
    "Olha o que eu encontrei!",
    '<path fill="#ffb434" d="M51 6C-2 7 -4 71 36 78Q63 83 55 65Q47 53 72 55C108 56 94 6 51 6"/><circle cx="28" cy="49" r="8" fill="#14b289"/><circle cx="37" cy="25" r="8" fill="#ff5154"/><circle cx="61" cy="22" r="8" fill="#307af9"/><circle cx="39" cy="66" r="6" fill="white"/><path d="M55 64L91 21" stroke="#153677" stroke-width="8" stroke-linecap="round"/><path fill="#9555ec" d="M66 60Q63 79 40 74Q50 70 50 62Q55 50 66 60"/>',
  ],
  [
    "Esportes",
    "Bora entrar no jogo?",
    '<circle cx="50" cy="43" r="38" fill="#ff8135"/><path d="M12 43H88M50 5V81M23 17Q56 44 23 69M77 17Q44 44 77 69" fill="none" stroke="#65382c" stroke-width="5"/>',
  ],
];
export function Progress({ step }: { step: number }) {
  const reduced = useReduced();
  const t = useRef(new A.Value((step - 1) / 3)).current;
  React.useEffect(() => {
    const run = A.timing(t, {
      toValue: step / 3,
      duration: reduced ? 0 : 440,
      useNativeDriver: false,
    });
    run.start();
    return () => run.stop();
  }, [step, reduced, t]);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 3, now: step }}
      accessibilityLabel="Apresentação"
      style={{
        flex: 1,
        height: 10,
        borderRadius: 10,
        backgroundColor: "#e6edf6",
      }}
    >
      <A.View
        style={{
          height: 10,
          borderRadius: 10,
          backgroundColor: "#177bff",
          width: t.interpolate({
            inputRange: [0, 1],
            outputRange: ["0%", "100%"],
          }),
        }}
      />
    </View>
  );
}
export function Topics({
  available,
  initial,
  choose,
  skip,
  brand,
}: {
  available: string[];
  initial?: string;
  choose: (topic: string) => void;
  skip: () => void;
  brand: React.ReactNode;
}) {
  const [picked, set] = useState(initial);
  const { height, width } = useWindowDimensions();
  const size = Math.min(158, width * 0.36, height * 0.19);
  const tile = Math.min(142, Math.max(90, (height - size - 268) / 3));
  const reduced = useReduced();
  const hop = useRef(new A.Value(0)).current;
  const pick = (key: string) => {
    set(key);
    if (reduced) return;
    hop.setValue(0);
    A.timing(hop, {
      toValue: 1,
      duration: 560,
      useNativeDriver: native,
    }).start();
  };
  const items = topics.filter(([key]) => available.includes(key)).slice(0, 6);
  const question = topics.find(([key]) => picked === key)?.[1];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: "center" }}>
        <View
          style={{
            flexGrow: 1,
            width: "100%",
            maxWidth: 470,
            paddingHorizontal: 21,
            paddingBottom: 16,
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <View style={[s.row, { height: 60, gap: 20 }]}>
            {brand}
            <Progress step={1} />
            <Pressable accessibilityRole="button" onPress={skip} hitSlop={12}>
              <Text style={[s.label, { color: "#526681", fontSize: 16 }]}>
                Pular
              </Text>
            </Pressable>
          </View>
          <View style={[s.row, { gap: 9 }]}>
            <A.View
              style={{
                transform: [
                  {
                    translateY: hop.interpolate({
                      inputRange: [0, 0.16, 0.47, 0.8, 1],
                      outputRange: [0, 6, -16, 3, 0],
                    }),
                  },
                  {
                    rotate: hop.interpolate({
                      inputRange: [0, 0.4, 1],
                      outputRange: ["0deg", "-9deg", "0deg"],
                    }),
                  },
                ],
              }}
            >
              <PlayPio>
                <Pio key={picked} size={size} mode={picked ? "hug" : "fly"} />
              </PlayPio>
            </A.View>
            <View style={s.bubble}>
              <View style={s.tail} />
              <Text
                style={{
                  fontFamily: "Outfit",
                  color: blue,
                  fontSize: 16,
                  marginBottom: 4,
                }}
              >
                {picked || "Oi, eu sou o Pip!"}
              </Text>
              <Text
                accessibilityLiveRegion="polite"
                accessibilityRole="header"
                style={{
                  fontFamily: "Outfit",
                  color: ink,
                  fontSize: width < 355 ? 18 : 21,
                  lineHeight: width < 355 ? 22 : 25,
                  letterSpacing: -0.45,
                }}
              >
                {question || "Sobre o que você gosta de conversar?"}
              </Text>
            </View>
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "space-between",
              rowGap: 13,
            }}
          >
            {items.map(([key, , art]) => {
              const on = picked === key;
              return (
                <Pressable
                  key={key}
                  accessibilityRole="radio"
                  accessibilityLabel={key}
                  accessibilityState={{ checked: on }}
                  onPress={() => pick(key)}
                  style={({ pressed }) => [
                    s.tile,
                    {
                      minHeight: tile,
                      backgroundColor: on ? "#e6f5ff" : "white",
                      borderColor: on ? "#1886ff" : "#e2e8f1",
                      boxShadow: "0px 4px 0px " + (on ? "#1067df" : "#dce3ef"),
                      transform: [{ translateY: pressed ? 4 : 0 }],
                    },
                  ]}
                >
                  <Pop trigger={on}>
                    <SvgXml
                      width={tile * 0.69}
                      height={tile * 0.56}
                      xml={
                        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 86">' +
                        art +
                        "</svg>"
                      }
                    />
                  </Pop>
                  <Text style={s.label}>{key}</Text>
                  {on && (
                    <View style={{ position: "absolute", top: 7, right: 7 }}>
                      <Ionicons
                        name="checkmark-circle"
                        color={blue}
                        size={23}
                      />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => choose(picked || "Tudo")}
            style={({ pressed }) => [
              s.button,
              { transform: [{ translateY: pressed ? 4 : 0 }] },
            ]}
          >
            <Text style={[s.label, { color: "white" }]}>
              {picked
                ? "Ver fotos de " + picked.toLowerCase()
                : "Ver todos os assuntos"}
            </Text>
            <Ionicons name="arrow-forward" color="white" size={21} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  label: { fontFamily: "Outfit", color: ink, fontSize: 18 },
  bubble: {
    flex: 1,
    padding: 14,
    borderColor: "#dbe5f1",
    borderWidth: 2,
    borderRadius: 21,
  },
  tail: {
    position: "absolute",
    width: 16,
    height: 16,
    left: -9,
    top: "45%",
    backgroundColor: "white",
    transform: [{ rotate: "45deg" }],
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderColor: "#dbe5f1",
  },
  tile: {
    width: "48%",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderRadius: 22,
    gap: 3,
    paddingVertical: 5,
  },
  button: {
    backgroundColor: blue,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    borderRadius: 17,
    boxShadow: "0px 5px 0px #10399a",
    marginVertical: 8,
  },
});
