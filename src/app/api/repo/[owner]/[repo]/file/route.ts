import type { NextRequest } from "next/server";
import { fetchFileContent } from "@/lib/github";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ owner: string; repo: string }> }
) {
  const { owner, repo } = await params;
  const path = req.nextUrl.searchParams.get("path");

  if (!path) {
    return Response.json({ error: "path query parameter is required" }, { status: 400 });
  }

  try {
    const content = await fetchFileContent(owner, repo, path);
    return Response.json({ content });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
