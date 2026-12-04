"use client";

import { Info, PanelLeftOpen, SquarePen } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Attachment, Conversation, Message } from "@/lib/types";
import { loadConversations, saveConversations, uid } from "@/lib/storage";
import { WELCOME_MESSAGE } from "@/lib/system-prompt";
import { site } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { Glass } from "@/components/ui/Glass";
import { Logo } from "@/components/ui/Logo";
import { Sidebar } from "./Sidebar";
import { MessageBubble } from "./MessageBubble";
import { Composer } from "./Composer";
import { AboutSheet } from "./AboutSheet";
import { EmptyState } from "./EmptyState";

const welcome = (): Message => ({ id: "welcome", role: "model", text: WELCOME_MESSAGE, createdAt: Date.now() });

export function ChatApp() {
  // Component chỉ chạy phía client (xem ClientChat.tsx) nên đọc localStorage ngay khi khởi tạo.
  const [conversations, setConversations] = useState<Conversation[]>(loadConversations);
  const [activeId, setActiveId] = useState<string | null>(() => conversations[0]?.id ?? null);
  const [sidebarOpen, setSidebarOpen] = useState(() => window.matchMedia("(min-width: 768px)").matches);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  const active = useMemo(() => conversations.find((c) => c.id === activeId) ?? null, [conversations, activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [active?.messages]);

  const patch = useCallback((id: string, fn: (c: Conversation) => Conversation) => {
    setConversations((list) => list.map((c) => (c.id === id ? fn(c) : c)));
  }, []);

  const newChat = () => {
    setActiveId(null);
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const deleteChat = (id: string) => {
    setConversations((list) => list.filter((c) => c.id !== id));
    if (id === activeId) setActiveId(null);
  };

  const send = async (text: string, attachments: Attachment[]) => {
    if (streamingId) return;
    const userMsg: Message = { id: uid(), role: "user", text, attachments, createdAt: Date.now() };
    const botMsg: Message = { id: uid(), role: "model", text: "", createdAt: Date.now() };

    let conv = active;
    if (!conv) {
      conv = {
        id: uid(),
        title: text.slice(0, 48) || attachments[0]?.name || "Cuộc trò chuyện mới",
        messages: [welcome()],
        updatedAt: Date.now(),
      };
      setConversations((list) => [conv!, ...list]);
      setActiveId(conv.id);
    }
    const convId = conv.id;
    const history = [...conv.messages.filter((m) => m.id !== "welcome"), userMsg];

    patch(convId, (c) => ({ ...c, messages: [...c.messages, userMsg, botMsg], updatedAt: Date.now() }));
    setStreamingId(botMsg.id);

    const append = (delta: string) =>
      patch(convId, (c) => ({
        ...c,
        messages: c.messages.map((m) => (m.id === botMsg.id ? { ...m, text: m.text + delta } : m)),
      }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (!res.ok || !res.body) throw new Error(await res.text());
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        append(decoder.decode(value, { stream: true }));
      }
    } catch (err) {
      append(`_Xin lỗi, đã có lỗi xảy ra: ${(err as Error).message || "không rõ"}_`);
    } finally {
      setStreamingId(null);
    }
  };

  const messages = active?.messages ?? [];

  return (
    <div className="flex h-full">
      <Sidebar
        open={sidebarOpen}
        conversations={conversations}
        activeId={activeId}
        onSelect={(id) => {
          setActiveId(id);
          if (window.innerWidth < 768) setSidebarOpen(false);
        }}
        onNew={newChat}
        onDelete={deleteChat}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="relative flex min-w-0 flex-1 flex-col">
        {/* Thanh điều hướng kính mờ */}
        <Glass className="sticky top-0 z-20 flex h-13 items-center gap-2 border-b px-3">
          {!sidebarOpen && (
            <>
              <Button variant="ghost" size="icon" aria-label="Mở lịch sử trò chuyện" onClick={() => setSidebarOpen(true)}>
                <PanelLeftOpen size={18} />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Cuộc trò chuyện mới" onClick={newChat}>
                <SquarePen size={18} />
              </Button>
            </>
          )}
          <div className="flex min-w-0 flex-1 items-center justify-center gap-2 text-[15px] font-semibold tracking-tight">
            <Logo size={24} className="rounded-[6px]" />
            <span className="truncate">{site.name}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setAboutOpen(true)}>
            <Info size={14} />
            <span className="hidden sm:inline">Giới thiệu & Hướng dẫn</span>
          </Button>
        </Glass>

        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <EmptyState onPick={(s) => send(s, [])} />
          ) : (
            <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 pt-6 pb-40">
              {messages.map((m) => (
                <MessageBubble key={m.id} message={m} streaming={m.id === streamingId} />
              ))}
            </div>
          )}
        </div>

        {/* Khung soạn tin nổi phía dưới */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/80 to-transparent px-4 pt-10 pb-4">
          <div className="pointer-events-auto">
            <Composer disabled={!!streamingId} onSend={send} />
            <p className="mt-2 text-center text-[11px] text-text-3">
              AI có thể mắc lỗi. Em hãy kiểm tra lại thông tin quan trọng.
            </p>
          </div>
        </div>
      </main>

      <AboutSheet open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}
