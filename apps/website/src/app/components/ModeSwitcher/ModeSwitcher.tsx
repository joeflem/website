"use client";
import { useContext } from "react";
import { Sun, Moon } from "lucide-react";
import styles from "./ModeSwitcher.module.css";
import { BaseContext } from "@/context/BaseContext";

interface UnstyledModeSwitcherProps {
  className?: string;
}

const ModeSwitcher = ({ className }: UnstyledModeSwitcherProps) => {
  const { toggleTheme } = useContext(BaseContext);
  return (
    <div className={className ? className : styles.modeSwitcher}>
      <button
        className={styles.button}
        onClick={() => toggleTheme()}
        aria-label="Switch between light and dark mode"
      >
        <Sun size={22} className={styles.sun} />
        <Moon size={22} className={styles.moon} />
      </button>
    </div>
  );
};

export default ModeSwitcher;
