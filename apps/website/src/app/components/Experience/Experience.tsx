import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { PortableText } from "next-sanity";
import imageUrlBuilder from "@sanity/image-url";
import { client } from "@/lib/sanity/client";
import { ExperienceItemType } from "@/lib/sanity/types";
import Role from "./Role";
import Timeline from "./Timeline";
import styles from "./Experience.module.css";

interface ExperienceProps {
  experience: ExperienceItemType[];
}

const imageBuilder = imageUrlBuilder(client);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

// Groups back-to-back roles at the same company, keeping newest-first order
const groupByCompany = (items: ExperienceItemType[]) =>
  items.reduce<ExperienceItemType[][]>((groups, item) => {
    const current = groups[groups.length - 1];
    if (current?.[0].company === item.company) current.push(item);
    else groups.push([item]);
    return groups;
  }, []);

// The newest roles pick up the hero wave's colours, then the timeline turns
// neutral and fades towards the background with age
const pointColour = (index: number, total: number) => {
  if (index === 0) return "var(--wave-4)";
  const age = Math.min(index / Math.max(total - 1, 1), 1);
  const strength = Math.round(50 - 38 * age);
  const neutral = `color-mix(in srgb, var(--text-color) ${strength}%, var(--body-bg))`;
  return index === 1
    ? `color-mix(in oklab, var(--wave-3) 45%, ${neutral})`
    : neutral;
};

const Experience = ({ experience }: ExperienceProps) => (
  <Timeline className={styles.companies}>
    {groupByCompany(experience ?? []).map((roles) => {
      const { _key, company, logo } = roles[0];
      return (
        <li key={_key} className={styles.company}>
          <h3 className={styles.companyName} data-step="">
            {logo && (
              <Image
                src={imageBuilder.image(logo).width(96).url()}
                alt=""
                width={32}
                height={32}
              />
            )}
            {company}
          </h3>
          <ol className={styles.roles}>
            {roles.map((role) => (
              <li
                key={role._key}
                className={styles.step}
                data-step=""
                style={
                  {
                    "--from": pointColour(
                      experience.indexOf(role),
                      experience.length
                    ),
                    "--to": pointColour(
                      experience.indexOf(role) + 1,
                      experience.length
                    ),
                  } as React.CSSProperties
                }
              >
                <Role
                  className={styles.role}
                  panelClassName={styles.panel}
                  defaultOpen={!role.to}
                  summary={
                    <>
                      <span className={styles.title}>{role.jobTitle}</span>
                      <span className={styles.dates}>
                        {formatDate(role.from)} –{" "}
                        {role.to ? formatDate(role.to) : "Present"}
                      </span>
                      <ChevronDown
                        size={16}
                        className={styles.chevron}
                        aria-hidden
                      />
                    </>
                  }
                >
                  <div className={styles.description}>
                    <PortableText value={role.description} />
                  </div>
                </Role>
              </li>
            ))}
          </ol>
        </li>
      );
    })}
  </Timeline>
);

export default Experience;
