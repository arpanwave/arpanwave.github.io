"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

const TEXT =
  "I've been building for more than three years. I like things that are simple to understand and reliable in practice, with clean code that is easy for others to work with and maintain. I also write Python, C and C++.";
const words = TEXT.split(" ");

function Word({ progress, index, still, children }: { progress: MotionValue<number>; index: number; still: boolean; children: string }) {
  const start = index / words.length;
  const opacity = useTransform(progress, [start, start + 0.12], [0.22, 1]);
  return <motion.span style={{ opacity: still ? 1 : opacity }}>{children} </motion.span>;
}

/** The paragraph lights up word by word as it is scrolled through. */
export default function About() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });

  return (
    <section id="about" aria-labelledby="about-title" className="wrap py-28 lg:py-44">
      <h2 id="about-title" className="sr-only">About</h2>
      <p ref={ref} className="mx-auto max-w-[30ch] text-[clamp(1.75rem,4vw,3.25rem)] font-[520] leading-[1.25] tracking-[-0.02em]">
        {words.map((w, i) => <Word key={i} progress={scrollYProgress} index={i} still={!!reduce}>{w}</Word>)}
      </p>
    </section>
  );
}
