import type { Conversation } from "./types";

const KEY = "thaycoai.conversations.v1";

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Conversation[]) : [];
  } catch {
    return [];
  }
}

export function saveConversations(list: Conversation[]) {
  try {
    // Không lưu dữ liệu tệp đính kèm để tránh vượt quota localStorage.
    const slim = list.map((c) => ({
      ...c,
      messages: c.messages.map((m) => ({
        ...m,
        attachments: m.attachments?.map((a) => ({ ...a, data: "" })),
      })),
    }));
    localStorage.setItem(KEY, JSON.stringify(slim));
  } catch {
    /* bỏ qua: chế độ ẩn danh hoặc hết dung lượng */
  }
}

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
