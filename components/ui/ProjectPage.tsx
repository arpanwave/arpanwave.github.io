import Link from "next/link";

import CodeTypewriter from "@/components/ui/CodeTypewriter";

type Props = {
  title: string;
  repo: string;
  glow: string;
  code: string;
  fileName: string;
  /** What the project does. */
  text: React.ReactNode;
  children?: React.ReactNode;
};

/** The story on the left and the code on the right, centred in the window. */
export default function ProjectPage({ title, repo, glow, code, fileName, text, children }: Props) {
  return (
    <div className="relative isolate">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-svh"
        style={{ background: `radial-gradient(60% 70% at 72% 45%, ${glow}30, transparent)` }}
      />
      <div className="wrap max-w-[92rem]! pb-16">
        <div className="grid gap-10 pt-24 lg:min-h-svh lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:items-center lg:gap-16 lg:pb-8">
          <header>
            <Link href="/#projects" className="text-link inline-block py-2 text-soft">Back to projects</Link>
            <h1 className="arrive mt-4 text-[clamp(2.5rem,4.6vw,4rem)] font-[560] leading-[1.02] tracking-[-0.03em]">{title}</h1>
            <p className="mt-5 max-w-[50ch] text-lg leading-relaxed text-soft">{text}</p>
            <a href={repo} target="_blank" rel="noopener noreferrer" className="btn btn-solid mt-7">View the code on GitHub</a>
          </header>
          <CodeTypewriter code={code} fileName={fileName} className="h-[72svh] min-h-96 lg:h-[calc(100svh-9.5rem)]" />
        </div>
        {children}
      </div>
    </div>
  );
}
