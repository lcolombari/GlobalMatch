import React, { useLayoutEffect, useRef } from "react";
import lottie from "lottie-web";
import type { MotionProps } from "./Motion";
export default function Motion({ source, size, frame, loop }: MotionProps) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const animation = lottie.loadAnimation({
      container: ref.current!,
      renderer: "svg",
      loop,
      autoplay: frame === undefined,
      animationData: JSON.parse(JSON.stringify(source)),
    });
    if (frame !== undefined) animation.goToAndStop(frame, true);
    return () => animation.destroy();
  }, [source, frame, loop]);
  return (
    <div
      ref={ref}
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        pointerEvents: "none",
      }}
    />
  );
}
