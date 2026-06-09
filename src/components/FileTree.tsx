"use client";

import { useState } from "react";
import type { GithubFile } from "@/lib/github";

interface Props {
  files: GithubFile[];
  selectedFile: string | null;
  onSelectFile: (path: string) => void;
}

type TreeNode =
  | { kind: "file"; name: string; path: string }
  | { kind: "dir"; name: string; path: string; children: TreeNode[] };

function buildTree(files: GithubFile[]): TreeNode[] {
  const root: TreeNode[] = [];
  const dirMap = new Map<string, TreeNode & { kind: "dir" }>();

  for (const file of files) {
    const parts = file.path.split("/");
    let siblings = root;
    let dirPath = "";

    for (let i = 0; i < parts.length - 1; i++) {
      dirPath = dirPath ? `${dirPath}/${parts[i]}` : parts[i];
      if (!dirMap.has(dirPath)) {
        const node: TreeNode & { kind: "dir" } = {
          kind: "dir",
          name: parts[i],
          path: dirPath,
          children: [],
        };
        dirMap.set(dirPath, node);
        siblings.push(node);
      }
      siblings = (dirMap.get(dirPath) as TreeNode & { kind: "dir" }).children;
    }

    siblings.push({ kind: "file", name: parts[parts.length - 1], path: file.path });
  }

  return root;
}

function Node({
  node,
  selectedFile,
  onSelectFile,
  depth,
}: {
  node: TreeNode;
  selectedFile: string | null;
  onSelectFile: (p: string) => void;
  depth: number;
}) {
  const [open, setOpen] = useState(depth < 2);
  const indent = depth * 12 + 8;

  if (node.kind === "dir") {
    return (
      <div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-1.5 w-full text-left py-0.5 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
          style={{ paddingLeft: indent }}
        >
          <span className="text-zinc-700 text-[10px]">{open ? "▾" : "▸"}</span>
          <span className="text-zinc-600 text-xs">⬡</span>
          <span>{node.name}</span>
        </button>
        {open && node.children.map((child) => (
          <Node
            key={child.path}
            node={child}
            selectedFile={selectedFile}
            onSelectFile={onSelectFile}
            depth={depth + 1}
          />
        ))}
      </div>
    );
  }

  const isSelected = selectedFile === node.path;
  return (
    <button
      onClick={() => onSelectFile(node.path)}
      className={`flex items-center gap-1.5 w-full text-left py-0.5 text-sm rounded-sm transition-colors ${
        isSelected
          ? "bg-indigo-600/20 text-indigo-300"
          : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
      }`}
      style={{ paddingLeft: indent }}
    >
      <span className="text-zinc-600 text-xs">◦</span>
      <span className="truncate">{node.name}</span>
    </button>
  );
}

export function FileTree({ files, selectedFile, onSelectFile }: Props) {
  const tree = buildTree(files);
  return (
    <div className="h-full overflow-y-auto py-2 pr-1">
      {tree.map((node) => (
        <Node
          key={node.path}
          node={node}
          selectedFile={selectedFile}
          onSelectFile={onSelectFile}
          depth={0}
        />
      ))}
    </div>
  );
}
