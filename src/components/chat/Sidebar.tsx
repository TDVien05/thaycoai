"use client";

import { AnimatePresence, motion } from "motion/react";
import { MessageSquare, PanelLeftClose, SquarePen, Trash2 } from "lucide-react";
import type { Conversation } from "@/lib/types";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Glass } from "@/components/ui/Glass";

interface Props {
  open: boolean;
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function Sidebar({ open, conversations, activeId, onSelect, onNew, onDelete, onClose }: Props) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <>
          {/* Lớp phủ trên mobile */}
          <motion.div
            className="fixed inset-0 z-30 bg-black/20 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed inset-y-0 left-0 z-40 w-72 md:static md:z-auto"
            initial={{ x: -288, opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -288, opacity: 0.6 }}
            transition={{ type: "spring", stiffness: 420, damping: 40 }}
          >
            <Glass className="flex h-full flex-col border-r">
              <div className="flex items-center justify-between px-3 pt-3 pb-2">
                <Button variant="ghost" size="icon" aria-label="Ẩn lịch sử" onClick={onClose}>
                  <PanelLeftClose size={18} />
                </Button>
                <Button variant="ghost" size="icon" aria-label="Cuộc trò chuyện mới" onClick={onNew}>
                  <SquarePen size={18} />
                </Button>
              </div>

              <p className="px-5 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-text-3">
                Lịch sử
              </p>
              <nav className="flex-1 overflow-y-auto px-2 pb-3">
                {conversations.length === 0 && (
                  <p className="px-3 py-2 text-[13px] text-text-3">Chưa có cuộc trò chuyện nào.</p>
                )}
                {conversations.map((c) => (
                  <div
                    key={c.id}
                    className={cn(
                      "group flex items-center gap-2 rounded-xl px-3 py-2 text-[14px] transition-colors",
                      c.id === activeId ? "bg-fill text-text" : "text-text-2 hover:bg-fill/60",
                    )}
                  >
                    <button className="flex min-w-0 flex-1 items-center gap-2 text-left" onClick={() => onSelect(c.id)}>
                      <MessageSquare size={15} className="shrink-0 opacity-60" />
                      <span className="truncate">{c.title}</span>
                    </button>
                    <button
                      aria-label={`Xóa cuộc trò chuyện ${c.title}`}
                      className="shrink-0 rounded-md p-1 text-text-3 opacity-0 transition hover:text-danger group-hover:opacity-100 focus-visible:opacity-100"
                      onClick={() => onDelete(c.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </nav>
            </Glass>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
