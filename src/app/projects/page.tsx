import type { Metadata } from "next";
import { AllProjectsView } from "@/components/AllProjectsView";

export const metadata: Metadata = {
  title: "Projects | Sujal Shah",
  description:
    "Projects by Sujal Shah — a collection of full-stack applications, AI-powered solutions, client work, and experiments.",
};

export default function ProjectsPage() {
  return <AllProjectsView />;
}
