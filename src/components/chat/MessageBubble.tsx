"use client";

import { motion } from "motion/react";
import { FileText } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Message } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/ui/Logo";

export function MessageBubble({ message, streaming }: { message: Message; streaming?: boolean }) {
  const isUser = message.role === "user";
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
      className={cn("flex w-full items-end gap-2", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser && <Logo size={28} className="mb-0.5 rounded-[8px]" />}
      <div
        className={cn(
          "max-w-[85%] rounded-[22px] px-4 py-2.5 sm:max-w-[75%]",
          isUser
            ? "rounded-br-md bg-bubble-user text-bubble-user-text"
            : "rounded-bl-md bg-surface text-text shadow-apple",
        )}
      >
        {message.attachments && message.attachments.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {message.attachments.map((a, i) =>
              a.mimeType.startsWith("image/") && a.data ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={`data:${a.mimeType};base64,${a.data}`}
                  alt={a.name}
                  className="max-h-48 rounded-xl object-cover"
                />
              ) : (
                <span key={i} className="inline-flex items-center gap-1.5 rounded-lg bg-black/10 px-2 py-1 text-[13px]">
                  <FileText size={14} /> {a.name}
                </span>
              ),
            )}
          </div>
        )}
        {isUser ? (
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{message.text}</p>
        ) : (
          <div className="prose-apple">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.text}</ReactMarkdown>
            {streaming && <TypingDots />}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function TypingDots() {
  return (
    <span className="inline-flex gap-1 py-1 align-middle" aria-label="Đang trả lời">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-text-3"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }}
        />
      ))}
    </span>
  );
}
