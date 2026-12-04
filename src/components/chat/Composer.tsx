"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, FileText, Paperclip, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import type { Attachment } from "@/lib/types";
import { Glass } from "@/components/ui/Glass";
import { cn } from "@/lib/cn";

const MAX_BYTES = 8 * 1024 * 1024;

function readAsBase64(file: File): Promise<Attachment> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const s = String(r.result);
      resolve({ name: file.name, mimeType: file.type || "application/octet-stream", data: s.slice(s.indexOf(",") + 1) });
    };
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

interface Props {
  disabled?: boolean;
  onSend: (text: string, attachments: Attachment[]) => void;
}

export function Composer({ disabled, onSend }: Props) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<Attachment[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const canSend = !disabled && (text.trim().length > 0 || files.length > 0);

  const submit = () => {
    if (!canSend) return;
    onSend(text.trim(), files);
    setText("");
    setFiles([]);
    requestAnimationFrame(() => {
      if (areaRef.current) areaRef.current.style.height = "auto";
    });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const onPick = async (list: FileList | null) => {
    if (!list) return;
    const ok = [...list].filter((f) => f.size <= MAX_BYTES);
    const read = await Promise.all(ok.map(readAsBase64));
    setFiles((prev) => [...prev, ...read]);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <Glass className="mx-auto w-full max-w-3xl rounded-[26px] border p-2 shadow-apple">
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex flex-wrap gap-2 overflow-hidden px-2 pt-1 pb-2"
          >
            {files.map((f, i) => (
              <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-fill py-1 pr-1 pl-3 text-[13px]">
                <FileText size={13} />
                <span className="max-w-40 truncate">{f.name}</span>
                <button
                  aria-label={`Bỏ ${f.name}`}
                  className="rounded-full p-0.5 hover:bg-black/10"
                  onClick={() => setFiles((p) => p.filter((_, j) => j !== i))}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-end gap-1">
        <input
          ref={fileRef}
          type="file"
          accept="image/*,application/pdf"
          multiple
          hidden
          onChange={(e) => onPick(e.target.files)}
        />
        <button
          aria-label="Đính kèm tệp"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-text-2 transition hover:bg-fill hover:text-text"
          onClick={() => fileRef.current?.click()}
        >
          <Paperclip size={18} />
        </button>
        <textarea
          ref={areaRef}
          rows={1}
          value={text}
          placeholder="Em có câu hỏi gì cho Thầy/Cô..."
          className="max-h-48 min-h-9 flex-1 resize-none bg-transparent py-2 text-[15px] leading-5 outline-none placeholder:text-text-3"
          onChange={(e) => {
            setText(e.target.value);
            e.target.style.height = "auto";
            e.target.style.height = `${e.target.scrollHeight}px`;
          }}
          onKeyDown={onKeyDown}
        />
        <button
          aria-label="Gửi tin nhắn"
          disabled={!canSend}
          onClick={submit}
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-full transition-all duration-200 active:scale-90",
            canSend ? "bg-accent text-white" : "bg-fill text-text-3",
          )}
        >
          <ArrowUp size={18} strokeWidth={2.5} />
        </button>
      </div>
    </Glass>
  );
}
