"use client";

import { useEffect, useRef } from "react";

interface TimelineProps {
  className?: string;
  children: React.ReactNode;
}

const STAGGER_MS = 160;

// Draws each [data-step] in as it scrolls into view. Steps are only hidden once
// this runs, so the timeline is complete without JavaScript.
export default function Timeline({ className, children }: TimelineProps) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = ref.current;
    if (
      !list ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const steps = Array.from(
      list.querySelectorAll<HTMLElement>("[data-step]")
    ).filter((step) => step.getBoundingClientRect().top > window.innerHeight);

    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, index) => {
            const step = entry.target as HTMLElement;
            step.style.setProperty("--delay", `${index * STAGGER_MS}ms`);
            step.dataset.step = "shown";
            observer.unobserve(step);
          });
      },
      { rootMargin: "0px 0px -5% 0px" }
    );

    // The text sweep is the last part to finish; clearing the state afterwards
    // removes its mask, which would otherwise crop focus outlines
    const handleAnimationEnd = (event: AnimationEvent) => {
      if (event.pseudoElement) return;
      const step = (event.target as HTMLElement).closest<HTMLElement>(
        "[data-step]"
      );
      if (step) step.dataset.step = "";
    };
    list.addEventListener("animationend", handleAnimationEnd);

    steps.forEach((step) => {
      step.dataset.step = "waiting";
      observer.observe(step);
    });

    return () => {
      observer.disconnect();
      list.removeEventListener("animationend", handleAnimationEnd);
      steps.forEach((step) => {
        step.dataset.step = "";
      });
    };
  }, []);

  return (
    <ol ref={ref} className={className}>
      {children}
    </ol>
  );
}
