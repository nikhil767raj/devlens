const MAX_CONTENT_CHARS = 20_000;

export function buildReviewPrompt(filename: string, content: string): string {
  const truncated = content.length > MAX_CONTENT_CHARS
    ? content.slice(0, MAX_CONTENT_CHARS) + "\n\n[... truncated for length ...]"
    : content;

  return `You are an expert code reviewer. Analyze the following code file thoroughly.

File: ${filename}

\`\`\`
${truncated}
\`\`\`

Respond in this exact format (no extra prose before or after):

## Complexity Score: [1-10]
[One sentence justifying the score]

## Summary
[One paragraph describing what this code does and its role]

## Issues Found
[Bullet list of specific bugs, anti-patterns, security issues, or performance problems. Write "None found." if clean.]

## Refactoring Suggestions
[Bullet list of specific, actionable improvements with brief reasoning]

## Code Quality
[2–3 sentences on readability, naming, structure, and test coverage]`;
}
