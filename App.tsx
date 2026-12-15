import { Switch, Pop, Reveal } from "./src/Transitions";
import { MotionPreference, useReduced } from "./src/Pio";
import { PlayPio } from "./src/PlayPio";
import Intro, { Brand } from "./src/Intro";
import { Pio } from "./src/Pio";
import { useFonts } from "expo-font";
import { isAdult } from "./src/admission";
import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  ImageSourcePropType,
  Modal,
  Pressable as Control,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import peopleData from "./src/people.json";
import { portraits, posts } from "./src/images";

type Person = (typeof peopleData)[number];
type Tab = "explore" | "online" | "messages" | "likes" | "me";
type Message = { id: string; text: string; postId?: number; createdAt: number };
type Post = {
  id: number;
  uri: string;
  caption: string;
  category: string;
  createdAt: number;
};
type State = {
  consent?: number;
  liked: number[];
  blocked: number[];
  flags?: { id: number; reason: string; scope: string }[];
  chats: Record<number, Message[]>;
  ownPosts: Post[];
  name: string;
  bio: string;
  reports: number[];
};
const initial: State = {
  liked: [],
  blocked: [],
  chats: {},
  ownPosts: [],
  name: "Você",
  bio: "Conte um pouco sobre você.",
  reports: [],
};
const STORE = "globi-mvp-v1";
const C = {
  bg: "#FFFFFF",
  white: "#FFFFFF",
  ink: "#112850",
  muted: "#51647D",
  blue: "#1944CE",
  pale: "#EAF4FF",
  green: "#1EB491",
  line: "#E3ECF2",
  pink: "#FCEBF0",
  red: "#E85878",
};
const categories = [
  "Tudo",
  "Viagens",
  "Comida",
  "Música",
  "Pets",
  "Natureza",
  "Arte",
  "Esportes",
];
const flags: Record<string, string> = {
  BR: "🇧🇷",
  IT: "🇮🇹",
  JP: "🇯🇵",
  US: "🇺🇸",
  PT: "🇵🇹",
  GB: "🇬🇧",
  KR: "🇰🇷",
  FR: "🇫🇷",
  IN: "🇮🇳",
  AR: "🇦🇷",
  MX: "🇲🇽",
  DE: "🇩🇪",
  FI: "🇫🇮",
  TR: "🇹🇷",
  NG: "🇳🇬",
  TH: "🇹🇭",
  AU: "🇦🇺",
  KE: "🇰🇪",
  ES: "🇪🇸",
};
const tabs: { id: Tab; title: string; icon: keyof typeof Ionicons.glyphMap }[] =
  [
    { id: "explore", title: "Explorar", icon: "compass-outline" },
    { id: "online", title: "Online", icon: "people-outline" },
    { id: "messages", title: "Mensagens", icon: "chatbubble-ellipses-outline" },
    { id: "likes", title: "Curtidas", icon: "heart-outline" },
    { id: "me", title: "Perfil", icon: "person-outline" },
  ];
const people = peopleData as Person[];
const imageFor = (p: Person, kind: "post" | "portrait"): ImageSourcePropType =>
  (kind === "post" ? posts : portraits)[p.photo];
const stamp = () => Date.now();

function Pressable({ style, ...props }: React.ComponentProps<typeof Control>) {
  return (
    <Control
      accessibilityRole="button"
      {...props}
      style={(state) => [
        typeof style === "function" ? style(state) : style,
        state.pressed && { opacity: 0.72 },
      ]}
    />
  );
}
function AppBody() {
  const reduced = useReduced();
  const chatLog = React.useRef<React.ComponentRef<typeof ScrollView>>(null);

  const { width, height } = useWindowDimensions();
  const [state, setState] = useState<State>(initial);
  const [tour, setTour] = useState(false);
  const [firstText, setFirstText] = useState<string>();
  const [firstStory, setFirstStory] = useState<Person>();
  const [intro, showIntro] = useState(true);

  const [sent, sentAt] = useState(0);
  useEffect(() => {
    if (sent) {
      const timer = setTimeout(() => sentAt(0), 3050);
      return () => clearTimeout(timer);
    }
  }, [sent]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tab>("explore");
  const [category, setCategory] = useState("Tudo");
  const [country, setCountry] = useState("Todos os países");
  const [selected, setSelected] = useState<Person | null>(null);
  const [chatId, setChatId] = useState<number | null>(null);
  const [compose, setCompose] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [birth, setBirth] = useState("");
  const [agree, setAgree] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [erase, setErase] = useState(false);
  const [safety, setSafety] = useState("");
  const [reason, setReason] = useState(false);
  const [fonts, fontError] = useFonts({
    Outfit: require("@expo-google-fonts/outfit/700Bold/Outfit_700Bold.ttf"),
    Hand: require("./assets/fonts/Caveat.ttf"),
    Heavy: require("@expo-google-fonts/outfit/900Black/Outfit_900Black.ttf"),
  });
  const [caption, setCaption] = useState("");
  const [postCategory, setPostCategory] = useState("Viagens");
  const [photo, setPhoto] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [replyPostId, setReplyPostId] = useState<number | null>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [bioDraft, setBioDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  const tileWidth = Math.floor(
    (Math.min(width, 820) - 32 - (width >= 720 ? 36 : 12)) /
      (width >= 720 ? 4 : 2),
  );

  useEffect(() => {
    AsyncStorage.getItem(STORE)
      .then((raw) => {
        if (raw) {
          const { ratings, ageConfirmed, ...saved } = JSON.parse(raw);
          setState({ ...initial, ...saved });
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (loaded && state.consent === 1)
      AsyncStorage.setItem(STORE, JSON.stringify(state)).catch(() =>
        setNotice("Não foi possível salvar no dispositivo."),
      );
  }, [state, loaded]);
  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => setNotice(""), 3200);
      return () => clearTimeout(timer);
    }
  }, [notice]);
  const update = (change: Partial<State>) =>
    setState((prev) => ({ ...prev, ...change }));
  const available = useMemo(
    () => people.filter((p) => !state.blocked.includes(p.id)),
    [state.blocked],
  );
  const filtered = available.filter(
    (p) => category === "Tudo" || p.category === category,
  );
  const liked = (id: number) => state.liked.includes(id);
  const toggleLike = (id: number) =>
    update({
      liked: liked(id)
        ? state.liked.filter((x) => x !== id)
        : [...state.liked, id],
    });
  const openChat = (
    id: number,
    suggested = "",
    postId: number | null = null,
  ) => {
    sentAt(0);
    setSelected(null);
    setChatId(id);
    setTab("messages");
    setDraft(suggested);
    setReplyPostId(postId);
  };
  const send = () => {
    const text = draft.trim();
    if (!text || chatId === null) return;

    const msg: Message = {
      id: `${stamp()}-${Math.random()}`,
      text,
      ...(replyPostId !== null ? { postId: replyPostId } : {}),
      createdAt: stamp(),
    };
    sentAt(msg.createdAt);
    update({
      chats: {
        ...state.chats,
        [chatId]: [...(state.chats[chatId] || []), msg],
      },
    });
    setDraft("");
    setReplyPostId(null);
  };
  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.8,
    });
    if (!result.canceled) setPhoto(result.assets[0].uri);
  };
  const publish = () => {
    if (!photo || !caption.trim()) {
      setNotice("Adicione uma foto e uma pergunta.");
      return;
    }
    update({
      ownPosts: [
        {
          id: stamp(),
          uri: photo,
          caption: caption.trim(),
          category: postCategory,
          createdAt: stamp(),
        },
        ...state.ownPosts,
      ],
    });
    setCompose(false);
    setPhoto(null);
    setCaption("");
    setTab("explore");
    setNotice("Publicação salva neste dispositivo.");
  };
  function hidePerson(id: number, why?: string) {
    const chats = { ...state.chats };
    delete chats[id];
    update({
      blocked: [...new Set([...state.blocked, id])],
      liked: state.liked.filter((x) => x !== id),
      chats,
      ...(why
        ? {
            reports: [...new Set([...state.reports, id])],
            flags: [...(state.flags || []), { id, reason: why, scope: safety }],
          }
        : {}),
    });
    setReason(false);
    setSelected(null);
    setChatId(null);
    setDraft("");
    setReplyPostId(null);
    setNotice(
      why ? "Registro local salvo. Perfil bloqueado." : "Perfil bloqueado.",
    );
  }
  async function clearData() {
    try {
      await AsyncStorage.removeItem(STORE);
    } catch {
      setNotice("Falha ao apagar. Tente novamente.");
      return;
    }
    setState(initial);
    setFirstStory(undefined);
    setFirstText(undefined);
    showIntro(true);
    setPrivacy(false);
    setErase(false);
    setTab("explore");
    setBirth("");
    setAgree(false);
    setInvalid(false);
    setCaption("");
    setPhoto(null);
    setDraft("");
    setBioDraft("");
    setNameDraft("");
    setCountry("Todos os países");
    setCategory("Tudo");
    setNotice("");
  }
  function profile(p: Person, scope = "Perfil") {
    setSelected(p);
    setSafety(scope);
    setReason(false);
  }
  const current = people.find((p) => p.id === chatId);
  const chatPeople = available
    .filter((p) => (state.chats[p.id] || []).length > 0)
    .sort(
      (a, b) =>
        (state.chats[b.id]?.at(-1)?.createdAt || 0) -
        (state.chats[a.id]?.at(-1)?.createdAt || 0),
    );
  const online = available.filter(
    (p) => p.online && (country === "Todos os países" || p.country === country),
  );
  const countryList = [
    "Todos os países",
    ...new Set(people.map((p) => p.country)),
  ];

  const icon = (
    name: keyof typeof Ionicons.glyphMap,
    size = 22,
    color = C.ink,
  ) => <Ionicons name={name} size={size} color={color} />;
  const action = (label: string, onPress: () => void, secondary = false) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        s.action,
        secondary && s.secondary,
        label === "Apagar definitivamente" && { backgroundColor: "#b22845" },
        pressed && { transform: [{ translateY: 2 }] },
      ]}
    >
      <Text style={[s.actionText, secondary && s.secondaryText]}>{label}</Text>
    </Pressable>
  );
  const avatar = (p: Person, size = 38) => (
    <View style={{ position: "relative" }}>
      <Image
        source={imageFor(p, "portrait")}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
      {p.online && <View style={s.dot} />}
    </View>
  );
  const personTile = (p: Person) => (
    <Pressable
      key={p.id}
      onPress={() => profile(p)}
      style={[s.personTile, { width: tileWidth }]}
    >
      <Image source={imageFor(p, "portrait")} style={s.personImage} />
      <View style={s.personShade}>
        <View style={s.personNameRow}>
          <Text style={s.personName}>
            {p.name}, {p.age}
          </Text>
          {p.online && <View style={s.smallDot} />}
        </View>
        <Text style={s.personPlace}>
          {flags[p.code] || "🌍"} {p.city}, {p.country}
        </Text>
      </View>
      <Pressable
        accessibilityLabel={`Conversar com ${p.name}`}
        onPress={(event) => {
          event.stopPropagation();
          openChat(p.id);
        }}
        style={s.personChat}
      >
        {icon("chatbubble-outline", 18, C.blue)}
      </Pressable>
    </Pressable>
  );
  const postTile = (p: Person) => (
    <View key={p.id} style={[s.postTile, { width: tileWidth }]}>
      <Pressable
        accessibilityLabel={"Ver publicação de " + p.name}
        onPress={() => profile(p, "Publicação")}
      >
        <Image
          accessibilityLabel={p.alt}
          source={imageFor(p, "post")}
          style={[s.postImage, { height: tileWidth * 1.06 }]}
        />
        <View style={s.countryPill}>
          <Text style={s.countryPillText}>
            {flags[p.code] || "🌍"} {p.country}
          </Text>
        </View>
      </Pressable>
      <View style={s.postBody}>
        <Pressable
          accessibilityLabel={"Responder a " + p.name}
          onPress={() => openChat(p.id, "", p.id)}
        >
          <Text style={s.caption}>{p.caption}</Text>
        </Pressable>
        <View style={s.postActions}>
          <Pressable style={[s.author, { flex: 1 }]} onPress={() => profile(p)}>
            {tileWidth >= 186 && avatar(p, 25)}
            <Text numberOfLines={1} style={s.authorName}>
              {p.name}
            </Text>
          </Pressable>
          <Pressable
            style={s.tap}
            accessibilityLabel={"Curtir " + p.name}
            onPress={() => toggleLike(p.id)}
          >
            <Pop trigger={liked(p.id)}>
              {icon(
                liked(p.id) ? "heart" : "heart-outline",
                21,
                liked(p.id) ? C.red : C.ink,
              )}
            </Pop>
          </Pressable>
          <Pressable
            style={s.tap}
            accessibilityLabel={"Mensagem para " + p.name}
            onPress={() => openChat(p.id, "", p.id)}
          >
            {icon("paper-plane-outline", 20, C.ink)}
          </Pressable>
        </View>
      </View>
    </View>
  );

  const logo = (
    <PlayPio>
      <Brand />
    </PlayPio>
  );
  if (!loaded || (!fonts && !fontError))
    return (
      <SafeAreaView style={s.center}>
        <Pio size={148} />
      </SafeAreaView>
    );
  const onboard =
    available.length > 0 && (tour || (intro && state.consent !== 1));
  const screen = onboard ? 0 : state.consent !== 1 ? 1 : 2;
  const renderPage = () => {
    if (onboard)
      return (
        <Intro
          stories={available}
          initialId={firstStory?.id}
          initialText={firstText}
          done={(story, text) => {
            setFirstText(tour ? undefined : text);
            if (tour && story) openChat(story.id, text, story.id);
            setFirstStory(tour ? undefined : story);

            showIntro(false);
            setTour(false);
          }}
        />
      );
    if (state.consent !== 1)
      return (
        <SafeAreaView style={[s.root, { backgroundColor: "#ffffff" }]}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View style={{ width: "100%", maxWidth: 490 }}>
              <>
                <View style={{ padding: 22, gap: 16 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Pressable
                      accessibilityLabel={
                        firstStory ? "Voltar à resposta" : "Voltar aos assuntos"
                      }
                      accessibilityRole="button"
                      hitSlop={12}
                      onPress={() => {
                        showIntro(true);
                        setInvalid(false);
                      }}
                    >
                      {icon("arrow-back", 26, C.blue)}
                    </Pressable>
                    <Brand />
                  </View>
                  {firstStory && (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 14,
                        marginVertical: 5,
                        backgroundColor: "#FFF5D9",
                        padding: 14,
                        borderRadius: 20,
                      }}
                    >
                      <Image
                        source={posts[firstStory.photo]}
                        style={{
                          width: 80,
                          height: 84,
                          borderRadius: 6,
                          transform: [{ rotate: "-4deg" }],
                        }}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={s.authorName}>
                          {firstStory.name} · {firstStory.city}
                        </Text>
                        <Text
                          style={{
                            fontFamily: "Hand",
                            color: C.ink,
                            fontSize: 24,
                            lineHeight: 25,
                          }}
                        >
                          {firstStory.caption}
                        </Text>
                      </View>
                    </View>
                  )}
                  <Text
                    style={{
                      fontFamily: "Heavy",
                      fontSize: 32,
                      letterSpacing: -1,
                      color: C.ink,
                    }}
                  >
                    Só falta um passo
                  </Text>
                  <Text style={s.copy}>
                    Nesta prévia, os perfis são fictícios e as mensagens ficam
                    só neste dispositivo.
                  </Text>
                  <Text style={s.authorName}>Data de nascimento</Text>
                  <TextInput
                    accessibilityLabel="Data de nascimento"
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor={C.muted}
                    inputMode="numeric"
                    maxLength={10}
                    value={birth}
                    onChangeText={(v) => {
                      setInvalid(false);
                      setBirth(
                        v
                          .replace(/\D/g, "")
                          .slice(0, 8)
                          .replace(/^(\d{2})(\d)/, "$1/$2")
                          .replace(/^(\d{2}\/\d{2})(\d)/, "$1/$2"),
                      );
                    }}
                    style={s.formInput}
                  />
                  <Text style={s.copy}>
                    Você precisa ter 18 anos. A data não fica salva.
                  </Text>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: agree }}
                    onPress={() => setAgree(!agree)}
                    style={s.author}
                  >
                    {icon(agree ? "checkbox" : "square-outline", 26, C.blue)}
                    <Text style={[s.copy, { flex: 1 }]}>
                      Aceito as regras. Respeito limites e não publico assédio,
                      nudez, exploração de menores, ameaças ou dados de
                      terceiros.
                    </Text>
                  </Pressable>
                  {invalid && (
                    <Text
                      accessibilityRole="alert"
                      style={{ color: "#a02232" }}
                    >
                      {!isAdult(birth)
                        ? "Informe uma data válida. Acesso restrito a maiores de 18 anos."
                        : "Aceite as regras para continuar."}
                    </Text>
                  )}
                  {action(
                    firstStory ? "Abrir conversa" : "Explorar histórias",
                    () => {
                      if (!agree || !isAdult(birth)) return setInvalid(true);
                      setBirth("");
                      update({ consent: 1 });
                      if (firstStory)
                        openChat(firstStory.id, firstText, firstStory.id);
                      setFirstStory(undefined);
                      setFirstText(undefined);
                    },
                  )}
                </View>
              </>
            </View>
          </ScrollView>
        </SafeAreaView>
      );
    return (
      <SafeAreaView style={s.root} edges={["top", "bottom"]}>
        <StatusBar barStyle="dark-content" />
        <View style={s.shell}>
          {!(tab === "messages" && current) && (
            <View style={s.top}>
              {logo}
              <Pressable
                onPress={() => setCompose(true)}
                accessibilityLabel="Nova publicação"
                style={s.createButton}
              >
                {icon("add", 23, C.white)}
                <Text
                  style={{ fontFamily: "Outfit", fontSize: 15, color: C.white }}
                >
                  Criar
                </Text>
              </Pressable>
            </View>
          )}
          <Switch
            compact
            id={tab + (tab === "messages" && current ? "-" + current.id : "")}
            order={
              tabs.findIndex((t) => t.id === tab) +
              (tab === "messages" && current ? 0.5 : 0)
            }
          >
            {tab === "explore" && (
              <>
                <View style={s.heading}>
                  <View>
                    <Text style={s.title}>Break the Ice</Text>
                    <Text style={s.subtitle}>
                      Responda a uma foto para puxar papo.
                    </Text>
                  </View>
                </View>
                <ScrollView contentContainerStyle={s.pageContent}>
                  <ScrollView
                    horizontal
                    style={{ flexGrow: 0 }}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={s.chips}
                  >
                    {categories.map((c) => (
                      <Pressable
                        key={c}
                        onPress={() => setCategory(c)}
                        accessibilityState={{ selected: category === c }}
                        style={[s.chip, category === c && s.chipActive]}
                      >
                        <Text
                          style={[
                            s.chipText,
                            category === c && s.chipTextActive,
                          ]}
                        >
                          {c}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                  <Reveal key={category}>
                    <View style={s.grid}>
                      {state.ownPosts
                        .filter(
                          (p) => category === "Tudo" || p.category === category,
                        )
                        .map((p) => (
                          <View
                            key={p.id}
                            style={[s.postTile, { width: tileWidth }]}
                          >
                            <Image
                              source={{ uri: p.uri }}
                              style={s.postImage}
                            />
                            <View style={s.postBody}>
                              <Text style={s.ownLabel}>SUA HISTÓRIA</Text>
                              <Text style={s.caption}>{p.caption}</Text>
                            </View>
                          </View>
                        ))}
                      {filtered.map(postTile)}
                      {!filtered.length &&
                        !state.ownPosts.some(
                          (p) => category === "Tudo" || category === p.category,
                        ) && (
                          <View style={s.empty}>
                            <Text style={s.emptyTitle}>Sem fotos por aqui</Text>
                            {category !== "Tudo" &&
                              action("Ver todos os assuntos", () =>
                                setCategory("Tudo"),
                              )}
                          </View>
                        )}
                    </View>
                  </Reveal>
                  <Text style={s.demoFooter}>
                    Perfis e presença são ilustrativos nesta versão.
                  </Text>
                </ScrollView>
              </>
            )}
            {tab === "online" && (
              <>
                <View style={s.heading}>
                  <View>
                    <Text style={s.title}>Online agora</Text>
                    <Text style={s.subtitle}>
                      {country === "Todos os países"
                        ? "Presença simulada nesta prévia."
                        : country + " · Prévia"}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setFilterOpen(true)}
                    accessibilityLabel="Filtrar por país"
                    style={[
                      s.filterButton,
                      country !== "Todos os países" && {
                        borderColor: C.blue,
                        borderWidth: 2,
                      },
                    ]}
                  >
                    {icon("options-outline", 20, C.blue)}
                  </Pressable>
                </View>
                <ScrollView contentContainerStyle={s.pageContent}>
                  <View style={s.grid}>
                    {online.map(personTile)}
                    {online.length === 0 && (
                      <View style={s.empty}>
                        <Pio size={112} mode="rest" />
                        <Text style={s.emptyTitle}>
                          Ninguém online por aqui
                        </Text>
                        {country !== "Todos os países" &&
                          action("Ver todos os países", () =>
                            setCountry("Todos os países"),
                          )}
                      </View>
                    )}
                  </View>
                </ScrollView>
              </>
            )}
            {tab === "messages" && (
              <>
                {!current && (
                  <View style={s.heading}>
                    <View>
                      <Text style={s.title}>Mensagens</Text>
                      <Text style={s.subtitle}>
                        Conversas salvas neste dispositivo
                      </Text>
                    </View>
                  </View>
                )}
                {current ? (
                  <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                  >
                    <Pressable
                      accessibilityLabel="Perfil e denúncia da conversa"
                      style={s.chatHeader}
                      onPress={() => profile(current, "Conversa")}
                    >
                      <Pressable
                        accessibilityLabel="Voltar"
                        onPress={(event) => {
                          event.stopPropagation();
                          setChatId(null);
                          sentAt(0);
                        }}
                      >
                        {icon("arrow-back", 22, C.blue)}
                      </Pressable>
                      {avatar(current, 42)}
                      <View>
                        <Text style={s.chatHeaderName}>{current.name}</Text>
                        <Text style={s.smallMuted}>
                          {current.city} · Exemplo
                        </Text>
                      </View>
                      <View style={{ flex: 1 }} />
                      {icon("ellipsis-horizontal", 22, C.muted)}
                    </Pressable>
                    <ScrollView
                      style={{ flex: 1, backgroundColor: "#F4F8FF" }}
                      ref={chatLog}
                      onContentSizeChange={() =>
                        chatLog.current?.scrollToEnd({
                          animated: !reduced && !!sent,
                        })
                      }
                      contentContainerStyle={s.chatLog}
                    >
                      <View style={s.chatHint}>
                        {sent > 0 ? (
                          <Pio size={92} mode="deliver" key={sent} />
                        ) : !state.chats[current.id]?.length ? (
                          <Pio size={112} mode="hug" />
                        ) : null}
                        <Text style={s.smallMuted}>
                          Esta conversa é salva apenas neste dispositivo.
                        </Text>
                      </View>
                      {(state.chats[current.id] || []).map((m) => (
                        <Reveal enabled={m.createdAt === sent} key={m.id}>
                          <View style={s.bubble}>
                            <Text style={s.bubbleText}>{m.text}</Text>
                            {m.postId !== undefined && (
                              <View style={s.replyQuote}>
                                <Image
                                  source={
                                    posts[
                                      people.find((p) => p.id === m.postId)
                                        ?.photo || 0
                                    ]
                                  }
                                  style={s.replyPhoto}
                                />
                                <Text style={s.replyQuoteText}>
                                  Break the Ice ·{" "}
                                  {
                                    people.find((p) => p.id === m.postId)
                                      ?.caption
                                  }
                                </Text>
                              </View>
                            )}
                            <Text style={s.bubbleTime}>
                              {new Date(m.createdAt).toLocaleTimeString(
                                "pt-BR",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )}
                            </Text>
                          </View>
                        </Reveal>
                      ))}
                    </ScrollView>
                    {replyPostId !== null && (
                      <View style={s.replyPreview}>
                        <Image
                          source={posts[current.photo]}
                          style={s.replyPhoto}
                        />
                        <Text style={s.replyPreviewText}>
                          {current.name} · {current.caption}
                        </Text>
                        <Pressable
                          accessibilityLabel="Remover foto da resposta"
                          hitSlop={10}
                          onPress={() => setReplyPostId(null)}
                        >
                          {icon("close", 18, C.muted)}
                        </Pressable>
                      </View>
                    )}
                    <View style={s.inputRow}>
                      <TextInput
                        value={draft}
                        onChangeText={setDraft}
                        placeholder={`Mensagem para ${current.name}`}
                        placeholderTextColor={C.muted}
                        style={s.messageInput}
                        multiline
                      />
                      <Pressable
                        accessibilityLabel="Enviar mensagem"
                        onPress={() => send()}
                        disabled={!draft.trim()}
                        style={[
                          s.sendButton,
                          !draft.trim() && { backgroundColor: "#8196b6" },
                        ]}
                      >
                        {icon("send", 20, C.white)}
                      </Pressable>
                    </View>
                  </KeyboardAvoidingView>
                ) : (
                  <ScrollView contentContainerStyle={s.pageContent}>
                    {chatPeople.length ? (
                      chatPeople.map((p) => (
                        <Pressable
                          key={p.id}
                          onPress={() => {
                            setChatId(p.id);
                            setDraft("");
                            setReplyPostId(null);
                          }}
                          style={s.inboxRow}
                        >
                          {avatar(p, 52)}
                          <View style={{ flex: 1 }}>
                            <Text style={s.chatHeaderName}>{p.name}</Text>
                            <Text style={s.smallMuted} numberOfLines={1}>
                              {state.chats[p.id].at(-1)?.text}
                            </Text>
                          </View>
                          {icon("chevron-forward", 18, C.muted)}
                        </Pressable>
                      ))
                    ) : (
                      <View style={s.empty}>
                        <Pio size={144} mode="hug" />
                        <Text style={s.emptyTitle}>
                          Suas conversas começam aqui
                        </Text>
                        <Text style={s.emptyText}>
                          Responda a uma foto no Break the Ice ou converse com
                          alguém na aba Online.
                        </Text>
                        {action("Explorar histórias", () => setTab("explore"))}
                      </View>
                    )}
                  </ScrollView>
                )}
              </>
            )}
            {tab === "likes" && (
              <>
                <View style={s.heading}>
                  <View>
                    <Text style={s.title}>Curtidas</Text>
                    <Text style={s.subtitle}>
                      Perfis que você marcou com um coração
                    </Text>
                  </View>
                </View>
                <ScrollView contentContainerStyle={s.pageContent}>
                  {state.liked.length ? (
                    <View style={s.grid}>
                      {available.filter((p) => liked(p.id)).map(personTile)}
                    </View>
                  ) : (
                    <View style={s.empty}>
                      <Pio size={126} mode="hug" />
                      <Text style={s.emptyTitle}>Quem você quer rever?</Text>
                      <Text style={s.emptyText}>
                        Curta pessoas e histórias para encontrá-las aqui.
                      </Text>
                      {action("Conhecer pessoas", () => setTab("online"))}
                    </View>
                  )}
                </ScrollView>
              </>
            )}
            {tab === "me" && (
              <>
                <View style={s.heading}>
                  <View>
                    <Text style={s.title}>Meu perfil</Text>
                  </View>
                </View>
                <ScrollView contentContainerStyle={s.pageContent}>
                  <View style={s.meCard}>
                    <PlayPio>
                      <Pio size={112} mode="hug" />
                    </PlayPio>
                    <Text style={s.meName}>{state.name}</Text>
                    <Text style={s.meBio}>{state.bio}</Text>
                    <Pressable
                      onPress={() => {
                        setTab("explore");
                        showIntro(true);
                        setTour(true);
                      }}
                    >
                      <Text style={s.link}>Rever apresentação</Text>
                    </Pressable>

                    {action(
                      "Editar perfil",
                      () => {
                        setNameDraft(state.name);
                        setBioDraft(state.bio);
                        setEditing(true);
                      },
                      true,
                    )}
                  </View>
                  <View style={s.settings}>
                    <View
                      style={{
                        flexDirection: "row",
                        paddingVertical: 16,
                        borderBottomWidth: 1,
                        borderColor: C.line,
                      }}
                    >
                      {[
                        [state.ownPosts.length, "Fotos"],
                        [state.liked.length, "Curtidas"],
                        [chatPeople.length, "Conversas"],
                      ].map(([n, label]) => (
                        <View
                          key={label}
                          style={{ flex: 1, alignItems: "center" }}
                        >
                          <Text style={s.count}>{n}</Text>
                          <Text style={s.smallMuted}>{label}</Text>
                        </View>
                      ))}
                    </View>
                    <Text style={s.sectionEyebrow}>PRIVACIDADE</Text>
                    <Text style={s.settingText}>
                      {state.blocked.length} perfis bloqueados ·{" "}
                      {state.reports.length} denúncias locais
                    </Text>
                    <Pressable onPress={() => update({ blocked: [] })}>
                      <Text style={s.link}>Desbloquear todos os perfis</Text>
                    </Pressable>
                    <Pressable onPress={() => setPrivacy(!privacy)}>
                      <Text style={s.link}>Privacidade e regras</Text>
                    </Pressable>
                    {privacy && (
                      <Text style={s.settingText}>
                        Esta prévia guarda o perfil, publicações, conversas,
                        curtidas, bloqueios e denúncias no dispositivo, sem
                        criptografia própria. Não há envio para outros usuários
                        ou moderadores. Use apenas fotos suas. Assédio, ameaças,
                        exploração infantil, nudez e exposição de dados pessoais
                        são proibidos. Para denunciar, abra o perfil pela foto
                        ou conversa. Apagar os dados remove os registros locais
                        do Wing, sem apagar originais da galeria.
                      </Text>
                    )}
                    {erase ? (
                      <>
                        <Text style={s.settingText}>
                          Apagar perfil, fotos, mensagens e registros desta
                          prévia neste dispositivo? Não há como desfazer.
                        </Text>
                        {action("Apagar definitivamente", clearData)}
                        {action("Cancelar", () => setErase(false), true)}
                      </>
                    ) : (
                      action("Apagar dados locais", () => setErase(true), true)
                    )}
                  </View>
                </ScrollView>
              </>
            )}
          </Switch>
          <View style={s.tabBar}>
            {tabs.map((t) => (
              <Pressable
                key={t.id}
                accessibilityLabel={t.title}
                accessibilityRole="tab"
                accessibilityState={{ selected: tab === t.id }}
                onPress={() => {
                  sentAt(0);
                  setTab(t.id);
                  setChatId(null);
                  setReplyPostId(null);
                }}
                style={[s.tabItem, t.id === "messages" && { flex: 1.25 }]}
              >
                <View
                  style={[
                    s.tabIcon,
                    tab === t.id && { backgroundColor: C.pale },
                  ]}
                >
                  <Pop trigger={tab === t.id}>
                    {icon(
                      tab === t.id
                        ? (t.icon.replace(
                            "-outline",
                            "",
                          ) as keyof typeof Ionicons.glyphMap)
                        : t.icon,
                      23,
                      tab === t.id ? C.blue : C.muted,
                    )}
                  </Pop>
                </View>
                <Text
                  style={[
                    s.tabLabel,
                    width < 360 && { fontSize: 10 },
                    tab === t.id && s.tabLabelActive,
                  ]}
                >
                  {t.title}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        {!!notice && (
          <View style={s.toast}>
            <Text style={s.toastText}>{notice}</Text>
          </View>
        )}
        <Modal
          visible={!!selected}
          transparent
          animationType={reduced ? "none" : "slide"}
          onRequestClose={() => setSelected(null)}
        >
          {selected && (
            <View style={s.modalShade}>
              <View style={s.sheet}>
                <View style={s.handle} />
                <Pressable
                  onPress={() => setSelected(null)}
                  style={s.close}
                  hitSlop={7}
                  accessibilityLabel="Fechar"
                >
                  {icon("close", 24, C.ink)}
                </Pressable>
                <ScrollView>
                  {reason ? (
                    <View style={s.sheetBody}>
                      <Text style={s.sheetTitle}>Denunciar e bloquear</Text>
                      <Text style={s.copy}>
                        {safety} de {selected.name}. Escolha o motivo. Nesta
                        prévia o registro fica só no aparelho e não chega a um
                        moderador. A conversa será removida.
                      </Text>
                      {[
                        "Assédio ou ameaça",
                        "Menor de idade ou exploração infantil",
                        "Nudez ou conteúdo sexual",
                        "Golpe ou perfil falso",
                        "Outro",
                      ].map((r) => (
                        <View key={r}>
                          {action(r, () => hidePerson(selected.id, r), true)}
                        </View>
                      ))}
                    </View>
                  ) : (
                    <>
                      <Image
                        source={imageFor(selected, "portrait")}
                        style={s.profileHero}
                      />
                      <View style={s.sheetBody}>
                        <Text style={s.profileName}>
                          {selected.name}, {selected.age}{" "}
                          {flags[selected.code] || "🌍"}
                        </Text>
                        <Text style={s.profileLocation}>
                          {selected.city}, {selected.country} ·{" "}
                          {selected.looking}
                        </Text>
                        <Text style={s.profileBio}>{selected.bio}</Text>
                        <Text style={s.sectionEyebrow}>INTERESSES</Text>
                        <View style={s.tagRow}>
                          {selected.interests.map((x) => (
                            <Text key={x} style={s.tag}>
                              {x}
                            </Text>
                          ))}
                        </View>
                        <Text style={s.sectionEyebrow}>IDIOMAS</Text>
                        <Text style={s.settingText}>
                          {selected.languages.join(" · ")}
                        </Text>
                        <Image
                          source={posts[selected.photo]}
                          style={{
                            width: "100%",
                            height: 170,
                            borderRadius: 12,
                          }}
                        />
                        <Text style={s.caption}>{selected.caption}</Text>
                        <View style={s.profileActions}>
                          {action("Conversar", () => openChat(selected.id))}
                          {action(
                            liked(selected.id) ? "Curtido ♥" : "Curtir ♡",
                            () => toggleLike(selected.id),
                            true,
                          )}
                        </View>
                        <View style={s.safetyRow}>
                          <Pressable onPress={() => setReason(true)}>
                            <Text style={s.safetyText}>Denunciar</Text>
                          </Pressable>
                          <Pressable onPress={() => hidePerson(selected.id)}>
                            <Text style={s.safetyText}>Bloquear</Text>
                          </Pressable>
                        </View>
                      </View>
                    </>
                  )}
                </ScrollView>
              </View>
            </View>
          )}
        </Modal>
        <Modal
          visible={compose}
          transparent
          animationType={reduced ? "none" : "slide"}
          onRequestClose={() => setCompose(false)}
        >
          <View style={s.modalShade}>
            <View style={s.sheet}>
              <View style={s.handle} />
              <Pressable
                onPress={() => setCompose(false)}
                style={s.close}
                hitSlop={7}
                accessibilityLabel="Fechar"
              >
                {icon("close", 24)}
              </Pressable>
              <ScrollView contentContainerStyle={s.sheetBody}>
                <Text style={s.sheetTitle}>Nova história</Text>
                <Text style={s.subtitle}>
                  Compartilhe um momento que abra uma conversa.
                </Text>
                <Pressable
                  onPress={pickPhoto}
                  style={[
                    s.photoPicker,
                    { height: Math.min(210, height * 0.22) },
                  ]}
                >
                  {photo ? (
                    <Image source={{ uri: photo }} style={s.pickedImage} />
                  ) : (
                    <>
                      <Text style={s.emptyIcon}>
                        {icon("image-outline", 38, C.blue)}
                      </Text>
                      <Text style={s.link}>Escolher foto</Text>
                    </>
                  )}
                </Pressable>
                <Text style={s.formLabel}>PERGUNTA OU LEGENDA</Text>
                <TextInput
                  accessibilityLabel="Pergunta ou legenda"
                  value={caption}
                  onChangeText={setCaption}
                  multiline
                  maxLength={180}
                  placeholder="Qual lugar você sonha conhecer?"
                  style={s.formInput}
                />
                <Text style={s.formLabel}>ASSUNTO</Text>
                <ScrollView horizontal contentContainerStyle={s.chips}>
                  {categories.slice(1).map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => setPostCategory(c)}
                      style={[s.chip, postCategory === c && s.chipActive]}
                    >
                      <Text
                        style={[
                          s.chipText,
                          postCategory === c && s.chipTextActive,
                        ]}
                      >
                        {c}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
                {action("Publicar história", publish)}
              </ScrollView>
            </View>
          </View>
        </Modal>
        <Modal
          visible={filterOpen}
          transparent
          animationType={reduced ? "none" : "slide"}
          onRequestClose={() => setFilterOpen(false)}
        >
          <View style={s.modalShade}>
            <View style={s.sheet}>
              <View style={s.handle} />
              <Pressable
                onPress={() => setFilterOpen(false)}
                style={s.close}
                hitSlop={7}
                accessibilityLabel="Fechar"
              >
                {icon("close", 24)}
              </Pressable>
              <ScrollView contentContainerStyle={s.sheetBody}>
                <Text style={s.sheetTitle}>Explorar países</Text>
                <Text style={s.subtitle}>
                  Veja perfis de exemplo de diferentes lugares.
                </Text>
                <View style={s.countryList}>
                  {countryList.map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => {
                        setCountry(c);
                        setFilterOpen(false);
                      }}
                      style={[
                        s.countryOption,
                        country === c && s.countrySelected,
                      ]}
                    >
                      <Text style={s.countryText}>{c}</Text>
                      {c === country && icon("checkmark", 19, C.blue)}
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
        <Modal
          visible={editing}
          transparent
          animationType={reduced ? "none" : "slide"}
          onRequestClose={() => setEditing(false)}
        >
          <View style={s.modalShade}>
            <View style={s.sheet}>
              <View style={s.handle} />
              <Pressable
                onPress={() => setEditing(false)}
                style={s.close}
                hitSlop={7}
                accessibilityLabel="Fechar"
              >
                {icon("close", 24)}
              </Pressable>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={s.sheetBody}
              >
                <Text style={s.sheetTitle}>Editar perfil</Text>
                <Text style={s.formLabel}>NOME</Text>
                <TextInput
                  accessibilityLabel="Nome"
                  value={nameDraft}
                  maxLength={40}
                  onChangeText={setNameDraft}
                  style={s.formInput}
                />
                <Text style={s.formLabel}>SOBRE VOCÊ</Text>
                <TextInput
                  accessibilityLabel="Sobre você"
                  value={bioDraft}
                  maxLength={240}
                  onChangeText={setBioDraft}
                  style={s.formInput}
                  multiline
                />
                {action("Salvar perfil", () => {
                  if (!nameDraft.trim()) {
                    setNotice("Informe seu nome.");
                    return;
                  }
                  update({ name: nameDraft.trim(), bio: bioDraft.trim() });
                  setEditing(false);
                })}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  };
  return (
    <Switch id={String(screen)} order={screen}>
      {renderPage()}
    </Switch>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <MotionPreference>
        <AppBody />
      </MotionPreference>
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  count: { fontFamily: "Outfit", fontSize: 24, color: C.blue },
  tabIcon: {
    borderRadius: 18,
    minWidth: 48,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  handle: {
    height: 5,
    width: 42,
    borderRadius: 6,
    alignSelf: "center",
    backgroundColor: "#D9E3EF",
    position: "absolute",
    top: 13,
  },
  copy: { fontSize: 15, lineHeight: 21, color: C.muted },
  tap: {
    width: 31,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  replyPreview: {
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: C.pale,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  replyPreviewText: { flex: 1, color: C.blue, fontSize: 12, fontWeight: "700" },
  replyQuote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 8,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 7,
    padding: 5,
  },
  replyPhoto: { width: 36, height: 36, borderRadius: 5 },
  replyQuoteText: { color: C.white, fontSize: 13, flex: 1 },
  root: { flex: 1, backgroundColor: C.white },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  shell: {
    flex: 1,
    width: "100%",
    maxWidth: 820,
    alignSelf: "center",
    backgroundColor: C.bg,
  },
  top: {
    height: 68,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heading: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.white,
  },
  title: {
    fontSize: 29,
    color: C.ink,
    fontFamily: "Outfit",
    letterSpacing: -1,
  },
  subtitle: { fontSize: 15, color: C.muted, marginTop: 4 },
  createButton: {
    flexDirection: "row",
    gap: 3,
    borderRadius: 20,
    paddingHorizontal: 13,
    height: 39,
    backgroundColor: C.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  filterButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: C.pale,
    alignItems: "center",
    justifyContent: "center",
  },
  pageContent: { paddingBottom: 24, flexGrow: 1 },
  chips: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 18, gap: 8 },
  chip: {
    paddingVertical: 9,
    paddingHorizontal: 15,
    backgroundColor: "#f0f4fa",
    borderRadius: 22,
  },
  chipActive: { backgroundColor: C.blue },
  chipText: { fontFamily: "Outfit", fontSize: 15, color: C.muted },
  chipTextActive: { color: C.white },
  grid: {
    paddingHorizontal: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  postTile: {
    backgroundColor: C.white,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: C.line,
    overflow: "hidden",
    marginBottom: 6,
  },
  postImage: { borderRadius: 0, width: "100%", height: 200 },
  countryPill: {
    position: "absolute",
    top: 10,
    left: 9,
    backgroundColor: "rgba(10,25,48,.72)",
    paddingVertical: 4,
    paddingHorizontal: 7,
    borderRadius: 7,
  },
  countryPillText: { color: "white", fontSize: 12, fontFamily: "Outfit" },
  postBody: { paddingHorizontal: 9, paddingTop: 11 },
  author: { flexDirection: "row", alignItems: "center", gap: 6 },
  authorName: {
    color: C.ink,
    fontSize: 13,
    fontFamily: "Outfit",
    flexShrink: 1,
  },
  caption: {
    fontFamily: "Outfit",
    fontSize: 16,
    letterSpacing: -0.35,
    lineHeight: 19,
    color: C.ink,
    minHeight: 38,
  },
  postActions: { flexDirection: "row", alignItems: "center" },
  dot: {
    position: "absolute",
    bottom: 0,
    right: -1,
    width: 10,
    height: 10,
    borderRadius: 6,
    backgroundColor: C.green,
    borderWidth: 1.5,
    borderColor: C.white,
  },
  smallDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.green },
  ownLabel: { fontSize: 10, fontWeight: "800", color: C.blue },
  personTile: {
    height: 225,
    borderRadius: 19,
    overflow: "hidden",
    backgroundColor: C.line,
    position: "relative",
  },
  personImage: { width: "100%", height: "100%", resizeMode: "cover" },
  personShade: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 11,
    paddingBottom: 12,
    paddingHorizontal: 11,
    backgroundColor: "rgba(13,37,62,0.64)",
  },
  personNameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  personName: { fontSize: 17, fontFamily: "Outfit", color: C.white },
  personPlace: { fontSize: 12, color: C.white, marginTop: 4 },
  personChat: {
    position: "absolute",
    right: 10,
    top: 10,
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionEyebrow: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
    color: C.muted,
    marginTop: 17,
    marginBottom: 10,
  },
  demoFooter: {
    textAlign: "center",
    color: C.muted,
    fontSize: 11,
    marginTop: 18,
    marginBottom: 8,
  },
  tabBar: {
    height: 70,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.line,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  tabItem: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3 },
  tabLabel: { fontSize: 11, color: C.muted, fontWeight: "600" },
  tabLabelActive: { color: C.blue },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    margin: 20,
    marginTop: 30,
    backgroundColor: C.white,
    borderRadius: 22,
  },
  emptyIcon: { fontSize: 40, color: C.blue },
  emptyTitle: {
    fontSize: 22,
    fontFamily: "Outfit",
    color: C.ink,
    textAlign: "center",
    marginTop: 10,
  },
  emptyText: {
    fontSize: 15,
    color: C.muted,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 19,
  },
  action: {
    borderBottomWidth: 3,
    borderColor: "#1235a1",
    backgroundColor: C.blue,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  actionText: {
    color: C.white,
    fontSize: 16,
    fontFamily: "Outfit",
    textAlign: "center",
  },
  secondary: { backgroundColor: C.pale, borderColor: "#d3e6fe" },
  secondaryText: { color: C.blue },
  inboxRow: {
    borderColor: C.line,
    borderWidth: 1,
    marginHorizontal: 18,
    marginTop: 10,
    padding: 13,
    borderRadius: 17,
    backgroundColor: C.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  chatHeader: {
    padding: 12,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderColor: C.line,
  },
  chatHeaderName: { fontSize: 18, fontFamily: "Outfit", color: C.ink },
  smallMuted: { fontSize: 12, color: C.muted, marginTop: 3 },
  chatLog: { padding: 18, gap: 12, flexGrow: 1, justifyContent: "flex-end" },
  chatHint: { alignItems: "center", marginBottom: 12 },
  bubble: {
    alignSelf: "flex-end",
    maxWidth: "90%",
    padding: 12,
    paddingHorizontal: 15,
    backgroundColor: C.blue,
    borderRadius: 17,
    borderBottomRightRadius: 4,
  },
  bubbleText: { color: C.white, fontSize: 16, lineHeight: 20 },
  bubbleTime: {
    color: "#DBECFF",
    fontSize: 10,
    textAlign: "right",
    marginTop: 5,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    padding: 12,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderColor: C.line,
  },
  messageInput: {
    backgroundColor: "#f4f7fe",
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: C.ink,
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: C.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  meCard: {
    backgroundColor: "#eef6ff",
    alignItems: "center",
    borderRadius: 22,
    margin: 17,
    padding: 22,
  },
  meName: { fontSize: 22, fontWeight: "800", color: C.ink, marginTop: 12 },
  meBio: {
    fontSize: 13,
    color: C.muted,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 6,
  },
  settings: {
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.white,
    borderRadius: 20,
    margin: 17,
    marginTop: 16,
    padding: 14,
  },
  settingText: {
    fontSize: 15,
    color: C.ink,
    lineHeight: 21,
    marginBottom: 10,
  },
  link: {
    color: C.blue,
    fontFamily: "Outfit",
    fontSize: 15,
    marginHorizontal: 20,
    marginTop: 5,
    marginBottom: 8,
  },

  modalShade: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(13,35,56,0.42)",
  },
  sheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "91%",
    paddingTop: 12,
    width: "100%",
    alignSelf: "center",
    maxWidth: 500,
  },
  close: {
    backgroundColor: "#f0f5fb",
    borderRadius: 20,
    alignSelf: "flex-end",
    marginRight: 20,
    marginBottom: 4,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetBody: { paddingHorizontal: 22, paddingBottom: 36 },
  sheetTitle: {
    fontFamily: "Outfit",
    fontSize: 27,
    color: C.ink,
    marginBottom: 4,
  },
  profileHero: {
    width: "92%",
    alignSelf: "center",
    borderRadius: 20,
    height: 248,
    resizeMode: "cover",
  },
  profileName: {
    fontSize: 26,
    fontFamily: "Outfit",
    color: C.ink,
    marginTop: 19,
  },
  profileLocation: { fontSize: 13, color: C.muted, marginTop: 5 },
  profileBio: { fontSize: 14, color: C.ink, lineHeight: 21, marginTop: 18 },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
    color: C.blue,
    backgroundColor: C.pale,
    fontSize: 12,
    fontWeight: "700",
  },
  profileActions: { flexDirection: "row", gap: 10, marginTop: 12 },
  safetyRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 22,
  },
  safetyText: { padding: 12, fontSize: 15, color: "#aa2035" },
  photoPicker: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: C.blue,
    borderRadius: 17,
    backgroundColor: C.pale,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    overflow: "hidden",
  },
  pickedImage: { width: "100%", height: "100%" },
  formLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: C.muted,
    letterSpacing: 1.1,
    marginTop: 20,
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: "#f5f8ff",
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 15,
    padding: 13,
    minHeight: 54,
    fontSize: 16,
    color: C.ink,
    textAlignVertical: "top",
  },
  countryList: { marginTop: 15 },
  countryOption: {
    padding: 13,
    borderBottomWidth: 1,
    borderColor: C.line,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  countrySelected: { backgroundColor: C.pale },
  countryText: { fontFamily: "Outfit", fontSize: 16, color: C.ink },
  toast: {
    position: "absolute",
    bottom: 78,
    alignSelf: "center",
    backgroundColor: C.ink,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  toastText: { color: C.white, fontSize: 12, fontWeight: "700" },
});
