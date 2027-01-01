"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const links = [
  { id: "skills", label: "Skills" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "certs", label: "Certificates" },
  { id: "contact", label: "Contact" },
];

export default function Navbar({ resumeHref }: { resumeHref?: string }) {
  const isHome = usePathname() === "/";
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState("");
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    // The current section is the last one whose top has passed 40% of the screen.
    const onScroll = () => {
      setSolid(window.scrollY > 24);
      const line = window.innerHeight * 0.4;
      const passed = links.filter((l) => {
        const el = document.getElementById(l.id);
        return el && el.getBoundingClientRect().top <= line;
      });
      const tops = passed.map((l) => ({ id: l.id, top: document.getElementById(l.id)!.getBoundingClientRect().top }));
      setActive(tops.sort((a, b) => b.top - a.top)[0]?.id ?? "");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onPointer = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const items = links.map((l) => {
    const current = isHome && active === l.id;
    return (
      <Link
        key={l.id}
        href={`/#${l.id}`}
        onClick={() => setOpen(false)}
        aria-current={current ? "location" : undefined}
        className={`py-3 text-xl font-semibold transition-colors hover:text-ink lg:py-2 lg:text-base ${current ? "text-ink" : "text-soft"}`}
      >
        {l.label}
      </Link>
    );
  });
  if (resumeHref) {
    items.push(
      <a key="resume" href={resumeHref} className="py-3 text-xl font-semibold text-blue hover:text-ink lg:py-2 lg:text-base">Resume (PDF)</a>,
    );
  }

  return (
    <header
      ref={header}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${open ? "bg-night" : solid ? "bg-night/80 backdrop-blur-lg" : ""}`}
    >
      <div className="wrap flex h-16 items-center justify-between">
        <Link href="/#home" aria-label="Arpan Verma, home" className="py-2 text-xl font-bold tracking-[-0.02em]">ΛRPΛN</Link>
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">{items}</nav>
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen(!open)}
          className="-mr-3 grid size-12 place-items-center lg:hidden"
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      <nav id="mobile-nav" aria-label="Main" hidden={!open} className="max-h-[calc(100dvh-4rem)] overflow-auto border-b border-edge lg:hidden">
        <div className="wrap flex flex-col pb-5">{items}</div>
      </nav>
    </header>
  );
}
