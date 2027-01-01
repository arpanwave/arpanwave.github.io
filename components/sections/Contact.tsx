"use client";

import { useRef, useState } from "react";

import { emailProblem } from "@/lib/email";
import { site } from "@/lib/site";

const field =
  "mt-2 block w-full rounded-xl border-[1.5px] border-[#6a749b] bg-night/70 px-4 py-3 text-lg font-normal transition-colors hover:border-soft focus:border-blue";

export default function Contact() {
  const [copied, setCopied] = useState<"idle" | "yes" | "failed">("idle");
  const emailInput = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState("");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
    window.setTimeout(() => setCopied("idle"), 2500);
  }

  // The site is static, so the form hands the message to the visitor's own email app.
  function writeEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const from = String(data.get("email")).trim();
    const wrong = emailProblem(from);
    setProblem(wrong);
    if (wrong) {
      emailInput.current?.focus();
      return;
    }
    const subject = encodeURIComponent(String(data.get("subject")));
    const body = encodeURIComponent(`${data.get("message")}\n\n${data.get("name")}\n${from}`);
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
  }

  return (
    <section id="contact" className="relative isolate overflow-hidden pb-56 pt-24 lg:pb-60 lg:pt-36">
      {/* Planet edge at the bottom of the page */}
      <div aria-hidden className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_top,transparent,#000_7rem)]">
        <div className="absolute left-1/2 top-[calc(100%-10rem)] aspect-square w-[max(150vw,90rem)] -translate-x-1/2 rounded-full bg-night shadow-[inset_0_3px_6px_#d4efff,inset_0_14px_60px_#3e9fe0,0_-12px_90px_#2b7fd070]" />
      </div>
      <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-24">
        <div>
          <h2 className="title">Let&apos;s build something together</h2>
          <p className="mt-5 max-w-[42ch] text-xl leading-relaxed text-soft">
            Tell me about a role or a project, or just ask a question. I&apos;ll do my best to get back to you.
          </p>
          <p className="mt-8">
            <a href={`mailto:${site.email}`} className="text-link text-xl font-semibold sm:text-2xl">{site.email}</a>
          </p>
          <button type="button" onClick={copyEmail} className="btn btn-line mt-6">
            <span aria-live="polite">
              {copied === "yes" ? "Address copied" : copied === "failed" ? "Select the address to copy it" : "Copy address"}
            </span>
          </button>
        </div>

        <form onSubmit={writeEmail} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="font-semibold">Your name<input name="name" autoComplete="name" required className={field} /></label>
            <label className="font-semibold">Subject<input name="subject" required className={field} /></label>
          </div>
          {/* The line under the field is always there, so a message never moves the button */}
          <div className="mb-2!">
            <label htmlFor="contact-email" className="font-semibold">Your email</label>
            {/* type="text" so that our own message shows, not the browser's */}
            <input
              ref={emailInput}
              id="contact-email"
              name="email"
              type="text"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder="name@gmail.com"
              aria-invalid={!!problem}
              aria-describedby="contact-email-problem"
              onBlur={(e) => setProblem(e.target.value.trim() ? emailProblem(e.target.value) : "")}
              // Once a problem shows, clear it as soon as it is fixed.
              onChange={(e) => problem && setProblem(emailProblem(e.target.value))}
              className={`${field} placeholder:text-soft/80 ${problem ? "border-ember! focus:outline-ember" : ""}`}
            />
            <p id="contact-email-problem" role="status" className="mt-1.5 min-h-6 font-medium text-[#ffb694]">{problem}</p>
          </div>
          <label className="block font-semibold">Message<textarea name="message" rows={5} required className={field} /></label>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="submit" className="btn btn-solid">Continue in email</button>
            <p className="max-w-[30ch] text-soft">Opens your email app with this message filled in.</p>
          </div>
        </form>
      </div>
    </section>
  );
}
