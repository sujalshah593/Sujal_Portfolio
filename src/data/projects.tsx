"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { ProjectItem } from "@/components/ProjectCard";

export interface PortfolioProject extends ProjectItem {
  id: string;
  featured?: boolean;
}

export function ViewportVideo({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    let isVisible = false;

    const syncPlayback = () => {
      if (isVisible && !document.hidden) {
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        syncPlayback();
      },
      { threshold: 0.15 }
    );

    observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      video.pause();
    };
  }, []);

  return (
    <div className="relative h-36 w-full overflow-hidden bg-[#09090b]">
      <video
        ref={videoRef}
        src={src}
        muted
        loop
        playsInline
        controls={false}
        preload="none"
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export const QUANTUM_LAB_PROJECT: PortfolioProject = {
  id: "quantum-lab",
  featured: true,
  title: "Quantum Lab",
  subtitle: "Interactive Virtual Laboratory",
  description:
    "An interactive virtual laboratory where students can perform experiments, explore scientific concepts, and practice with simulated instruments directly in their browser.",
  href: "https://quantum-lab-ui.onrender.com/",
  githubUrl: "https://github.com/sujalshah593/Quantum-Virtual-Lab",
  status: "Live",
  techIcons: [
    { src: "/cib--next-js.svg", darkSrc: "/nextjs_icon_dark.svg", alt: "Next.js" },
    { src: "/react_light.svg", alt: "React" },
    { src: "/tailwindcss.svg", alt: "Tailwind CSS" },
  ],
  extraCount: 1,
  preview: (
    <div className="relative h-36 w-full overflow-hidden bg-[#09090b]">
      <Image
        src="/images/quantum-lab.webp"
        alt="Quantum Lab virtual laboratory interface"
        fill
        sizes="(max-width: 768px) 100vw, 350px"
        className="object-cover object-top"
      />
    </div>
  ),
};

export const VIRTUAL_STEERING_PROJECT: PortfolioProject = {
  id: "virtual-steering",
  featured: true,
  title: "Virtual Steering",
  subtitle: "Computer Vision Gaming Controller",
  description:
    "A computer vision-powered gaming controller that turns hand gestures into real-time steering, acceleration, and braking using Python, OpenCV, and MediaPipe. Play racing games without a physical steering wheel.",
  href: "#projects",
  githubUrl: "https://github.com/sujalshah593/GamingSteering",
  status: "Live",
  techIcons: [{ src: "/python.svg", alt: "Python" }],
  preview: <ViewportVideo src="/GamingSteering1-preview.mp4" />,
};

export const SHREEJI_PROJECT: PortfolioProject = {
  id: "shreeji",
  featured: true,
  title: "Shreeji",
  subtitle: "Full-Stack E-Commerce Clothing Store",
  description:
    "A full-stack e-commerce clothing website built for a client, featuring product discovery, wishlist, shopping cart, Razorpay payment integration, order management, and a dedicated admin dashboard.",
  href: "#projects",
  githubUrl: "https://github.com/sujalshah593/Ecommerce-Clothing-Website",
  status: "Client Project",
  techIcons: [
    { src: "/react_light.svg", alt: "React" },
    { src: "/nodejs.svg", alt: "Node.js" },
    { src: "/expressjs.svg", darkSrc: "/expressjs_dark.svg", alt: "Express.js" },
    { src: "/mongodb-icon-light.svg", darkSrc: "/mongodb-icon-dark.svg", alt: "MongoDB" },
    { src: "/tailwindcss.svg", alt: "Tailwind CSS" },
  ],
  extraCount: 1,
  preview: (
    <div className="relative h-36 w-full overflow-hidden bg-white">
      <Image
        src="/images/shreeji.webp"
        alt="Shreeji e-commerce clothing website interface"
        fill
        sizes="(max-width: 768px) 100vw, 350px"
        className="object-cover object-top"
      />
    </div>
  ),
};

export const STUDYMATE_AI_PROJECT: PortfolioProject = {
  id: "studymate-ai",
  featured: true,
  title: "StudyMate AI",
  subtitle: "Local AI Study Assistant & RAG Workspace",
  description:
    "A local AI-powered study assistant that helps students chat with PDFs, summarize study materials, and get context-aware answers with page-level citations. Built using Retrieval-Augmented Generation (RAG), local LLMs, and Google Classroom integration.",
  href: "#projects",
  status: "AI / Machine Learning",
  techIcons: [
    { src: "/cib--next-js.svg", darkSrc: "/nextjs_icon_dark.svg", alt: "Next.js" },
    { src: "/typescript.svg", alt: "TypeScript" },
    { src: "/python.svg", alt: "Python" },
    { src: "/fastapi.svg", alt: "FastAPI" },
    { src: "/ollama_light.svg", darkSrc: "/ollama_dark.svg", alt: "Ollama" },
  ],
  extraCount: 5,
  preview: (
    <div className="relative h-36 w-full overflow-hidden bg-[#09090b]">
      <Image
        src="/images/studymate-ai.webp"
        alt="StudyMate AI local RAG study assistant interface"
        fill
        sizes="(max-width: 768px) 100vw, 350px"
        className="object-cover object-top"
      />
    </div>
  ),
};

export const PROJECTS: PortfolioProject[] = [
  QUANTUM_LAB_PROJECT,
  VIRTUAL_STEERING_PROJECT,
  SHREEJI_PROJECT,
  STUDYMATE_AI_PROJECT,
  {
    id: "virtual-bouquet",
    title: "Virtual Bouquet",
    subtitle: "Create, Personalize & Share Digital Bouquets",
    description:
      "An interactive online bouquet maker where users can design personalized flower arrangements, attach heartfelt greeting cards, and share their creations with loved ones through a unique link.",
    href: "https://virtualbouquet.vercel.app/",
    githubUrl: "https://github.com/sujalshah593/Virtual-Bouquet",
    status: "Live",
    techIcons: [
      { src: "/cib--next-js.svg", darkSrc: "/nextjs_icon_dark.svg", alt: "Next.js" },
      { src: "/typescript.svg", alt: "TypeScript" },
      { src: "/tailwindcss.svg", alt: "Tailwind CSS" },
    ],
    preview: (
      <div className="relative h-36 w-full overflow-hidden bg-[#09090b]">
        <Image
          src="/images/virtual-bouquet.webp"
          alt="Virtual Bouquet digital flower arrangement builder interface"
          fill
          sizes="(max-width: 768px) 100vw, 350px"
          className="object-cover object-top"
        />
      </div>
    ),
  },
  
];

export const FEATURED_PROJECTS = PROJECTS.slice(0, 4);

export function getProjectGithubUrl(id: string): string | undefined {
  return PROJECTS.find((project) => project.id === id)?.githubUrl;
}
