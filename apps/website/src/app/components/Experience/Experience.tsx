import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { PortableText } from "next-sanity";
import imageUrlBuilder from "@sanity/image-url";
import { client } from "@/lib/sanity/client";
import { ExperienceItemType } from "@/lib/sanity/types";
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

const Experience = ({ experience }: ExperienceProps) => (
  <ol className={styles.companies}>
    {groupByCompany(experience ?? []).map((roles) => {
      const { _key, company, logo } = roles[0];
      return (
        <li key={_key} className={styles.company}>
          <h3 className={styles.companyName}>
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
              <li key={role._key}>
                <details className={styles.role} open={!role.to}>
                  <summary>
                    <span className={styles.title}>{role.jobTitle}</span>
                    <span className={styles.dates}>
                      {formatDate(role.from)} –{" "}
                      {role.to ? formatDate(role.to) : "Present"}
                    </span>
                    <ChevronDown
                      size={18}
                      className={styles.chevron}
                      aria-hidden
                    />
                  </summary>
                  <div className={styles.description}>
                    <PortableText value={role.description} />
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </li>
      );
    })}
  </ol>
);

export default Experience;
