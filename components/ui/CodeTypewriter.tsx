"use client";

import { useInView, useReducedMotion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { codeToTokens, type ThemedToken } from "shiki";

/** Typing speed. Raise it to type faster. */
const CHARS_PER_SECOND = 45;
/** A short breath at the end of each line, in seconds. */
const LINE_PAUSE = 0.12;

type Props = { code: string; fileName: string; className?: string };

/** One line of code; only the line being typed re-renders. */
const Line = memo(function Line({ tokens, shown, active }: { tokens: ThemedToken[]; shown: number; active: boolean }) {
  const starts = tokens.map((_, i) => tokens.slice(0, i).reduce((n, t) => n + t.content.length, 0));
  return (
    <span className={`block min-h-[1.7em] px-4 transition-colors duration-150 sm:px-6 ${active ? "bg-white/7" : ""}`}>
      {tokens.map((token, i) => {
        const cut = Math.max(0, Math.min(token.content.length, shown - starts[i]));
        const caret = active && shown > starts[i] && shown <= starts[i] + token.content.length;
        return (
          <span key={i} style={{ color: token.color }}>
            {token.content.slice(0, cut)}
            {caret && <span aria-hidden className="-mr-0.5 inline-block h-[1.15em] w-0.5 translate-y-[0.2em] bg-ink" />}
            <span className="opacity-0">{token.content.slice(cut)}</span>
          </span>
        );
      })}
    </span>
  );
});

export default function CodeTypewriter({ code, fileName, className = "" }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const reduce = useReducedMotion();
  // Wait until most of the panel can be seen, so nobody misses the start.
  const inView = useInView(panel, { amount: 0.7, once: true });
  const [lines, setLines] = useState<ThemedToken[][] | null>(null);
  const [at, setAt] = useState({ line: 0, char: 0 });
  const [skipped, setSkipped] = useState(false);
  const [run, setRun] = useState(0);
  const [copied, setCopied] = useState(false);

  const lengths = useMemo(() => code.split("\n").map((l) => l.length), [code]);
  const done = skipped || !!reduce || at.line >= lengths.length;

  useEffect(() => {
    let cancelled = false;
    const plain = () => code.split("\n").map((l) => [{ content: l, offset: 0 }]);
    codeToTokens(code, { lang: "java", theme: "dark-plus" })
      .then((r) => !cancelled && setLines(r.tokens))
      .catch(() => !cancelled && setLines(plain()));
    return () => {
      cancelled = true;
    };
  }, [code]);

  // Type at a steady pace, whatever the screen's refresh rate.
  const typing = inView && !!lines && !skipped && !reduce;
  useEffect(() => {
    if (!typing) return;
    let raf = 0;
    let last = 0;
    let line = 0;
    let char = 0;
    let wait = 0.35;
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      wait -= dt;
      if (wait <= 0) {
        char += dt * CHARS_PER_SECOND;
        if (char >= lengths[line]) {
          line++;
          // Indentation is not worth watching.
          char = code.split("\n")[line]?.match(/^\s*/)?.[0].length ?? 0;
          wait = LINE_PAUSE;
        }
        setAt({ line, char: Math.floor(char) });
      }

      // Glide so that the line being typed stays in the middle of the panel.
      const box = scroller.current;
      const row = box?.querySelector("code")?.children[line] as HTMLElement | undefined;
      if (box && row && following.current) {
        const goal = row.offsetTop + row.offsetHeight / 2 - box.clientHeight / 2;
        const from = Number(box.dataset.y ?? 0);
        const y = from + (Math.max(0, goal) - from) * (1 - Math.exp(-dt * 5));
        box.dataset.y = String(y);
        box.scrollTop = y;
      }
      if (line < lengths.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [typing, run, code, lengths]);

  function replay() {
    following.current = true;
    if (scroller.current) {
      scroller.current.scrollTop = 0;
      scroller.current.dataset.y = "0";
    }
    setAt({ line: 0, char: 0 });
    setSkipped(false);
    setRun((r) => r + 1);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the code can still be selected by hand.
      setSkipped(true);
    }
  }

  const stopFollowing = () => {
    following.current = false;
  };
  const button = "inline-flex min-h-11 items-center gap-2 px-3 font-semibold text-ink transition-colors hover:text-blue";

  return (
    <div ref={panel} className={`flex flex-col overflow-hidden rounded-2xl bg-deep shadow-[0_30px_90px_-30px_#000] ${className}`}>
      <div className="flex shrink-0 items-center gap-1 border-b border-edge py-1 pl-4 pr-1 sm:pl-6 sm:pr-3">
        <span className="mr-auto truncate font-mono text-sm text-soft">{fileName}</span>
        {!reduce && (
          <button type="button" onClick={done ? replay : () => setSkipped(true)} className={button}>
            {done ? "Replay" : "Show all"}
          </button>
        )}
        <button type="button" onClick={copy} className={button}>
          {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label={`${fileName} source code`}
        onWheel={stopFollowing}
        onTouchMove={stopFollowing}
        onKeyDown={stopFollowing}
        className="relative min-h-0 flex-1 overflow-auto py-5"
      >
        <pre className="w-max min-w-full">
          <code className="block font-mono text-[0.8125rem] leading-[1.7] 2xl:text-[0.9375rem]">
            {lines?.map((tokens, i) => (
              <Line
                key={i}
                tokens={tokens}
                shown={done || i < at.line ? Infinity : i === at.line ? at.char : 0}
                active={!done && typing && i === at.line}
              />
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
