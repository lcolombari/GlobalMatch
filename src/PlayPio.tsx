import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Pio, useReduced } from "./Pio";
const moods = {
  fly: [
    "Voar",
    "sparkles-outline",
    "Toque no Pip para entregar uma carta.",
    "hug",
  ],
  angry: [
    "Bravo",
    "thunderstorm-outline",
    "Toque no Pip para fazer as pazes.",
    "hug",
  ],
  cry: ["Chorar", "water-outline", "Toque no Pip para mandar carinho.", "hug"],
  hug: [
    "Abraço",
    "heart-outline",
    "Toque na carta para lançar um aviãozinho.",
    "deliver",
  ],
  deliver: [
    "Enviar",
    "paper-plane-outline",
    "Toque no Pip para voar de novo.",
    "fly",
  ],
} as const;
type Mood = keyof typeof moods;
export function PlayPio({
  children,
  hint = false,
}: {
  children: React.ReactNode;
  hint?: boolean;
}) {
  const reduced = useReduced();
  const [open, show] = useState(false);
  const [mood, change] = useState<Mood>("fly");
  const [count, setCount] = useState(0);
  const { width, height } = useWindowDimensions();
  const size = Math.min(282, width * 0.66, height * 0.36);
  const choose = (next: Mood) => {
    change(next);
    setCount((v) => v + 1);
  };
  const close = () => show(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Brincar com o Pip"
        hitSlop={6}
        onPress={() => {
          choose("fly");
          show(true);
        }}
      >
        {children}
        {hint && <Text style={s.hint}>Toque no Pip</Text>}
      </Pressable>
      {open && (
        <Modal
          visible
          animationType={reduced ? "none" : "fade"}
          transparent
          onRequestClose={close}
        >
          <View style={s.backdrop}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={close}
              accessibilityLabel="Voltar ao Wing"
            />
            <View style={s.sheet}>
              <ScrollView contentContainerStyle={s.content}>
                <View style={s.bar}>
                  <Text style={s.heading}>Oi, eu sou o Pip!</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Fechar"
                    onPress={close}
                    style={s.close}
                  >
                    <Ionicons name="close" size={23} color="#10234b" />
                  </Pressable>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={moods[mood][2]}
                  style={{
                    height: size * 1.42,
                    alignSelf: "stretch",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  onPress={() => choose(moods[mood][3])}
                  onLongPress={() => choose("angry")}
                >
                  <Pio key={count} size={size} mode={mood} />
                </Pressable>
                <Text style={s.tip} accessibilityLiveRegion="polite">
                  {moods[mood][2]}
                </Text>
                <View style={s.buttons}>
                  {(Object.keys(moods) as Mood[]).map((key) => {
                    const active = key === mood;
                    return (
                      <Pressable
                        key={key}
                        accessibilityLabel={moods[key][0]}
                        accessibilityState={{ selected: active }}
                        accessibilityRole="button"
                        onPress={() => choose(key)}
                        style={({ pressed }) => [
                          s.option,
                          active && s.active,
                          pressed && { opacity: 0.72 },
                        ]}
                      >
                        <Ionicons
                          name={moods[key][1]}
                          size={23}
                          color={active ? "white" : "#1745bc"}
                        />
                        <Text style={[s.label, active && { color: "white" }]}>
                          {moods[key][0]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <Text style={s.fine}>
                  Segure o Pip para provocar uma reação.
                </Text>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}
const s = StyleSheet.create({
  hint: {
    position: "absolute",
    alignSelf: "center",
    bottom: -39,
    fontFamily: "Outfit",
    fontSize: 13,
    color: "#10234b",
    backgroundColor: "white",
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 18,
  },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#081d3e88",
    padding: 10,
  },
  sheet: {
    width: "100%",
    maxWidth: 450,
    maxHeight: "95%",
    backgroundColor: "#e7f6ff",
    borderRadius: 28,
    overflow: "hidden",
  },
  content: { alignItems: "center", paddingVertical: 19 },
  bar: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
  },
  heading: {
    fontFamily: "Outfit",
    color: "#10234b",
    fontSize: 24,
    letterSpacing: -0.5,
  },
  close: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },
  tip: {
    textAlign: "center",
    fontFamily: "Outfit",
    fontSize: 16,
    color: "#112850",
    paddingHorizontal: 22,
    minHeight: 45,
  },
  buttons: {
    flexDirection: "row",
    paddingHorizontal: 8,
    gap: 4,
    width: "100%",
  },
  option: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 68,
    borderRadius: 15,
    backgroundColor: "white",
    gap: 6,
  },
  active: { backgroundColor: "#1944ce" },
  label: { fontFamily: "Outfit", fontSize: 12, color: "#10234b" },
  fine: { marginTop: 18, color: "#455d78", fontSize: 13, textAlign: "center" },
});
