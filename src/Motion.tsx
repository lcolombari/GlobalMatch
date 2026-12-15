import LottieView from "lottie-react-native";
export type MotionProps = {
  source: React.ComponentProps<typeof LottieView>["source"];
  size: number;
  frame?: number;
  loop: boolean;
};
export default function Motion({ source, size, frame, loop }: MotionProps) {
  return (
    <LottieView
      style={{ width: size, height: size, flexShrink: 0 }}
      source={source}
      autoPlay={frame === undefined}
      loop={loop}
      progress={frame === undefined ? undefined : frame / 181}
    />
  );
}
