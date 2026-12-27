"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";

// Global singleton coordination so only one tooltip is ever visible at a time.
let activeTooltipId: string | null = null;
const listeners = new Set<() => void>();

function setActiveTooltip(id: string | null) {
  if (activeTooltipId === id) return;
  activeTooltipId = id;
  listeners.forEach((listener) => listener());
}

export interface TooltipProps {
  content: string;
  children: React.ReactNode;
  /** Additional classes for the inline wrapper when rendering a non-interactive trigger. */
  className?: string;
  /** Set true when children is already focusable (e.g. <a> or <button>) to avoid nested focus stops. */
  focusableChild?: boolean;
}

export function Tooltip({
  content,
  children,
  className = "",
  focusableChild = false,
}: TooltipProps) {
  const id = useId();
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Sync local open state with the single active tooltip ID.
  useEffect(() => {
    const sync = () => {
      if (activeTooltipId !== id) {
        setIsOpen(false);
      }
    };
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
      if (activeTooltipId === id) {
        activeTooltipId = null;
      }
    };
  }, [id]);

  const openTooltip = useCallback(() => {
    setActiveTooltip(id);
    setIsOpen(true);
  }, [id]);

  const closeTooltip = useCallback(() => {
    if (activeTooltipId === id) {
      setActiveTooltip(null);
    }
    setIsOpen(false);
  }, [id]);

  // Dismiss on Escape key or outside tap/click when open.
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeTooltip();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
        closeTooltip();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen, closeTooltip]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const tooltip = tooltipRef.current;
    if (!trigger || !tooltip) return;

    const triggerRect = trigger.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const viewportMargin = 8;
    const gap = 8;

    let top = triggerRect.top - tooltipRect.height - gap;
    if (top < viewportMargin) {
      top = triggerRect.bottom + gap;
    }

    let left = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
    const maxLeft = window.innerWidth - tooltipRect.width - viewportMargin;
    left = Math.max(viewportMargin, Math.min(left, maxLeft));

    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();

    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen, updatePosition]);

  return (
    <>
      <span
        ref={triggerRef}
        tabIndex={focusableChild ? undefined : 0}
        data-cursor={focusableChild ? undefined : "pointer"}
        aria-describedby={isOpen ? id : undefined}
        onMouseEnter={openTooltip}
        onMouseLeave={closeTooltip}
        onFocus={openTooltip}
        onBlur={closeTooltip}
        onTouchStart={() => {
          if (isOpen) {
            closeTooltip();
          } else {
            openTooltip();
          }
        }}
        className={`inline transition-colors duration-150 ${
          isOpen
            ? "text-[#2563EB] decoration-[#2563EB] dark:text-[#2563EB] dark:decoration-[#2563EB]"
            : ""
        } ${className}`.trim()}
      >
        {children}
      </span>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                ref={tooltipRef}
                id={id}
                role="tooltip"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                style={{
                  position: "fixed",
                  top: 0,
                  left: 0,
                  zIndex: 9999,
                }}
                className="font-heading pointer-events-none w-max max-w-[calc(100vw-16px)] rounded-[6px] bg-[#F5F2EA] px-[8px] py-[5px] text-[12px] font-normal leading-snug text-[#111111] shadow-sm"
              >
                {content}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
