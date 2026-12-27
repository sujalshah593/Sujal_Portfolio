import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectCaseStudyView } from "@/components/ProjectCaseStudyView";
import { getAllCaseStudySlugs, getProjectCaseStudy } from "@/data/projectCaseStudies";

export function generateStaticParams() {
  return getAllCaseStudySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getProjectCaseStudy(slug);
  if (!study) {
    return { title: "Project Not Found | Sujal Shah" };
  }

  return {
    title: `${study.title} — Case Study | Sujal Shah`,
    description: study.tagline,
  };
}

async function ProjectCaseStudyContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getProjectCaseStudy(slug);

  if (!study) {
    notFound();
  }

  return <ProjectCaseStudyView study={study} />;
}

export default function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#fafafa] dark:bg-black" />}>
      <ProjectCaseStudyContent params={params} />
    </Suspense>
  );
}
