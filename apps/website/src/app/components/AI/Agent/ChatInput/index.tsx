"use client";
import { Send } from "lucide-react";
import styles from "./ChatInput.module.scss";
import { useState } from "react";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState("");

  const submit = () => {
    if (disabled || input.trim() === "") return;
    onSend(input);
    setInput("");
  };

  return (
    <div className={styles.chatFooter}>
      <input
        className={styles.chatInput}
        value={input}
        onChange={(event) => {
          setInput(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") submit();
        }}
        placeholder="Ask me... anything"
        aria-label="Your message"
      />
      <button
        className={styles.sendButton}
        onClick={submit}
        disabled={disabled}
        aria-label="Send message"
      >
        <Send size={20} />
      </button>
    </div>
  );
}
