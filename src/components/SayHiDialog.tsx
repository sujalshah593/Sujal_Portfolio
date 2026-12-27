"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, Send } from "lucide-react";

const CONTACT_EMAIL = "sujalshah593@gmail.com";

interface SayHiDialogProps {
  open: boolean;
  onClose: () => void;
  isLight: boolean;
}

export function SayHiDialog({ open, onClose, isLight }: SayHiDialogProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setError("Please enter your name.");
      nameInputRef.current?.focus();
      return;
    }

    if (!trimmedMessage) {
      setError("Please write a short message.");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail || undefined,
          message: trimmedMessage,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "Could not send message. Please try again.");
        return;
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
      window.setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 1500);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClassName = isLight
    ? "w-full rounded-[10px] border border-black/12 bg-black/[0.03] px-3.5 py-2.5 text-[14px] text-[#171717] placeholder:text-black/40 outline-none transition-colors focus:border-black/55 focus:bg-black/[0.04]"
    : "w-full rounded-[10px] border border-white/[0.12] bg-white/[0.03] px-3.5 py-2.5 text-[14px] text-white placeholder:text-white/40 outline-none transition-colors focus:border-white/75 focus:bg-white/[0.05]";

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="say-hi-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-[38] bg-black/25 backdrop-blur-[1px]"
            aria-hidden="true"
          />

          <motion.div
            key="say-hi-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="say-hi-title"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 30, mass: 0.8 }}
            className={`fixed bottom-[4px] left-1/2 z-[39] w-[min(450px,calc(100vw-24px))] -translate-x-1/2 origin-bottom rounded-[24px] px-5 pt-5 pb-[80px] backdrop-blur-2xl ${
              isLight
                ? "border border-black/12 bg-white/92 text-[#171717] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_24px_60px_rgba(0,0,0,0.16)]"
                : "border border-white/[0.12] bg-[#0a0a0c]/88 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.16),0_24px_60px_rgba(0,0,0,0.82)]"
            }`}
          >
            <div className="font-sans">
              <h2
                id="say-hi-title"
                className={`text-[22px] font-medium leading-tight tracking-tight ${
                  isLight ? "text-[#171717]" : "text-white"
                }`}
              >
                Say hi
              </h2>
              <p
                className={`mt-1 text-[13px] ${
                  isLight ? "text-black/60" : "text-white/60"
                }`}
              >
                Drop a note – it lands straight in my inbox.
              </p>

              <form onSubmit={handleSubmit} className="mt-4 space-y-2.5" noValidate>
                <input
                  ref={nameInputRef}
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError(null);
                  }}
                  maxLength={100}
                  className={inputClassName}
                />

                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="Your email (optional, so I can reply)"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  maxLength={160}
                  className={inputClassName}
                />

                <textarea
                  name="message"
                  rows={3}
                  placeholder="What's on your mind?"
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (error) setError(null);
                  }}
                  maxLength={2000}
                  className={`${inputClassName} min-h-[86px] resize-none`}
                />

                {error ? (
                  <p className="text-[12px] text-red-400" role="alert">
                    {error}
                  </p>
                ) : null}

                {submitted ? (
                  <div
                    className={`text-[12px] leading-relaxed ${
                      isLight ? "text-emerald-700" : "text-emerald-400"
                    }`}
                    role="status"
                  >
                    <p className="font-medium">Message sent successfully!</p>
                    <p>Thanks for reaching out. I&apos;ll get back to you soon.</p>
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div
                    className={`text-[12px] ${
                      isLight ? "text-black/45" : "text-white/45"
                    }`}
                  >
                    <span>or copy </span>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className={`cursor-pointer transition-colors ${
                        isLight
                          ? "text-black/70 hover:text-black"
                          : "text-white/65 hover:text-white"
                      }`}
                    >
                      {copied ? "Copied!" : CONTACT_EMAIL}
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || submitted}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                      isLight
                        ? "border-black/12 bg-black/[0.08] text-[#171717] hover:bg-black/[0.14]"
                        : "border-white/[0.12] bg-white/[0.11] text-white hover:bg-white/[0.18]"
                    }`}
                  >
                    {submitted ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sent</span>
                      </>
                    ) : submitting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Send message</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            <div
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-[3px] left-1/2 h-[3px] w-11 -translate-x-1/2 rounded-full border ${
                isLight
                  ? "border-black/15 bg-black/5"
                  : "border-white/15 bg-white/5"
              }`}
            />
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
