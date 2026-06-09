"use client";

import { useState, useEffect, useRef } from "react";
import { ComplexityBadge } from "./ComplexityBadge";

interface Props {
  owner: string;
  repo: string;
  filePath: string;
}

function extractScore(text: string): number | null {
  const m = text.match(/##\s*Complexity Score:\s*(\d+)/);
  return m ? Math.min(10, Math.max(1, parseInt(m[1], 10))) : null;
}

export function FileReview({ owner, repo, filePath }: Props) {
  const [sourceCode, setSourceCode] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "streaming" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const reviewEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    abortRef.current?.abort();

    setSourceCode("");
    setReviewText("");
    setErrorMsg("");
    setStatus("loading");

    const controller = new AbortController();
    abortRef.current = controller;

    async function run() {
      try {
        const fileRes = await fetch(
          `/api/repo/${owner}/${repo}/file?path=${encodeURIComponent(filePath)}`,
          { signal: controller.signal }
        );
        const fileData = await fileRes.json();
        if (!fileRes.ok) throw new Error(fileData.error ?? "Failed to load file");

        const content: string = fileData.content;
        setSourceCode(content);
        setStatus("streaming");

        const streamRes = await fetch("/api/review/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: filePath, content }),
          signal: controller.signal,
        });

        if (!streamRes.ok) throw new Error("Failed to start review stream");

        const reader = streamRes.body!.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          setReviewText((prev) => prev + decoder.decode(value, { stream: true }));
        }

        setStatus("done");
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setErrorMsg(err instanceof Error ? err.message : "Something went wrong");
        setStatus("error");
      }
    }

    run();

    return () => controller.abort();
  }, [filePath, owner, repo]);

  useEffect(() => {
    reviewEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [reviewText]);

  const score = extractScore(reviewText);

  if (status === "loading") {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-sm text-zinc-500">Loading file...</p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-red-400">{errorMsg}</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Panel header */}
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <span className="truncate font-mono text-xs text-zinc-400">{filePath}</span>
          {score !== null && <ComplexityBadge score={score} />}
        </div>
        {status === "streaming" && (
          <span className="flex shrink-0 items-center gap-2 text-xs text-indigo-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400" />
            Analyzing…
          </span>
        )}
        {status === "done" && (
          <span className="shrink-0 text-xs text-emerald-500">Done</span>
        )}
      </div>

      {/* Split view */}
      <div className="flex flex-1 overflow-hidden">
        {/* Source */}
        <div className="flex w-1/2 flex-col overflow-hidden border-r border-zinc-800">
          <div className="border-b border-zinc-800/60 px-4 py-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
              Source
            </span>
          </div>
          <div className="flex-1 overflow-auto p-4">
            <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-zinc-300">
              {sourceCode}
            </pre>
          </div>
        </div>

        {/* Review */}
        <div className="flex w-1/2 flex-col overflow-hidden">
          <div className="border-b border-zinc-800/60 px-4 py-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
              AI Review
            </span>
          </div>
          <div className="flex-1 overflow-auto p-4">
            {reviewText ? (
              <ReviewMarkdown text={reviewText} />
            ) : (
              <div className="flex items-center gap-2 text-sm text-zinc-600">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                Starting analysis…
              </div>
            )}
            <div ref={reviewEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewMarkdown({ text }: { text: string }) {
  const lines = text.split("\n");

  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (line.startsWith("## ")) {
          return (
            <h2 key={i} className="mt-4 mb-1 text-sm font-semibold text-zinc-200 first:mt-0">
              {line.slice(3)}
            </h2>
          );
        }
        if (line.startsWith("- ")) {
          return (
            <div key={i} className="flex gap-2 text-sm text-zinc-400">
              <span className="mt-0.5 shrink-0 text-zinc-600">•</span>
              <span>{line.slice(2)}</span>
            </div>
          );
        }
        if (line === "") {
          return <div key={i} className="h-1" />;
        }
        return (
          <p key={i} className="text-sm leading-relaxed text-zinc-400">
            {line}
          </p>
        );
      })}
    </div>
  );
}
