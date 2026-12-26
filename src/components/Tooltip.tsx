"use client";

import { useEffect, useId } from "react";

const descriptions: Record<string, string> = {
  "sujal shah": "Sujal Shah · Gandhinagar, India",
  sujal: "Sujal Shah · Gandhinagar, India",
  "full-stack developer": "Building frontend and backend applications",
  "ai learner": "Exploring LLMs, RAG & AI engineering",
  "iar, gandhinagar": "Institute of Advanced Research",
  iar: "Institute of Advanced Research",
  "quantum lab": "Interactive virtual laboratory for students",
  "quantum virtual lab": "Interactive virtual laboratory for students",
  "tierce india": "Full Stack Developer Intern · 6 months",
  octyraa: "Visa application and management platform",
  "next.js": "React framework for full-stack development",
  "llm inference optimization": "Making language models faster and more efficient",
  "ai agents": "Building systems that automate tasks",
  "retrieval systems": "Finding relevant information for AI-generated answers",
  leetcode: "96 problems solved",
  "leetcode streak": "Consecutive days of solving coding problems",
  sumeet: "Sumeet Kobarne · Pune, India",
  sppu: "Savitribai Phule Pune University",
  "savitribai phule pune university": "SPPU · Pune, India",
  "shipping products": "Taking an idea from design to launch",
  "chrome extensions": "Tools that add features to Chrome",
  "codechef starters": "Competitive programming contests on CodeChef",
  crackalgo: "Data structures and algorithms practice",
  "pk solar power": "Solar energy company",
  here: "Go to the contact section",
  "unified mentor": "Frontend Developer Intern · July–Oct 2025",
  "studymate ai": "Ask questions about your study materials",
  mern: "MongoDB, Express, React and Node.js",
  "local llms": "Language models running on your own device",
  "rag applications": "Answers grounded in retrieved documents",
};

const selector = ".underline, u, [data-tooltip], [style*='underline']";

function describe(node: HTMLElement) {
  const label = node.textContent?.trim().replace(/\s+/g, " ") || "";
  const key = label.toLowerCase().replace(/[.,!]+$/, "");
  return node.dataset.tooltip || (Object.hasOwn(descriptions, key) && descriptions[key])
    || (/^96 leetcode/.test(key) && descriptions.leetcode)
    || node.getAttribute("aria-label") || (node.closest("a") ? "Open " + label : label);
}

// Mount once in the layout. Set data-tooltip to override any keyword's description.
export function Tooltip() {
  const id = useId();
  useEffect(() => {
    const tip = document.createElement("div");
    tip.id = id;
    tip.setAttribute("role", "tooltip");
    tip.className = "portfolio-keyword-tip fixed z-[2147483647] w-max rounded-[6px] bg-[#F5F2EA] px-2 py-[5px] text-[12px] font-normal leading-4 text-[#111111]";
    tip.style.maxWidth = "calc(100vw - 24px)";
    tip.style.overflowWrap = "anywhere";
    tip.style.fontFamily = "var(--font-yusei-magic), system-ui, sans-serif";
    document.body.append(tip);

    let active: HTMLElement | null = null;
    let timer = 0;
    let touch = false;
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const addedTabs = new Set<HTMLElement>();

    function prepare(root: Element) {
      const candidates = [...root.querySelectorAll<HTMLElement>(selector)];
      if (root instanceof HTMLElement && root.matches(selector)) candidates.push(root);
      for (const el of candidates) {
        if (el.closest("a[href],button,[tabindex],[inert],[aria-hidden=true]")) continue;
        el.tabIndex = 0;
        addedTabs.add(el);
      }
    }

    function place() {
      if (!active) return;
      const rect = active.getBoundingClientRect();
      const x = rect.left + (rect.width - tip.offsetWidth) / 2;
      const above = rect.top - tip.offsetHeight - 8;
      const y = above >= 8 ? above : rect.bottom + 8;
      tip.style.left = Math.max(8, Math.min(x, innerWidth - tip.offsetWidth - 8)) + "px";
      tip.style.top = Math.max(8, Math.min(y, innerHeight - tip.offsetHeight - 8)) + "px";
    }

    function close() {
      clearTimeout(timer);
      if (!active) return;
      const ids = active.getAttribute("aria-describedby")?.split(/\s+/).filter(v => v !== id);
      if (ids?.length) active.setAttribute("aria-describedby", ids.join(" "));
      else active.removeAttribute("aria-describedby");
      active.removeAttribute("data-tip-active");
      tip.removeAttribute("data-open");
      active = null;
    }

    function show(el: HTMLElement) {
      clearTimeout(timer);
      if (active === el) return;
      close();
      active = el;
      tip.textContent = describe(el);
      el.setAttribute("aria-describedby", [el.getAttribute("aria-describedby"), id].filter(Boolean).join(" "));
      el.setAttribute("data-tip-active", "");
      place();
      tip.setAttribute("data-open", "");
    }

    function target(event: Event) {
      const node = event.target;
      if (!(node instanceof Element)) return null;
      return node.closest<HTMLElement>(selector) ||
        node.closest("a,button")?.querySelector<HTMLElement>(selector) || null;
    }

    function leave() {
      clearTimeout(timer);
      timer = window.setTimeout(close, 100);
    }

    prepare(document.body);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) if (node instanceof Element) prepare(node);
      }
      if (active && !active.isConnected) close();
      for (const node of addedTabs) if (!node.isConnected) addedTabs.delete(node);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("pointerover", e => {
      if (e.pointerType === "touch") return;
      if (e.target === tip) return clearTimeout(timer);
      const el = target(e);
      if (el) show(el);
    }, options);
    document.addEventListener("pointerout", e => {
      if (e.pointerType !== "touch" && (e.target === tip || target(e) === active && active)) leave();
    }, options);
    document.addEventListener("pointerdown", e => {
      touch = e.pointerType === "touch";
      const el = target(e);
      if (!el || (touch && active === el)) close();
      else if (touch) show(el);
    }, options);
    document.addEventListener("focusin", e => {
      const el = target(e);
      if (el && !touch) show(el);
      else if (!el) close();
    }, options);
    document.addEventListener("focusout", e => {
      if (active && target(e) === active) close();
    }, options);
    document.addEventListener("keydown", e => {
      touch = false;
      if (e.key === "Escape") close();
    }, options);
    window.addEventListener("resize", place, options);
    window.addEventListener("scroll", place, { ...options, capture: true });
    window.addEventListener("blur", close, options);
    return () => {
      listeners.abort();
      observer.disconnect();
      close();
      tip.remove();
      for (const node of addedTabs) node.removeAttribute("tabindex");
    };
  }, [id]);

  return <style>{`
    [data-tip-active] {
      color: #2563EB !important;
      text-decoration-color: #2563EB !important;
    }
    .portfolio-keyword-tip {
      opacity: 0;
      visibility: hidden;
      transform: translateY(4px);
      transition: opacity 150ms, transform 150ms, visibility 0s 150ms;
    }
    .portfolio-keyword-tip[data-open] {
      visibility: visible;
      opacity: 1;
      transform: translateY(0);
      transition-delay: 0s;
    }
    @media (prefers-reduced-motion: reduce) {
      .portfolio-keyword-tip { transition: none; transform: none; }
    }
  `}</style>;
}
