"use client";

import { useRef } from "react";

interface RoleProps {
  className?: string;
  panelClassName?: string;
  defaultOpen?: boolean;
  summary: React.ReactNode;
  children: React.ReactNode;
}

// A native <details> whose height animates both ways. Browsers can't yet do
// this consistently in CSS, and without JavaScript it still opens and closes.
export default function Role({
  className,
  panelClassName,
  defaultOpen,
  summary,
  children,
}: RoleProps) {
  const details = useRef<HTMLDetailsElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const animation = useRef<Animation | null>(null);

  const handleClick = (event: React.MouseEvent) => {
    const role = details.current;
    const content = panel.current;
    if (
      !role ||
      !content ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    event.preventDefault();

    // Start from the current height, so clicking mid-animation reverses smoothly
    const opening = !role.open || role.dataset.state === "closing";
    const from = role.open ? content.offsetHeight : 0;
    animation.current?.cancel();
    role.open = true;
    role.dataset.state = opening ? "opening" : "closing";
    const to = opening ? content.offsetHeight : 0;

    const resize = content.animate(
      { height: [`${from}px`, `${to}px`] },
      {
        duration: opening ? 450 : 320,
        easing: "cubic-bezier(0.3, 0, 0.15, 1)",
        fill: "forwards",
      }
    );
    animation.current = resize;
    resize.onfinish = () => {
      if (!opening) {
        role.open = false;
        delete role.dataset.state;
      }
      resize.cancel();
    };
  };

  return (
    <details ref={details} className={className} open={defaultOpen}>
      <summary onClick={handleClick}>{summary}</summary>
      <div ref={panel} className={panelClassName}>
        {children}
      </div>
    </details>
  );
}
