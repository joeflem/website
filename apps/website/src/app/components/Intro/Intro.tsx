import { PortableText, PortableTextBlock, toPlainText } from "next-sanity";
import { ExperienceItemType } from "@/lib/sanity/types";
import CareerWave from "../CareerWave/CareerWave";
import styles from "./Intro.module.css";

interface IntroProps {
  title: React.ReactNode;
  description: PortableTextBlock[];
  experience: ExperienceItemType[];
}

// First job, first leadership role and current role. Expects newest first.
const getMilestones = (experience: ExperienceItemType[]) => {
  const oldestFirst = [...experience].reverse();
  const milestones = [
    oldestFirst[0],
    oldestFirst.find((role) => /\blead\b/i.test(role.jobTitle)),
    experience.find((role) => !role.to),
  ].filter((role): role is ExperienceItemType => Boolean(role));
  return milestones.filter((role, i) => milestones.indexOf(role) === i);
};

export const Intro = ({ title, description, experience }: IntroProps) => {
  const [lead, ...body] = description;
  // The first sentence joins the headline and the rest reads as body copy
  const [opening, ...rest] = toPlainText(lead).split(/(?<=\.)\s+/);

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.statement}>
          <h1>{title}</h1> <p>{opening}</p>
        </div>
        <CareerWave />
        <ol className={styles.milestones}>
          {getMilestones(experience).map((role) => (
            <li key={role._key}>
              <span className={styles.year} data-follows-wave>
                {role.from.slice(0, 4)}
              </span>
              <span className={styles.role}>{role.jobTitle}</span>
              <span>{role.company}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className={styles.about}>
        {rest.length > 0 && <p>{rest.join(" ")}</p>}
        <PortableText value={body} />
      </section>
    </>
  );
};
