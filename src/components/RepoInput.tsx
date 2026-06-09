"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { parseGithubUrl } from "@/lib/github";

const EXAMPLES = [
  "https://github.com/vercel/next.js",
  "https://github.com/facebook/react",
  "https://github.com/microsoft/typescript",
];

export function RepoInput() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const parsed = parseGithubUrl(url.trim());
    if (!parsed) {
      setError("Invalid GitHub URL — try: https://github.com/owner/repo");
      return;
    }

    router.push(`/review/${parsed.owner}/${parsed.repo}`);
  }

  return (
    <div className="w-full max-w-2xl">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://github.com/owner/repo"
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800/80 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          autoFocus
        />
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 active:scale-95"
        >
          Analyze →
        </button>
      </form>

      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => {
          const parsed = parseGithubUrl(ex)!;
          return (
            <button
              key={ex}
              onClick={() => setUrl(ex)}
              className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs text-zinc-500 transition hover:border-zinc-600 hover:text-zinc-300"
            >
              {parsed.owner}/{parsed.repo}
            </button>
          );
        })}
      </div>
    </div>
  );
}
