import { PortableText } from "next-sanity";
import { client } from "@/lib/sanity/client";
import { ExperienceType, HomepageType } from "@/lib/sanity/types";
import Experience from "./components/Experience/Experience";
import { Intro } from "./components/Intro/Intro";
import PageSection from "./components/layout/pageSection";
import Chat from "./components/AI/Agent";
import { Suspense } from "react";
import Loader from "./components/Loader/Loader";
import { EXPERIENCE_QUERY, POSTS_QUERY } from "@/lib/sanity/queries";

async function IntroContent() {
  const [pageData, experience] = await Promise.all([
    client.fetch<HomepageType>(POSTS_QUERY),
    client.fetch<ExperienceType>(EXPERIENCE_QUERY),
  ]);
  return (
    <Intro
      title={pageData.title}
      description={pageData.description}
      experience={experience?.items ?? []}
    />
  );
}

async function ExperienceIntro(): Promise<React.ReactElement> {
  const pageData = await client.fetch<HomepageType>(POSTS_QUERY);
  return <PortableText value={pageData.experienceIntro} />;
}

async function AgentIntro(): Promise<React.ReactElement> {
  const pageData = await client.fetch<HomepageType>(POSTS_QUERY);
  return <PortableText value={pageData.agentIntro} />;
}

async function ExperienceContent() {
  const experience = await client.fetch<ExperienceType>(EXPERIENCE_QUERY);
  return <Experience experience={experience?.items} />;
}

export default async function Page() {
  return (
    <main>
      <Suspense fallback={<div style={{ minHeight: "100vh" }} />}>
        <IntroContent />
      </Suspense>
      <PageSection intro={<ExperienceIntro />}>
        <Suspense fallback={<Loader />}>
          <ExperienceContent />
        </Suspense>
      </PageSection>
      <PageSection intro={<AgentIntro />}>
        <Suspense fallback={<Loader />}>
          <Chat />
        </Suspense>
      </PageSection>
    </main>
  );
}
