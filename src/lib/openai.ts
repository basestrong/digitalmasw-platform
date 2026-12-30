export interface OpenAITextOptions {
  systemPrompt: string;
  userPrompt: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export async function generateTextWithOpenAI({
  systemPrompt,
  userPrompt,
  model = process.env.OPENAI_TEXT_MODEL || "gpt-4o-mini",
  temperature = 0.7,
  maxTokens = 1400,
}: OpenAITextOptions): Promise<{ text: string; modelUsed: string }> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured in environment.");
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`OpenAI request failed (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = (await res.json()) as {
    model?: string;
    choices?: Array<{ message?: { content?: string } }>;
  };

  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new Error("OpenAI returned an empty completion.");
  }

  return { text, modelUsed: data.model || model };
}

export async function generateImageWithOpenAI(
  prompt: string
): Promise<{ imageUrl: string; revisedPrompt?: string }> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured in environment.");
  }

  const model = process.env.OPENAI_IMAGE_MODEL || "dall-e-3";
  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      prompt,
      n: 1,
      size: "1024x1024",
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`OpenAI image generation failed (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = (await res.json()) as {
    data?: Array<{ url?: string; b64_json?: string; revised_prompt?: string }>;
  };
  const first = data.data?.[0];
  const imageUrl =
    first?.url || (first?.b64_json ? `data:image/png;base64,${first.b64_json}` : "");

  if (!imageUrl) {
    throw new Error("OpenAI image endpoint returned no image payload.");
  }

  return { imageUrl, revisedPrompt: first?.revised_prompt };
}
