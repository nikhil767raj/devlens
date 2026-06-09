import { RepoInput } from "@/components/RepoInput";

const FEATURES = [
  {
    title: "Complexity Scoring",
    desc: "1–10 rating per file with justification",
    icon: "◈",
  },
  {
    title: "Issue Detection",
    desc: "Bugs, anti-patterns & security concerns",
    icon: "◎",
  },
  {
    title: "Refactor Suggestions",
    desc: "Actionable improvements with reasoning",
    icon: "◐",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4">
      <div className="mb-10 text-center">
        <div className="mb-3 inline-flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
            DL
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-100">DevLens</h1>
        </div>
        <p className="text-lg text-zinc-400">AI-powered code review for any GitHub repository</p>
        <p className="mt-1.5 text-sm text-zinc-600">
          Powered by Claude · File-level analysis · Streaming insights
        </p>
      </div>

      <RepoInput />

      <div className="mt-12 grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4"
          >
            <span className="text-lg text-indigo-400">{f.icon}</span>
            <h3 className="mt-2 text-sm font-semibold text-zinc-200">{f.title}</h3>
            <p className="mt-0.5 text-xs text-zinc-500">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
