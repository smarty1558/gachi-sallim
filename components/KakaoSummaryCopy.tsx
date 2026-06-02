"use client";

import { Clipboard, Check } from "lucide-react";
import { useState } from "react";

export function KakaoSummaryCopy({ summary }: { summary: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-3">
      <pre className="whitespace-pre-wrap rounded-md bg-slate-50 p-3 text-sm leading-6 text-slate-700">{summary}</pre>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-black text-white active:bg-brand-700"
      >
        {copied ? <Check aria-hidden="true" className="h-4 w-4" /> : <Clipboard aria-hidden="true" className="h-4 w-4" />}
        {copied ? "복사됨" : "카톡 공유 문구 복사"}
      </button>
    </div>
  );
}
