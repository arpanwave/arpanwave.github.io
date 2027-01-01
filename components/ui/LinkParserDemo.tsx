"use client";

import { useState } from "react";

/**
 * Backend address, read at build time. Locally: .env.local. On GitHub Pages: the
 * repository variable NEXT_PUBLIC_API_BASE_URL (see .github/workflows/deploy.yml).
 */
const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "");
const AUDIT_ENDPOINT = `${API_BASE}/api/audit`;

/** Shape returned by the Spring Boot backend (AuditResponse). */
type AuditResponse = {
  httpStatus: number;
  responseTime: number;
  pageTitle: string;
  metaDescription: string;
  h1Count: number;
  imagesMissingAlt: number;
  approximateWordCount: number;
};

export default function LinkParserDemo() {
  // Link Parser form state
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AuditResponse | null>(null);

  async function handleAudit(e: React.FormEvent) {
    e.preventDefault();
    let trimmed = url.trim();
    if (!trimmed) {
      setError("Please enter a URL.");
      return;
    }
    // Strip protocol (and any leading www.) to inspect the bare domain.
    const withoutProtocol = trimmed.replace(/^https?:\/\//i, "").replace(/^www\./i, "");
    // A bare domain must contain a dot (e.g. "google.com") — "google" alone is invalid.
    const hostPart = withoutProtocol.split("/")[0] ?? "";
    if (!hostPart || !hostPart.includes(".") || hostPart.startsWith(".") || hostPart.endsWith(".")) {
      setError("Please enter a valid URL (e.g. example.com).");
      return;
    }
    if (!/^https?:\/\//i.test(trimmed)) {
      trimmed = `https://${trimmed}`;
      setUrl(trimmed);
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(AUDIT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      if (!res.ok) {
        throw new Error(`The API answered with an error (${res.status}). Check the address and try again.`);
      }
      const data: AuditResponse = await res.json();
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error && !(err instanceof TypeError)
          ? err.message
          : "The API could not be reached. It may still be waking up, so try again in a minute."
      );
    } finally {
      setLoading(false);
    }
  }

  // Without a backend address every request would fail, so don't offer the form.
  if (!API_BASE) return null;

  return (
    <section aria-labelledby="try-title" className="mt-10 rounded-2xl bg-deep p-5 sm:p-8">
      <h2 id="try-title" className="text-2xl font-semibold">Try it on a page</h2>
      <p className="mt-2 max-w-[60ch] leading-relaxed text-soft">
        Enter any public address. The API sleeps when nobody is using it, so the first request can take a few minutes.
      </p>
      <form onSubmit={handleAudit} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex-1 font-semibold">
          Page address
          <input
            type="text"
            inputMode="url"
            autoCapitalize="none"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="example.com"
            required
            className="mt-2 block h-13 w-full rounded-xl border-[1.5px] border-[#6a749b] bg-night px-4 font-mono font-normal placeholder:text-soft"
          />
        </label>
        <button type="submit" disabled={loading} className="btn btn-solid disabled:opacity-60">
          {loading ? "Checking page" : "Check page"}
        </button>
      </form>
      <div aria-live="polite">
        {error && <p className="mt-5 text-[#ffb694]">{error}</p>}
        {result && (
          <dl className="mt-6">
            <Row label="HTTP status" value={String(result.httpStatus)} />
            <Row label="Response time" value={`${result.responseTime} ms`} />
            <Row label="Page title" value={result.pageTitle} />
            <Row label="Meta description" value={result.metaDescription} />
            <Row label="H1 tags" value={String(result.h1Count)} />
            <Row label="Images missing alt text" value={String(result.imagesMissingAlt)} />
            <Row label="Words" value={String(result.approximateWordCount)} />
          </dl>
        )}
      </div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 border-t border-edge py-3 sm:grid-cols-[14rem_1fr]">
      <dt className="text-soft">{label}</dt>
      <dd className="break-words font-semibold">{value?.trim() || "None found"}</dd>
    </div>
  );
}
