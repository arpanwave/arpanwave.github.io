"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import type { ParticleScene } from "@/components/three/particleScene";
import { layers } from "@/data/layers";
import { site } from "@/lib/site";

/** Hero and skills share one pinned 3D scene: scrolling re-forms the globe into each skill. */
export default function Intro() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ParticleScene | null>(null);
  const [ready, setReady] = useState(false);
  const [flat, setFlat] = useState(false);
  const [travelling, setTravelling] = useState(false);

  useEffect(() => {
    const el = section.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let cancelled = false;
    let cleanup = () => {};

    import("@/components/three/particleScene")
      .then(({ createParticleScene }) => {
        if (cancelled) return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const s = createParticleScene(cv, layers.map((l) => l.color), still);
        scene.current = s;
        setReady(true);

        const onScroll = () => s.setProgress(-el.getBoundingClientRect().top / cv.clientHeight);
        const onPointer = (e: PointerEvent) =>
          s.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
        const io = new IntersectionObserver(([entry]) => s.setRunning(entry.isIntersecting));
        io.observe(el);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("pointermove", onPointer, { passive: true });
        cleanup = () => {
          io.disconnect();
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("pointermove", onPointer);
          s.dispose();
          scene.current = null;
        };
      })
      .catch(() => {
        // No WebGL: show a still of the scene instead.
        if (!cancelled) setFlat(true);
      });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  function sendRequest() {
    scene.current?.send();
    setTravelling(true);
    window.setTimeout(() => setTravelling(false), 1700);
  }

  return (
    <section ref={section} id="home" aria-label="Introduction and skills" className="relative">
      <div className="sticky top-0 h-svh overflow-hidden" aria-hidden>
        <canvas
          ref={canvas}
          className={`block h-full w-full transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
        />
        {flat && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/images/stack.webp" alt="" className="absolute inset-0 h-3/5 w-full object-cover object-right lg:h-full" />
        )}
        {/* Shade behind the copy */}
        <div className="absolute inset-0 bg-[linear-gradient(to_top,#060814_8%,#060814e0_38%,transparent_58%)] lg:bg-[linear-gradient(to_right,#060814_4%,#060814b8_30%,transparent_52%)]" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-night to-transparent" />
      </div>

      <div className="relative -mt-[100svh]">
        <div className="wrap flex min-h-svh flex-col justify-end pb-12 pt-24 lg:justify-center lg:pb-16">
          <h1 className="arrive text-[clamp(3rem,6.4vw,5.5rem)] font-[560] leading-none tracking-[-0.035em]">Arpan Verma</h1>
          <p className="arrive mt-5 max-w-[27ch] text-[clamp(1.375rem,2.1vw,1.875rem)] leading-snug text-ink [--i:1]">
            Full-stack developer. I build every layer, from the screen you tap to the servers underneath.
          </p>
          <div className="arrive mt-8 flex flex-wrap gap-3 [--i:2]">
            <a href="#projects" className="btn btn-solid">See my projects</a>
            {ready && (
              <button type="button" onClick={sendRequest} disabled={travelling} className="btn btn-line min-w-50">
                {travelling ? "On its way" : "Send a request"}
              </button>
            )}
          </div>
          <p className="arrive mt-8 text-lg text-soft [--i:3]">
            Open to new opportunities.{" "}
            <a href={site.github} target="_blank" rel="noopener noreferrer" className="text-link text-ink">See my GitHub</a>
          </p>
        </div>

        <div id="skills">
          <h2 className="sr-only">Skills</h2>
          {layers.map((layer) => (
            <div key={layer.name} className="wrap flex min-h-svh flex-col justify-end pb-14 lg:justify-center lg:pb-0">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ amount: 0.6 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-md"
              >
                <h3 className="title" style={{ color: layer.color }}>{layer.name}</h3>
                <p className="mt-4 text-xl leading-relaxed">{layer.text}</p>
                <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xl font-semibold">
                  {layer.tools.map((tool) => <li key={tool}>{tool}</li>)}
                </ul>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
