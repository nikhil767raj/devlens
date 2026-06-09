const GITHUB_API = "https://api.github.com";

export interface GithubFile {
  path: string;
  type: "blob" | "tree";
  sha: string;
  size?: number;
}

const CODE_EXTENSIONS = new Set([
  "ts", "tsx", "js", "jsx", "mjs", "cjs",
  "py", "rb", "go", "rs", "java", "kt", "swift",
  "c", "cpp", "cc", "h", "hpp",
  "cs", "php", "lua", "scala", "clj",
  "css", "scss", "sass", "less",
  "html", "htm", "vue", "svelte",
  "json", "yaml", "yml", "toml",
  "md", "mdx", "txt",
  "sh", "bash", "zsh",
  "sql", "graphql",
]);

function isCodeFile(path: string): boolean {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return CODE_EXTENSIONS.has(ext);
}

export function parseGithubUrl(url: string): { owner: string; repo: string } | null {
  const match = url.match(/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/|$)/);
  if (!match) return null;
  return { owner: match[1], repo: match[2] };
}

export async function fetchRepoTree(owner: string, repo: string): Promise<GithubFile[]> {
  const res = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`,
    { headers: { Accept: "application/vnd.github.v3+json" } }
  );

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `GitHub API error: ${res.status}`);
  }

  const data = await res.json();
  return (data.tree as GithubFile[])
    .filter((f) => f.type === "blob" && isCodeFile(f.path))
    .slice(0, 1000);
}

export async function fetchFileContent(
  owner: string,
  repo: string,
  path: string
): Promise<string> {
  const res = await fetch(
    `${GITHUB_API}/repos/${owner}/${repo}/contents/${path}`,
    { headers: { Accept: "application/vnd.github.v3+json" } }
  );

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `GitHub API error: ${res.status}`);
  }

  const data = await res.json();

  if (data.encoding === "base64") {
    return Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf-8");
  }

  return data.content ?? "";
}
