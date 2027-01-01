"use client";

import { motion } from "framer-motion";
import { useState } from "react";

const WORDS = ["docker", "spring", "postgres", "react", "kafka", "python", "linux", "github"];
const LETTERS = [..."abcdefghijklmnopqrstuvwxyz"];
const MAX_WRONG = 6;

// Drawn in order, one per wrong guess, like the Java version.
const BODY = [
  "M130 62a14 14 0 1 0 0.1 0",
  "M130 90V138",
  "M130 102L108 122",
  "M130 102L152 122",
  "M130 138L112 168",
  "M130 138L148 168",
];

export default function HangmanGame() {
  const [round, setRound] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const word = WORDS[round % WORDS.length];
  const wrong = guessed.filter((g) => !word.includes(g)).length;
  const won = [...word].every((c) => guessed.includes(c));
  const lost = wrong >= MAX_WRONG;
  const over = won || lost;

  return (
    <div className="w-full max-w-md">
      <div className="flex items-end gap-6">
        <svg viewBox="0 0 180 200" className="w-28 shrink-0 sm:w-36" fill="none" strokeWidth="5" strokeLinecap="round" role="img" aria-label={`${wrong} of ${MAX_WRONG} wrong guesses`}>
          <path d="M20 190H110M50 190V24H130V60" stroke="#54467f" />
          {BODY.slice(0, wrong).map((d) => (
            <motion.path key={d} d={d} stroke="var(--color-violet)" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4 }} />
          ))}
        </svg>
        <p aria-live="polite" className="pb-1 text-lg leading-snug">
          {won ? "You got it." : lost ? `The word was ${word}.` : "Guess a tool developers use."}
          <span className="block text-soft">{over ? "" : `${MAX_WRONG - wrong} wrong guesses left`}</span>
        </p>
      </div>

      <p className="mt-6 flex gap-2 font-mono text-3xl font-semibold" aria-label={[...word].map((c) => (guessed.includes(c) || over ? c : "blank")).join(" ")}>
        {[...word].map((c, i) => (
          <span key={i} aria-hidden className={`grid h-11 w-8 place-items-center border-b-2 border-violet sm:w-9 ${lost && !guessed.includes(c) ? "text-soft" : ""}`}>
            {guessed.includes(c) || over ? c : ""}
          </span>
        ))}
      </p>

      <div className="mt-6 min-h-37">
        {over ? (
          <button
            type="button"
            autoFocus
            className="btn btn-solid"
            onClick={() => {
              setRound(round + 1);
              setGuessed([]);
            }}
          >
            Play another word
          </button>
        ) : (
          <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-9">
            {LETTERS.map((c) => {
              const used = guessed.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  disabled={used}
                  aria-label={`Guess ${c}`}
                  onClick={() => setGuessed([...guessed, c])}
                  className={`h-11 rounded-md font-mono text-lg font-semibold transition-colors ${
                    !used ? "bg-violet/15 hover:bg-violet hover:text-night" : word.includes(c) ? "bg-violet text-night" : "text-soft/50"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
