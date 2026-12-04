import { SYSTEM_PROMPT } from "@/lib/system-prompt";
import type { Message } from "@/lib/types";

/**
 * Gọi mô hình qua OpenRouter (API tương thích OpenAI), stream về trình duyệt dạng text thuần.
 * Tài liệu: https://openrouter.ai/docs
 */
const ENDPOINT = `${process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1"}/chat/completions`;
const MODEL = process.env.OPENROUTER_MODEL ?? "google/gemini-2.5-flash";
/** Bộ đọc PDF: "native" | "cloudflare-ai" (miễn phí) | "mistral-ocr" (trả phí, tốt cho PDF scan). Để trống = OpenRouter tự chọn. */
const PDF_ENGINE = process.env.OPENROUTER_PDF_ENGINE;

/** Header HTTP chỉ nhận ký tự ASCII: bỏ dấu tiếng Việt ("Thầy Cô AI" -> "Thay Co AI"). */
const toAsciiHeader = (v: string) =>
  v
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^\x20-\x7e]/g, "")
    .trim();

type Part =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } }
  | { type: "file"; file: { filename: string; file_data: string } };

function toOpenRouterMessages(messages: Message[]) {
  const out: { role: "system" | "user" | "assistant"; content: string | Part[] }[] = [
    { role: "system", content: SYSTEM_PROMPT },
  ];
  for (const m of messages) {
    const parts: Part[] = [];
    for (const a of m.attachments ?? []) {
      if (!a.data) continue; // tệp cũ đã bị lược khỏi lịch sử
      const url = `data:${a.mimeType};base64,${a.data}`;
      if (a.mimeType.startsWith("image/")) parts.push({ type: "image_url", image_url: { url } });
      else parts.push({ type: "file", file: { filename: a.name, file_data: url } });
    }
    if (m.text.trim()) parts.push({ type: "text", text: m.text });
    if (parts.length === 0) continue;
    const role = m.role === "model" ? "assistant" : "user";
    // Tin nhắn chỉ có chữ gửi dạng chuỗi cho tương thích với mọi mô hình.
    out.push({ role, content: parts.length === 1 && parts[0].type === "text" ? parts[0].text : parts });
  }
  return out;
}

export async function POST(req: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return new Response("Thiếu OPENROUTER_API_KEY trong .env.local", { status: 500 });
  }

  let messages: Message[];
  try {
    ({ messages } = (await req.json()) as { messages: Message[] });
  } catch {
    return new Response("Yêu cầu không hợp lệ", { status: 400 });
  }

  const hasPdf = messages.some((m) => m.attachments?.some((a) => a.data && !a.mimeType.startsWith("image/")));

  const siteUrl = process.env.OPENROUTER_SITE_URL?.trim();
  const appName = toAsciiHeader(process.env.OPENROUTER_APP_NAME ?? "");

  let upstream: Response;
  try {
    upstream = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        // Tùy chọn: hiển thị tên ứng dụng trên bảng xếp hạng OpenRouter.
        ...(siteUrl && { "HTTP-Referer": siteUrl }),
        ...(appName && { "X-OpenRouter-Title": appName }),
      },
      body: JSON.stringify({
        model: MODEL,
        messages: toOpenRouterMessages(messages),
        temperature: 0.7,
        stream: true,
        ...(hasPdf && PDF_ENGINE && { plugins: [{ id: "file-parser", pdf: { engine: PDF_ENGINE } }] }),
      }),
      signal: req.signal,
    });
  } catch (err) {
    console.error("[api/chat] Không gọi được OpenRouter:", err);
    return new Response(`Không gọi được OpenRouter: ${(err as Error).message}`, { status: 502 });
  }

  if (!upstream.ok || !upstream.body) {
    let detail = upstream.statusText;
    try {
      const j = (await upstream.json()) as { error?: { message?: string } };
      detail = j.error?.message ?? detail;
    } catch {
      /* giữ statusText */
    }
    console.error(`[api/chat] OpenRouter ${upstream.status}: ${detail}`);
    return new Response(`OpenRouter lỗi ${upstream.status}: ${detail}`, { status: 502 });
  }

  // Đọc SSE từ OpenRouter, chỉ chuyển phần chữ (delta.content) về client.
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstream.body.getReader();

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = "";
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const raw of lines) {
            const line = raw.trim();
            // Bỏ dòng trống và dòng comment giữ kết nối (": OPENROUTER PROCESSING").
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (data === "[DONE]") continue;
            try {
              const chunk = JSON.parse(data) as {
                error?: { message?: string };
                choices?: { delta?: { content?: string } }[];
              };
              if (chunk.error) {
                controller.enqueue(encoder.encode(`\n\n_Lỗi từ mô hình: ${chunk.error.message ?? "không rõ"}_`));
                continue;
              }
              const text = chunk.choices?.[0]?.delta?.content;
              if (text) controller.enqueue(encoder.encode(text));
            } catch {
              /* dòng JSON chưa trọn, bỏ qua */
            }
          }
        }
      } catch (err) {
        controller.enqueue(encoder.encode(`\n\n_Lỗi kết nối mô hình: ${(err as Error).message}_`));
      } finally {
        controller.close();
      }
    },
    cancel() {
      reader.cancel();
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
