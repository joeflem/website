import Message from "../Message";
import styles from "./Thinking.module.scss";

export default function Thinking() {
  return (
    <Message role="assistant">
      <div className={styles.thinking} role="status" aria-label="Thinking">
        <span />
        <span />
        <span />
      </div>
    </Message>
  );
}
