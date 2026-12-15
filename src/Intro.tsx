import { Topics, Progress } from "./Topics";
import { Handoff, Switch, track } from "./Transitions";
import { Flight } from "./Flight";
import React, { useState, useRef, useLayoutEffect } from "react";
import {
  Animated as A,
  Easing,
  Image,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import Svg, { Path } from "react-native-svg";
import { Pio, native, useReduced } from "./Pio";
import { PlayPio } from "./PlayPio";
import { portraits, posts } from "./images";
import type people from "./people.json";

const blue = "#1944ce",
  ink = "#10264c";
export function Brand() {
  return (
    <View style={s.brand}>
      <Image
        source={require("../assets/mark.png")}
        style={{ width: 37, height: 37 }}
      />
      <Text style={s.word}>wing</Text>
    </View>
  );
}
type Person = (typeof people)[number];
const ideas: Record<number, string> = {
  0: "Na praia, com os pés na água. Você surfa aí?",
  1: "Tem cara de Biscoito! Acertei pelo menos a primeira letra?",
  2: "Tóquio! Qual é a sua rua favorita pra passear à noite?",
  3: "Um cappuccino e metade do seu croissant. Topa dividir?",
  4: "Uma trilha com vista pro mar. Quanto tempo levou essa subida?",
  5: "Eu voltaria pro meu primeiro show. Quem estava tocando aí?",
  6: "Pouquinha! Esse da foto é pra iniciantes ou corajosos?",
  7: "Eu começaria pelo mercado municipal. Você curte provar coisas novas?",
  8: "Aqui eu só tenho direito à beiradinha. Como se chama o seu?",
  9: "Abbey Road, do começo ao fim. E esse aí na vitrola?",
  10: "Pra uma bem tranquila. Essa fica longe do centro?",
  11: "Uma foto de rua em preto e branco. Você usa filme?",
  12: "A maior, pra eu ter alguma chance de ficar em pé! Você dá aulas?",
  13: "Só se puder ir de olhos fechados na subida! Como foi?",
  14: "Meu amigo mais competitivo. Qual é a regra da casa?",
  15: "Primeiro o dedão. A água aí é gelada?",
  16: "Um bom mistério. Qual foi o último que te prendeu?",
  18: "Uma girafa! Qual foi o primeiro que você viu?",
  19: "Marguerita! O que vai na outra metade?",
  20: "A primavera. Quanto tempo duram essas flores?",
  21: "Amarelo bem vivo. Qual cor você escolheria pra porta?",
  22: "Pela aurora boreal. Quanto tempo você esperou?",
  23: "Uma caneca bem tortinha. Qual foi sua primeira peça?",
};
type Props = {
  stories: Person[];
  done: (person?: Person, text?: string) => void;
  initialId?: number;
  initialText?: string;
};
export default function Intro(props: Props) {
  const initial = props.stories.find((p) => p.id === props.initialId);
  const [topic, setTopic] = useState(initial?.category);
  const [previous, remember] = useState(topic);
  const [story, select] = useState(initial);
  const [last, setLast] = useState(props.initialId);
  function render() {
    if (!topic)
      return (
        <Topics
          available={props.stories.map((p) => p.category)}
          initial={previous === "Tudo" ? undefined : previous}
          brand={<Brand />}
          choose={(value) => {
            setTopic(value);
            remember(value);
          }}
          skip={() => props.done()}
        />
      );
    const matches = props.stories.filter(
      (p) => topic === "Tudo" || p.category === topic,
    );
    if (story)
      return (
        <Answer
          person={story}
          initial={story.id === initial?.id ? props.initialText : undefined}
          back={() => select(undefined)}
          done={props.done}
        />
      );
    return (
      <Deck
        stories={matches}
        initialId={last}
        back={() => {
          setLast(undefined);
          setTopic(undefined);
        }}
        done={(p) => {
          if (p) {
            setLast(p.id);
            select(p);
          } else props.done();
        }}
      />
    );
  }
  const id = story ? "answer" : topic ? "deck" : "topics";
  return (
    <Switch id={id} order={story ? 3 : topic ? 2 : 1}>
      {render()}
    </Switch>
  );
}
function Answer({
  person,
  initial,
  back,
  done,
}: {
  person: Person;
  initial?: string;
  back: () => void;
  done: Props["done"];
}) {
  const [choice, pick] = useState(initial);
  const { height } = useWindowDimensions();
  const size = Math.min(134, height * 0.17);
  const flight = React.useContext(Handoff);
  const anchor = useRef<React.ComponentRef<typeof View>>(null);
  const [delta, setDelta] = useState([84, 160]);
  const { width } = useWindowDimensions();
  useLayoutEffect(() => {
    if (!flight) return;
    anchor.current?.measureInWindow((x, y, w, h) => {
      if (w && h) setDelta([width / 2 - x - w / 2, height / 2 - y - h / 2]);
    });
  }, [flight, width, height]);
  const appear = flight ? track(flight, [0, 0.72, 0.98], [0, 0, 1]) : 1;
  const rise = flight ? track(flight, [0, 0.55, 0.92], [20, 20, 0]) : 0;
  const suggestion = ideas[person.id] || "Qual é a história dessa foto?";
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: "center" }}>
        <View style={[s.shell, { gap: 16, paddingBottom: 24 }]}>
          <A.View
            style={[
              s.top,
              {
                gap: 18,
                opacity: flight ? track(flight, [0.34, 0.6], [0, 1]) : 1,
              },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Trocar foto"
              disabled={!!flight}
              onPress={back}
              hitSlop={12}
            >
              <Ionicons name="arrow-back" size={26} color={ink} />
            </Pressable>
            <Progress step={3} />
            <Text style={s.skip}>3 de 3</Text>
          </A.View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View ref={anchor} collapsable={false}>
              <A.View
                style={
                  flight
                    ? {
                        opacity: track(flight, [0, 0.63, 0.7], [0, 0, 1]),
                        transform: [
                          {
                            translateX: track(
                              flight,
                              [0.64, 0.74, 0.84, 0.96, 1],
                              [delta[0], delta[0], delta[0] * 0.22, -3, 0],
                            ),
                          },
                          {
                            translateY: track(
                              flight,
                              [0.64, 0.74, 0.84, 0.96, 1],
                              [delta[1], delta[1] - 24, delta[1] * 0.29, 3, 0],
                            ),
                          },
                          {
                            rotate: flight.interpolate({
                              inputRange: [0, 0.65, 0.8, 0.94, 1],
                              outputRange: [
                                "0deg",
                                "-12deg",
                                "10deg",
                                "-4deg",
                                "0deg",
                              ],
                            }),
                          },
                          {
                            scale: track(
                              flight,
                              [0.63, 0.73, 0.79, 0.94, 1],
                              [0.05, 1.51, 1.24, 0.96, 1],
                            ),
                          },
                        ],
                      }
                    : undefined
                }
              >
                <PlayPio>
                  <Pio
                    size={size}
                    mode={choice !== undefined ? "hug" : "fly"}
                  />
                </PlayPio>
              </A.View>
            </View>
            <A.Text
              accessibilityRole="header"
              style={{
                flex: 1,
                fontFamily: "Outfit",
                fontSize: 24,
                opacity: flight ? track(flight, [0.86, 0.99], [0, 1]) : 1,
                lineHeight: 28,
                color: ink,
              }}
            >
              Como você responderia a {person.name}?
            </A.Text>
          </View>

          <A.View
            style={{
              opacity: appear,
              transform: [{ translateY: rise }],
              flexDirection: "row",
              gap: 14,
              alignItems: "center",
              borderRadius: 18,
              padding: 13,
              backgroundColor: "#fff6df",
            }}
          >
            <Image
              source={posts[person.photo]}
              style={{ width: 80, height: 86, borderRadius: 9 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={s.name}>
                {person.name} · {person.city}
              </Text>
              <Text
                style={{
                  fontFamily: "Hand",
                  color: ink,
                  fontSize: 24,
                  lineHeight: 26,
                }}
              >
                {person.caption}
              </Text>
            </View>
          </A.View>
          <A.View
            style={{
              gap: 13,
              opacity: appear,
              transform: [{ translateY: rise }],
            }}
          >
            {[suggestion, ""].map((value) => (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ checked: choice === value }}
                disabled={!!flight}
                onPress={() => pick(value)}
                style={{
                  borderWidth: 2,
                  borderRadius: 17,
                  borderColor: choice === value ? blue : "#dce5ef",
                  padding: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  backgroundColor: choice === value ? "#eaf5ff" : "white",
                }}
              >
                <Ionicons
                  name={
                    choice === value
                      ? "checkmark-circle"
                      : value
                        ? "chatbubble-outline"
                        : "pencil-outline"
                  }
                  size={24}
                  color={blue}
                />
                <Text
                  style={{
                    flex: 1,
                    fontFamily: "Outfit",
                    fontSize: 17,
                    lineHeight: 23,
                    color: ink,
                  }}
                >
                  {value || "Escrever do meu jeito"}
                </Text>
              </Pressable>
            ))}
          </A.View>
          <A.View
            style={{
              gap: 14,
              opacity: appear,
              transform: [{ translateY: rise }],
            }}
          >
            <Text style={[s.city, { textAlign: "center", fontSize: 15 }]}>
              Você pode editar antes de enviar.
            </Text>
            <Pressable
              accessibilityRole="button"
              disabled={choice === undefined}
              accessibilityState={{ disabled: choice === undefined }}
              onPress={() => done(person, choice)}
              style={({ pressed }) => [
                s.primary,
                {
                  backgroundColor: choice === undefined ? "#e1e8f2" : blue,
                  transform: [{ translateY: pressed ? 3 : 0 }],
                },
              ]}
            >
              <Text
                style={[s.cta, choice === undefined && { color: "#52617a" }]}
              >
                Continuar
              </Text>
            </Pressable>
          </A.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
function Deck({
  stories,
  done,
  initialId,
  back,
}: Props & { back: () => void }) {
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      stories.findIndex((p) => p.id === initialId),
    ),
  );
  const { height, width } = useWindowDimensions();
  const small = height < 730;
  const w = Math.min(width * 0.74, 326, Math.max(202, height * 0.39));
  const t = useRef(new A.Value(0)).current;
  const reduced = useReduced();
  const busy = useRef(false);
  const person = stories[index];
  const shared = React.useContext(Handoff);
  const idle = useRef(new A.Value(0)).current;
  const flight = shared ?? idle;
  const launching = !!shared;
  const reply = () => {
    if (!busy.current && !launching) done(person);
  };
  const fade = track(flight, [0, 0.09, 0.4], [1, 1, 0]);
  // Negative positions reveal the previous photo, positive ones the next.
  useLayoutEffect(() => {
    t.setValue(0);
    busy.current = false;
  }, [index, t]);
  const move = (step: number) => {
    if (busy.current || stories.length < 2) return;
    const advance = () =>
      setIndex((index + step + stories.length) % stories.length);
    if (reduced) {
      if (step) advance();
      return;
    }
    busy.current = true;
    A.timing(t, {
      toValue: step,
      duration: step ? 380 : 190,
      easing: Easing.bezier(0.32, 0, 0.15, 1),
      useNativeDriver: native,
    }).start(({ finished }) => {
      if (finished && step) advance();
      else busy.current = false;
    });
  };
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) =>
      !launching &&
      stories.length > 1 &&
      Math.abs(g.dx) > 12 &&
      Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderMove: (_, g) => {
      if (!busy.current && !reduced)
        t.setValue(Math.max(-0.9, Math.min(0.9, -g.dx / (w * 1.3))));
    },
    onPanResponderRelease: (_, g) =>
      move(Math.abs(g.dx) > 36 ? (g.dx < 0 ? 1 : -1) : 0),
    onPanResponderTerminate: () => move(0),
  });
  const shift = (outputRange: number[]) =>
    t.interpolate({ inputRange: [-1, 0, 1], outputRange });
  const headerSize = Math.min(width * 0.077, small ? 26 : 34);
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: launching ? "transparent" : "white" }}
    >
      <ScrollView
        scrollEnabled={!launching}
        contentContainerStyle={{ flexGrow: 1, alignItems: "center" }}
      >
        <View style={[s.shell, { paddingBottom: small ? 10 : 24 }]}>
          <A.View
            pointerEvents={launching ? "none" : "auto"}
            style={[
              s.top,
              { opacity: track(flight, [0, 0.18, 0.44], [1, 1, 0]), gap: 18 },
            ]}
          >
            <Pressable
              accessibilityLabel="Trocar assunto"
              accessibilityRole="button"
              onPress={back}
              hitSlop={12}
            >
              <Ionicons name="arrow-back" size={26} color={ink} />
            </Pressable>
            <Progress step={2} />
            <Pressable
              accessibilityRole="button"
              hitSlop={12}
              onPress={() => done()}
            >
              <Text style={s.skip}>Pular</Text>
            </Pressable>
          </A.View>
          <A.View
            style={{ opacity: fade, alignItems: "center", paddingVertical: 8 }}
          >
            <Text
              accessibilityRole="header"
              style={[
                s.title,
                { fontSize: headerSize, lineHeight: headerSize * 1.06 },
              ]}
            >
              Qual foto te dá{"\n"}
              <Text style={{ color: blue }}>vontade de responder?</Text>
            </Text>
          </A.View>
          <View
            {...pan.panHandlers}
            style={{
              height: w * 1.29,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <A.View
              pointerEvents={launching ? "none" : "auto"}
              style={[
                StyleSheet.absoluteFill,
                {
                  justifyContent: "center",
                  alignItems: "center",
                  opacity: fade,
                  transform: [
                    {
                      scale: flight.interpolate({
                        inputRange: [0, 0.08, 0.36, 1],
                        outputRange: [1, 1.025, 0.64, 0.64],
                      }),
                    },
                    {
                      translateY: flight.interpolate({
                        inputRange: [0, 0.36, 1],
                        outputRange: [0, 58, 58],
                      }),
                    },
                  ],
                },
              ]}
            >
              {[2, 1, 0].slice(3 - Math.min(stories.length, 3)).map((depth) => {
                const item =
                  stories[
                    (index + (depth === 2 ? -1 : depth) + stories.length) %
                      stories.length
                  ];
                const previous = depth === 2;
                const both = stories.length === 2;
                const turn = t.interpolate({
                  inputRange: [-1, 0, 1],
                  outputRange: !depth
                    ? ["24deg", "2deg", "-21deg"]
                    : previous
                      ? ["2deg", "10deg", "12deg"]
                      : [both ? "2deg" : "-12deg", "-9deg", "2deg"],
                });
                return (
                  <A.View
                    key={item.id}
                    accessibilityElementsHidden={!!depth}
                    importantForAccessibility={
                      depth ? "no-hide-descendants" : "auto"
                    }
                    pointerEvents={depth ? "none" : "auto"}
                    style={[
                      s.paper,
                      {
                        width: w,
                        padding: w * 0.038,
                        opacity: depth
                          ? 1
                          : t.interpolate({
                              inputRange: [-1, -0.55, 0.55, 1],
                              outputRange: [0, 1, 1, 0],
                            }),
                        transform: depth
                          ? [
                              { rotate: turn },
                              {
                                scale: shift([
                                  previous || both ? 1 : 0.96,
                                  0.97,
                                  previous ? 0.96 : 1,
                                ]),
                              },
                            ]
                          : [
                              { translateX: shift([w * 1.3, 0, -w * 1.3]) },
                              { translateY: shift([46, 0, 46]) },
                              { rotate: turn },
                            ],
                      },
                    ]}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={item.alt + " " + item.caption}
                      onPress={reply}
                    >
                      <Image
                        source={posts[item.photo]}
                        style={{
                          width: "100%",
                          height: w * 0.77,
                          borderRadius: 4,
                        }}
                      />
                      <View style={s.byline}>
                        <Image
                          source={portraits[item.photo]}
                          style={s.avatar}
                        />
                        <Text style={s.name}>{item.name}</Text>
                        <Text style={s.city}>{item.city}</Text>
                      </View>
                      <Text
                        accessibilityLiveRegion="polite"
                        style={[
                          s.question,
                          {
                            fontSize: w * 0.096,
                            lineHeight: w * 0.102,
                            minHeight: w * 0.21,
                          },
                        ]}
                      >
                        {item.caption}
                      </Text>
                    </Pressable>
                  </A.View>
                );
              })}
            </A.View>
            {launching ? (
              <Flight
                t={flight}
                w={w}
                startX={(Math.min(width, 470) - 46) / 2 + 14 - w * 0.1925}
              />
            ) : (
              <A.View
                style={{
                  position: "absolute",
                  right: -14,
                  top: -w * 0.031,
                  transform: [
                    {
                      translateY: t.interpolate({
                        inputRange: [-1, -0.5, 0, 0.5, 1],
                        outputRange: [0, -32, 0, -32, 0],
                      }),
                    },
                    {
                      rotate: t.interpolate({
                        inputRange: [-1, -0.5, 0, 0.5, 1],
                        outputRange: [
                          "11deg",
                          "27deg",
                          "11deg",
                          "-18deg",
                          "11deg",
                        ],
                      }),
                    },
                  ],
                }}
              >
                <PlayPio>
                  <Pio key={index} size={w * 0.385} mode="hug" />
                </PlayPio>
              </A.View>
            )}
            <A.View
              pointerEvents="none"
              style={{
                position: "absolute",
                opacity: fade,
                left: (Math.min(width, 470) - 46 - w) / 2 - 40,
                bottom: w * 0.17,
              }}
            >
              <Svg width={33} height={42} viewBox="0 0 39 48">
                <Path
                  d="M33 8L22 3M26 23L5 21M29 36L15 44"
                  stroke="#ffad14"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </Svg>
            </A.View>
          </View>
          <A.View
            pointerEvents={launching ? "none" : "auto"}
            style={{
              opacity: fade,
              gap: 4,
              paddingTop: 10,
              transform: [
                {
                  scale: flight.interpolate({
                    inputRange: [0, 0.055, 0.105, 1],
                    outputRange: [1, 0.93, 1, 1],
                  }),
                },
              ],
            }}
          >
            <Pressable
              accessibilityRole="button"
              onPress={reply}
              style={({ pressed }) => [s.primary, pressed && { opacity: 0.85 }]}
            >
              <Text style={s.cta}>Responder a {person.name}</Text>
              <Ionicons name="arrow-forward" size={22} color="white" />
            </Pressable>
            {stories.length > 1 && (
              <Pressable
                accessibilityRole="button"
                style={s.next}
                onPress={() => move(1)}
              >
                <Ionicons name="shuffle" size={21} color={blue} />
                <Text style={s.secondary}>Ver outra foto</Text>
              </Pressable>
            )}
          </A.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  shell: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 470,
    paddingHorizontal: 23,
    justifyContent: "space-between",
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 64,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 5 },
  word: {
    fontFamily: "Heavy",
    letterSpacing: -1.8,
    color: blue,
    fontSize: 34,
    lineHeight: 43,
  },
  skip: { fontFamily: "Outfit", fontSize: 16, color: "#435372" },
  title: {
    fontFamily: "Heavy",
    letterSpacing: -1.65,
    textAlign: "center",
    color: ink,
  },
  paper: {
    position: "absolute",
    backgroundColor: "white",
    borderRadius: 10,
    boxShadow: "0px 3px 14px rgba(73,49,15,0.16)",
  },
  byline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: 9,
    paddingBottom: 4,
  },
  avatar: { width: 26, height: 26, borderRadius: 13 },
  name: { fontFamily: "Outfit", fontSize: 15, color: ink },
  city: { fontSize: 13, color: "#586982", flexShrink: 1 },
  question: { fontFamily: "Hand", color: ink, paddingHorizontal: 3 },
  primary: {
    backgroundColor: blue,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 19,
    minHeight: 58,
    padding: 12,
  },
  cta: { fontFamily: "Outfit", fontSize: 18, color: "white" },
  next: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  secondary: { fontFamily: "Outfit", fontSize: 16, color: blue },
});
