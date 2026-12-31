"use client";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import type { UIMessage } from "ai";
import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";
import styles from "./agent.module.scss";
import ChatInput from "./ChatInput";
import Message from "./Message";
import Thinking from "./Thinking";

const STORAGE_KEY = "ai-agent.messages.v1";

const STARTERS = [
  "What does Joe do at Thrive?",
  "How did Joe move into management?",
  "What tech does Joe know best?",
  "I'd like to send Joe a message",
];

const hasVisibleContent = (message: UIMessage) =>
  message.parts.some(
    (part) =>
      (part.type === "text" && part.text.trim() !== "") ||
      part.type === "tool-sendEnquiry"
  );

export default function Agent() {
  const [hasLoadedMessages, setHasLoadedMessages] = useState(false);
  const {
    messages,
    sendMessage,
    setMessages,
    status,
    error,
    clearError,
  } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/agent",
    }),
  });

  useEffect(() => {
    try {
      const storedMessages = window.localStorage.getItem(STORAGE_KEY);
      if (!storedMessages) {
        return;
      }

      const parsed = JSON.parse(storedMessages) as UIMessage[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        setMessages(parsed);
      }
    } catch (error) {
      console.warn("Failed to load stored chat messages.", error);
    } finally {
      setHasLoadedMessages(true);
    }
  }, [setMessages]);

  useEffect(() => {
    if (!hasLoadedMessages) return;

    if (messages.length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch (error) {
      console.warn("Failed to persist chat messages.", error);
    }
  }, [hasLoadedMessages, messages]);

  const isBusy = status === "submitted" || status === "streaming";
  const lastMessage = messages[messages.length - 1];
  // The reply can start streaming before it has any text to show
  const isThinking =
    isBusy &&
    !(lastMessage?.role === "assistant" && hasVisibleContent(lastMessage));
  const visibleMessages =
    isThinking && lastMessage?.role === "assistant"
      ? messages.slice(0, -1)
      : messages;

  const send = (text: string) => {
    sendMessage({ parts: [{ type: "text", text }] });
    track("AI Chat Message", { content: text });
  };

  const startAgain = () => {
    clearError();
    setMessages([]);
  };

  return (
    <div className={styles.chatContainer}>
      <div className={styles.messages}>
        {hasLoadedMessages && messages.length === 0 && (
          <ul className={styles.starters}>
            {STARTERS.map((question) => (
              <li key={question}>
                <button onClick={() => send(question)}>{question}</button>
              </li>
            ))}
          </ul>
        )}
        {visibleMessages.map((message, index) => (
          <Message key={index} role={message.role}>
            {message.parts.map((part) => {
              switch (part.type) {
                // render text parts as simple text:
                case "text":
                  return <p key={`${message.id}-text`}>{part.text}</p>;

                case "tool-sendEnquiry": {
                  const callId = part.toolCallId;

                  switch (part.state) {
                    case "input-streaming":
                      return <p key={callId}>Preparing message...</p>;
                    case "input-available":
                      return <p key={callId}>Sending message...</p>;
                    case "output-available":
                      return <p key={callId}>{String(part.output)}</p>;
                    case "output-error":
                      return (
                        <p key={callId}>
                          Error sending message: {part.errorText}
                        </p>
                      );
                  }
                  break;
                }
              }
            })}
          </Message>
        ))}
        {isThinking && <Thinking />}
        {error && (
          <p className={styles.error} role="alert">
            Sorry, I can&apos;t reply right now. Please try again later, or find
            me on LinkedIn below.
          </p>
        )}
        {messages.length > 0 && !isBusy && (
          <button className={styles.startAgain} onClick={startAgain}>
            Start again
          </button>
        )}
      </div>

      <ChatInput onSend={send} disabled={isBusy} />
    </div>
  );
}
