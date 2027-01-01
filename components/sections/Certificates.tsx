"use client";

import { motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import Lightbox from "@/components/ui/Lightbox";
import { certificates } from "@/data/certs";

const n = certificates.length;

/** A turntable of certificates: drag, use the arrows, or pick one from the side. */
export default function Certificates() {
  const [active, setActive] = useState(2);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const current = certificates[active];
  const go = (step: number) => setActive((a) => (a + step + n) % n);

  function onPanEnd(_: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) {
    if (Math.abs(info.offset.x) > 50) go(info.offset.x < 0 ? 1 : -1);
  }

  return (
    <section id="certs" className="overflow-hidden py-24 lg:py-36">
      <div className="wrap">
        <h2 className="title">Certificates</h2>
        <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-soft">
          Five Google cybersecurity courses, plus training in Python, machine learning, APIs and geoprocessing.
        </p>
      </div>

      <motion.div
        onPanEnd={onPanEnd}
        className="relative mt-12 w-full [container-type:inline-size] h-[clamp(15rem,48vw,31rem)] touch-pan-y select-none [perspective:1400px]"
      >
        {certificates.map((cert, i) => {
          // Shortest way round the circle
          let o = i - active;
          if (o > n / 2) o -= n;
          if (o < -n / 2) o += n;
          const far = Math.abs(o);
          return (
            <motion.button
              key={cert.id}
              type="button"
              tabIndex={far ? -1 : 0}
              aria-hidden={far > 0}
              aria-label={`Open ${cert.title} at full size`}
              onClick={() => (far ? setActive(i) : setOpenIndex(i))}
              initial={false}
              animate={{
                x: `calc(-50% + ${o === 0 ? 0 : Math.sign(o) * (34 + (far - 1) * 17)}cqw)`,
                rotateY: o === 0 ? 0 : -Math.sign(o) * 48,
                z: -far * 130,
                opacity: far > 3 ? 0 : 1,
              }}
              transition={{ type: "spring", stiffness: 130, damping: 22 }}
              style={{ zIndex: 20 - far, pointerEvents: far > 3 ? "none" : "auto" }}
              className="absolute left-1/2 top-0 h-full max-w-[78vw]"
            >
              <Image
                src={cert.src}
                alt=""
                width={cert.width}
                height={cert.height}
                draggable={false}
                className={`h-full w-auto max-w-none rounded-md object-contain transition-[filter] duration-500 max-sm:h-auto max-sm:max-h-full max-sm:max-w-[78vw] ${
                  far ? "brightness-[0.35]" : "shadow-[0_0_120px_-10px_#62c8ff66]"
                }`}
              />
            </motion.button>
          );
        })}
      </motion.div>

      <div className="wrap mt-10 flex items-center justify-between gap-4 sm:justify-center sm:gap-10">
        <button type="button" onClick={() => go(-1)} aria-label="Previous certificate" className="btn btn-line size-13 shrink-0 px-0!">
          <ChevronLeft aria-hidden />
        </button>
        <p aria-live="polite" className="min-h-20 text-center sm:w-[27rem]">
          <span className="block text-xl font-semibold leading-snug">{current.title}</span>
          <span className="mt-1 block text-soft">{current.issuer}, {current.date}</span>
        </p>
        <button type="button" onClick={() => go(1)} aria-label="Next certificate" className="btn btn-line size-13 shrink-0 px-0!">
          <ChevronRight aria-hidden />
        </button>
      </div>

      <Lightbox
        images={certificates.map((c) => ({ src: c.src, alt: `${c.title}, ${c.issuer}` }))}
        index={openIndex}
        onClose={() => setOpenIndex(null)}
        onIndexChange={(i) => {
          setOpenIndex(i);
          setActive(i);
        }}
      />
    </section>
  );
}
