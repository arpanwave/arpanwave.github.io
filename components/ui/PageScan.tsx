const found = [
  { label: "Page title", at: 0.4 },
  { label: "H1 tags", at: 1.1 },
  { label: "Images missing alt text", at: 2.3 },
  { label: "Word count", at: 3.9 },
];

/** A page being read by Link Parser: what the beam passes is what gets reported. */
export default function PageScan() {
  const part = (at: number, className: string) => (
    <span className={`part block rounded-sm ${className}`} style={{ "--at": at } as React.CSSProperties} />
  );
  return (
    <div className="scan grid w-full max-w-2xl items-center gap-8 sm:grid-cols-[1.25fr_1fr]" aria-hidden>
      <div className="relative aspect-[4/5] max-h-[30rem] overflow-hidden rounded-xl bg-[#1a0d09] p-7 max-sm:hidden">
        {part(0.4, "h-2.5 w-2/5")}
        {part(1.1, "mt-8 h-6 w-4/5")}
        {part(2.3, "mt-7 h-36 w-full")}
        {[3.6, 3.8, 4, 4.2].map((at, i) => <div key={at}>{part(at, `mt-3.5 h-2 ${["w-full", "w-11/12", "w-full", "w-3/5"][i]}`)}</div>)}
        <span className="beam absolute inset-x-0 h-0.5 bg-[#ffd9c2] shadow-[0_0_28px_8px_#ff8f5299]" />
      </div>
      <ul className="space-y-4 text-xl lg:text-2xl font-semibold">
        {found.map((f) => <li key={f.label} className="row" style={{ "--at": f.at } as React.CSSProperties}>{f.label}</li>)}
      </ul>
    </div>
  );
}
