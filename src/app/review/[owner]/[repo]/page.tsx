"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { FileTree } from "@/components/FileTree";
import { FileReview } from "@/components/FileReview";
import type { GithubFile } from "@/lib/github";

export default function ReviewPage() {
  const { owner, repo } = useParams<{ owner: string; repo: string }>();

  const [files, setFiles] = useState<GithubFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [treeStatus, setTreeStatus] = useState<"loading" | "done" | "error">("loading");
  const [treeError, setTreeError] = useState("");

  useEffect(() => {
    async function loadTree() {
      try {
        const res = await fetch(`/api/repo/${owner}/${repo}/tree`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load repository");
        setFiles(data);
        setTreeStatus("done");
      } catch (err) {
        setTreeError(err instanceof Error ? err.message : "Unknown error");
        setTreeStatus("error");
      }
    }

    loadTree();
  }, [owner, repo]);

  return (
    <div className="flex h-screen flex-col bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900 px-5 py-3">
        <div className="flex items-center gap-4">
          <a
            href="/"
            className="text-sm text-zinc-600 transition hover:text-zinc-300"
          >
            ← Back
          </a>
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-indigo-400">DevLens</span>
            <span className="text-zinc-700">/</span>
            <span className="font-mono text-sm text-zinc-300">
              {owner}/{repo}
            </span>
          </div>
        </div>
        {treeStatus === "done" && (
          <span className="text-xs text-zinc-600">{files.length} files</span>
        )}
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="flex w-64 shrink-0 flex-col border-r border-zinc-800 bg-zinc-900">
          <div className="border-b border-zinc-800 px-4 py-2">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
              Files
            </span>
          </div>

          {treeStatus === "loading" && (
            <div className="flex flex-1 items-center justify-center">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            </div>
          )}

          {treeStatus === "error" && (
            <div className="p-4 text-sm text-red-400">{treeError}</div>
          )}

          {treeStatus === "done" && (
            <FileTree
              files={files}
              selectedFile={selectedFile}
              onSelectFile={setSelectedFile}
            />
          )}
        </aside>

        {/* Main */}
        <main className="flex flex-1 overflow-hidden">
          {selectedFile ? (
            <FileReview owner={owner} repo={repo} filePath={selectedFile} />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <div className="text-center">
                <p className="text-zinc-500">Select a file to start the AI review</p>
                {treeStatus === "done" && (
                  <p className="mt-1 text-xs text-zinc-700">{files.length} files available</p>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
