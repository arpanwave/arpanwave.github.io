"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionStyle } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef, type ReactNode } from "react";

import HangmanGame from "@/components/ui/HangmanGame";
import PageScan from "@/components/ui/PageScan";

/** Panels pin and sink back as the next one slides over them (large screens). */
function Panel({ children, className, last = false }: { children: ReactNode; className: string; last?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const opacity = useTransform(scrollYProgress, [0.2, 1], [1, 0.25]);
  const pinned = !last && !reduce;

  return (
    <div ref={ref} className="tall:sticky tall:top-20 mb-6 lg:mb-10">
      <motion.article
        style={pinned ? ({ "--sink": scale, "--dim": opacity } as MotionStyle) : undefined}
        className={`relative isolate origin-top tall:scale-[var(--sink,1)] tall:opacity-[var(--dim,1)] overflow-hidden rounded-3xl tall:h-[calc(100svh-7.5rem)] tall:min-h-[34rem] ${className}`}
      >
        {children}
      </motion.article>
    </div>
  );
}

function Copy({ title, children, tech, action }: { title: string; children: ReactNode; tech: string; action: ReactNode }) {
  return (
    <div className="max-w-lg">
      <h3 className="title">{title}</h3>
      <p className="mt-4 text-lg leading-relaxed lg:text-xl">{children}</p>
      <p className="mt-4 leading-relaxed text-soft">{tech}</p>
      <p className="mt-7">{action}</p>
    </div>
  );
}

export default function Projects() {
  const shop = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: shop, offset: ["start end", "start start"] });
  const zoom = useTransform(scrollYProgress, [0, 1], [1.35, 1.02]);

  return (
    <section id="projects" className="wrap max-w-[96rem]! pb-16 pt-8">
      <h2 className="title mb-10 px-1 lg:mb-14">Projects</h2>

      <div ref={shop}>
        <Panel className="flex min-h-[38rem] items-end bg-[#020a14]">
          <div className="absolute inset-x-0 top-0 -z-10 h-72 overflow-hidden [mask-image:linear-gradient(to_top,transparent,#000_35%)] sm:h-[70%] lg:inset-y-0 lg:left-[30%] lg:h-full lg:[mask-image:linear-gradient(to_right,transparent,#000_38%)]">
            <motion.div style={reduce ? undefined : { scale: zoom }} className="relative h-full">
              <Image src="/images/projects/shopsmart.webp" alt="" fill sizes="100vw" className="object-cover" />
            </motion.div>
          </div>
          <div className="p-6 sm:p-10 lg:p-14">
            <Copy
              title="ShopSmart"
              tech="React, Vite, Java, Spring Boot, PostgreSQL, JWT, Google OAuth, Docker"
              action={<a href="https://av-shopsmart.vercel.app/" target="_blank" rel="noopener noreferrer" className="btn btn-solid">Open the live store</a>}
            >
              A complete online store. People sign in with a password or Google, roles decide who can do what, and a Spring
              Boot API runs the shop behind it.
            </Copy>
          </div>
        </Panel>

        <Panel className="grid items-center gap-12 bg-[radial-gradient(80%_90%_at_85%_40%,#4a2110,#140b0c_75%)] p-6 py-10 sm:p-10 lg:grid-cols-2 lg:p-14">
          <Copy
            title="Link Parser API"
            tech="Java, Spring Boot, Jsoup"
            action={<Link href="/projects/lens/" className="btn btn-solid">See how it works</Link>}
          >
            Give it a web address and it reads the page for you, then reports what search engines look for: the title,
            headings, missing image descriptions and more.
          </Copy>
          <div className="flex lg:justify-center"><PageScan /></div>
        </Panel>

        <Panel last className="grid items-center gap-12 bg-[radial-gradient(80%_90%_at_85%_40%,#2b1e5c,#0d0b20_75%)] p-6 py-10 sm:p-10 lg:grid-cols-2 lg:p-14">
          <Copy
            title="Java Hangman"
            tech="Java, file I/O"
            action={<Link href="/projects/hangman-game/" className="btn btn-solid">Read the Java code</Link>}
          >
            The classic word game, written for the terminal. It picks a random word from a file and gives you six wrong
            guesses. Here is a version you can play in the browser.
          </Copy>
          <div className="flex lg:justify-center"><HangmanGame /></div>
        </Panel>
      </div>
    </section>
  );
}
