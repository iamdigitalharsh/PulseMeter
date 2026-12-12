import OpenAI from "openai";

export type GenerationResult = {
  output: string;
  promptTokens: number;
  completionTokens: number;
};

const samples: Record<string, string> = {
  contract:
    "## Executive summary\n**High risk:** the clause shifts broad third-party and first-party losses to your company without a meaningful cap.\n\n### Key risks\n- **Uncapped indemnity:** “any and all claims” is not limited to third-party IP or confidentiality claims.\n- **No provider-fault carve-out:** the vendor could demand indemnity even where its own negligence caused the loss.\n- **Defense control is missing:** there is no notice, cooperation, or settlement-approval process.\n\n### Suggested negotiation\nLimit coverage to third-party claims caused by your breach, negligence, or IP infringement; exclude vendor-caused losses; cap liability at fees paid in the prior 12 months; and require prompt notice and consent before settlement.",
  security:
    "## Security review — high severity\n\n1. **SQL injection:** user-controlled `email` is interpolated into the SQL query. Replace it with a parameterized query (`WHERE email = ?`).\n2. **Exposed credential:** a hard-coded database secret must be rotated immediately and loaded from a server-side environment variable.\n3. **Error leakage:** return a generic client error and log diagnostic details only on the server.\n\n```ts\nconst user = await db.query(\"SELECT * FROM users WHERE email = ?\", [email]);\n```\n\n**Before merging:** rotate the exposed credential, verify the query helper binds parameters, and add tests for quote and SQL metacharacter input.",
  localization:
    "## Cross-border launch copy\n\n### United States\n**Ship smarter, without the billing guesswork.** Launch your AI workflow today and pay only for the tokens you use. Clear usage, right when it happens.\n\n### European Union\n**AI that works across borders—with costs that stay clear.** Track usage as it happens and see pricing in your currency. Built for teams that value transparency and privacy.\n\n### APAC\n**Move from idea to impact, at your pace.** Build with AI and pay for what you use—simple usage visibility for teams scaling across markets.",
  custom:
    "## Response\nI’ve reviewed your request and organized the key actions below.\n\n- **What matters:** focus on the intended audience and the measurable outcome.\n- **Recommended next step:** validate the assumptions with a small, representative test.\n- **Success check:** track the result against a clear baseline before expanding.",
};

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).length * 1.35));
}

export async function generateResponse(prompt: string, presetType: string): Promise<GenerationResult> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    const output = samples[presetType] ?? samples.custom;
    return {
      output,
      promptTokens: estimateTokens(prompt),
      completionTokens: estimateTokens(output),
    };
  }

  const client = new OpenAI({ apiKey: key });
  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content:
          "You are PulseMeter's practical B2B AI assistant. Be specific, structured, concise, and distinguish factual findings from recommendations. For security reviews, never reproduce secrets; explain safe remediation.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 0.4,
  });
  const output = completion.choices[0]?.message.content;
  if (!output) throw new Error("OpenAI returned an empty response.");
  return {
    output,
    promptTokens: completion.usage?.prompt_tokens ?? estimateTokens(prompt),
    completionTokens: completion.usage?.completion_tokens ?? estimateTokens(output),
  };
}
