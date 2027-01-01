import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="relative">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-8 text-soft">
        <p>© {new Date().getFullYear()} Arpan Verma</p>
        <p className="flex gap-6">
          <a className="text-link py-2" href={site.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a className="text-link py-2" href={`mailto:${site.email}`}>Email</a>
        </p>
      </div>
    </footer>
  );
}
