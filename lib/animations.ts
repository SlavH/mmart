/* animations.ts — Intersection Observer scroll reveal hook for Next.js */
import { useEffect, useRef, useState } from "react";

export function useReveal(options = { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }) {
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
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: options.threshold, rootMargin: options.rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return { ref, revealed };
}

export function useStaggerReveal(
  count: number,
  options = { threshold: 0.12, rootMargin: "0px 0px -60px 0px", delay: 60 }
) {
  const refs = useRef<Array<HTMLDivElement | null>>(Array(count).fill(null));
  const [revealed, setRevealed] = useState<boolean[]>(Array(count).fill(false));

  useEffect(() => {
    if (typeof window === "undefined" || !window.IntersectionObserver) {
      setRevealed(Array(count).fill(true));
      return;
    }
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setRevealed(Array(count).fill(true));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, idx) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              setRevealed((prev) => {
                const next = [...prev];
                next[idx] = true;
                return next;
              });
            }, idx * options.delay);
          }
        });
      },
      { threshold: options.threshold, rootMargin: options.rootMargin }
    );
    refs.current.forEach((el, i) => {
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return { refs, revealed };
}
