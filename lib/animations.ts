/* animations.ts — Intersection Observer scroll reveal hook for Next.js.
   Threshold 0: reveal as soon as any part of the element enters the viewport
   (tall sections would otherwise never reach a fractional threshold).
   A failsafe timer reveals anyway, so content can never stay hidden. */
import { useEffect, useRef, useState } from "react";

const FAILSAFE_MS = 2500;

export function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window === "undefined" || !window.IntersectionObserver) {
      setRevealed(true);
      return;
    }
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setRevealed(true);
      return;
    }
    const failsafe = setTimeout(() => setRevealed(true), FAILSAFE_MS);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          clearTimeout(failsafe);
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => {
      clearTimeout(failsafe);
      io.disconnect();
    };
  }, []);

  return { ref, revealed };
}
