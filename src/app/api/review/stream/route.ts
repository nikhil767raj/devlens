import Anthropic from "@anthropic-ai/sdk";
import { buildReviewPrompt } from "@/lib/claude";

const client = new Anthropic();

export async function POST(req: Request) {
  const { filename, content } = await req.json();

  if (!content) {
    return Response.json({ error: "content is required" }, { status: 400 });
  }

  const prompt = buildReviewPrompt(filename ?? "unknown", content);

  const stream = client.messages.stream({
    model: "claude-sonnet-4-6",
    max_tokens: 8192,
    output_config: { effort: "low" },
    messages: [{ role: "user", content: prompt }],
  });

  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (error) {
        const e = error as Anthropic.APIError;
        console.error("Anthropic error:", e.status, e.message);
        controller.error(error);
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
      "X-Accel-Buffering": "no",
    },
  });
}
