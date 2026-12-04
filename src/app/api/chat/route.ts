import { GoogleGenAI, type Content } from "@google/genai";
import { SYSTEM_PROMPT } from "@/lib/system-prompt";
import type { Message } from "@/lib/types";

const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

function toContents(messages: Message[]): Content[] {
  return messages
    .filter((m) => m.text.trim() || m.attachments?.some((a) => a.data))
    .map((m) => ({
      role: m.role,
      parts: [
        ...(m.attachments ?? [])
          .filter((a) => a.data)
          .map((a) => ({ inlineData: { mimeType: a.mimeType, data: a.data } })),
        ...(m.text.trim() ? [{ text: m.text }] : []),
      ],
    }));
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response("Thiếu GEMINI_API_KEY trong .env.local", { status: 500 });
  }

  let messages: Message[];
  try {
    ({ messages } = (await req.json()) as { messages: Message[] });
  } catch {
    return new Response("Yêu cầu không hợp lệ", { status: 400 });
  }

  const ai = new GoogleGenAI({ apiKey });
  const stream = await ai.models.generateContentStream({
    model: MODEL,
    contents: toContents(messages),
    config: { systemInstruction: SYSTEM_PROMPT, temperature: 0.7 },
  });

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          if (chunk.text) controller.enqueue(encoder.encode(chunk.text));
        }
      } catch (err) {
        controller.enqueue(
          encoder.encode(`\n\n_Lỗi kết nối mô hình: ${(err as Error).message}_`),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
