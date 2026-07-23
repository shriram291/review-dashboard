"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";

type Status = "idle" | "loading" | "success" | "error";

export default function FetchButton() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  async function handleFetch() {
    setStatus("loading");
    setMessage(null);

    try {
      const res = await fetch("/api/fetch");
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setStatus("error");
        setMessage(data?.error || "Fetch failed — see server logs.");
        return;
      }

      setStatus("success");
      setMessage(
        typeof data?.inserted === "number"
          ? `${data.inserted} new, ${data.skipped ?? 0} already stored`
          : "Fetch complete"
      );

      router.refresh();
    } catch {
      setStatus("error");
      setMessage("Network error while contacting the fetch endpoint.");
    }
  }

  return (
    <div className="flex items-center gap-3">
      {message && (
        <span
          className={`flex items-center gap-1.5 text-xs font-mono ${
            status === "error" ? "text-signal-poor" : "text-signal-good"
          }`}
        >
          {status === "error" ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
          {message}
        </span>
      )}

      <button
        onClick={handleFetch}
        disabled={status === "loading"}
        className="flex items-center gap-2 bg-primary text-primary-foreground text-sm font-medium px-4 py-2.5 rounded-lg hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition-opacity"
      >
        <RefreshCw size={15} className={status === "loading" ? "animate-spin" : ""} />
        {status === "loading" ? "Fetching…" : "Fetch reviews"}
      </button>
    </div>
  );
}