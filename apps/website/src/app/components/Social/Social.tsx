import Link from "next/link";
import styles from "./Social.module.css";

const Social = () => {
  return (
    <nav className={styles.social} aria-label="Social">
      <Link href="https://github.com/joeflem" target="_blank">
        GitHub
      </Link>
      <Link href="https://www.linkedin.com/in/j-flem/" target="_blank">
        LinkedIn
      </Link>
    </nav>
  );
};

export default Social;
