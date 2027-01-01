"use client";
import { useContext, useEffect, useRef } from "react";
import { BaseContext } from "@/context/BaseContext";
import styles from "./CareerWave.module.css";

const STRANDS = 72;
const STEP = 6;

const COLOURS = {
  dark: ["#4ce0a0", "#4fb4e8", "#5b62ff", "#9b45ff", "#ee62e0", "#ffab8f"],
  light: ["#12b886", "#2f9be0", "#4a50f0", "#8a35f0", "#dd3fc4", "#ff8a65"],
};

const smooth = (n: number) => n * n * (3 - 2 * n);

const withAlpha = (hex: string, alpha: number) =>
  `${hex}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0")}`;

// Height of the line every strand swings around
const centreY = (x: number, height: number) => height * (0.6 - 0.12 * x);

const spreadY = (x: number, height: number) =>
  height * (0.05 + 0.33 * smooth(x));

// One tight strand on the left that opens into many: one person's code to a team
const strandY = (x: number, strand: number, time: number, height: number) => {
  const drift = Math.sin(x * 3.4 + 0.5 + time * 0.22) * height * 0.07;
  const twist = Math.sin(x * 4.2 - 2.4 - time * 0.3 + strand * 2.9);
  return centreY(x, height) + drift + spreadY(x, height) * twist;
};

// How far the middle strand has swung at x (-1 to 1), and which way it points
const flowAt = (x: number, time: number, width: number, height: number) => {
  const y = (at: number) => strandY(at, 0.5, time, height);
  const reach = height * 0.07 + spreadY(x, height);
  const slope = (y(x + 0.01) - y(x - 0.01)) / (0.02 * width);
  return {
    swing: (y(x) - centreY(x, height)) / reach,
    angle: 90 + (Math.atan(slope) * 180) / Math.PI,
  };
};

export default function CareerWave() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useContext(BaseContext);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const hero = canvas?.parentElement;
    if (!canvas || !context || !hero) return;

    // Text in the hero that takes its gradient from the wave above it
    const followers = Array.from(
      hero.querySelectorAll<HTMLElement>("[data-follows-wave]"),
      (element) => ({ element, x: 0 })
    );

    // Read from the page, as context only catches up after hydration
    const activeTheme =
      document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let gradients: CanvasGradient[] = [];
    let frame = 0;
    let isVisible = false;

    const draw = (now: number) => {
      const time = reducedMotion.matches ? 0 : now / 1000;
      context.clearRect(0, 0, width, height);
      for (let i = 0; i < STRANDS; i++) {
        const strand = i / (STRANDS - 1);
        context.beginPath();
        for (let x = 0; x <= width + STEP; x += STEP) {
          context.lineTo(x, strandY(x / width, strand, time, height));
        }
        context.strokeStyle = gradients[i];
        context.stroke();
      }
      followers.forEach(({ element, x }) => {
        const { swing, angle } = flowAt(x, time, width, height);
        element.style.setProperty("--swing", swing.toFixed(4));
        element.style.setProperty("--angle", `${angle.toFixed(2)}deg`);
      });
    };

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      if (!width || !height) return;
      if (isVisible && !reducedMotion.matches) {
        frame = requestAnimationFrame(loop);
      } else {
        draw(performance.now());
      }
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.scale(ratio, ratio);
      context.lineWidth = 1;

      const { left } = canvas.getBoundingClientRect();
      followers.forEach((follower) => {
        const box = follower.element.getBoundingClientRect();
        follower.x = (box.left + box.width / 2 - left) / width;
      });

      const colours = COLOURS[activeTheme];
      gradients = Array.from({ length: STRANDS }, (_, i) => {
        // Shifting each strand's colours slightly gives the folds their depth
        const shift = (i / (STRANDS - 1) - 0.5) * 0.3;
        const strength = 0.35 + 0.5 * Math.sin((i / (STRANDS - 1)) * Math.PI);
        const gradient = context.createLinearGradient(
          width * shift,
          0,
          width * (1 + shift),
          0
        );
        colours.forEach((colour, index) =>
          gradient.addColorStop(
            index / (colours.length - 1),
            withAlpha(colour, strength)
          )
        );
        return gradient;
      });
      update();
    };

    const resizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      update();
    });
    resizeObserver.observe(canvas);
    visibilityObserver.observe(hero);
    reducedMotion.addEventListener("change", update);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      reducedMotion.removeEventListener("change", update);
    };
  }, [theme]);

  return <canvas ref={canvasRef} className={styles.wave} aria-hidden />;
}
