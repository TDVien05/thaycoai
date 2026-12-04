"use client";

import { motion } from "motion/react";
import { site } from "@/config/site";

const suggestions = [
  "Gợi ý cho em cách mở bài nghị luận văn học",
  "Biện pháp tu từ ẩn dụ khác hoán dụ thế nào?",
  "Hướng dẫn em lập dàn ý tả cảnh quê hương",
  "Kiểm tra giúp em đoạn văn này",
];

export function EmptyState({ onPick }: { onPick: (s: string) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
      className="mx-auto flex max-w-2xl flex-col items-center px-4 pt-[12vh] text-center"
    >
      <div className="mb-5 grid h-16 w-16 place-items-center rounded-[20px] bg-surface text-3xl shadow-apple">
        {site.emoji}
      </div>
      <h1 className="text-[34px] leading-tight font-semibold tracking-tight sm:text-[40px]">
        Học Văn, theo cách của em.
      </h1>
      <p className="mt-3 max-w-lg text-[17px] leading-relaxed text-text-2">
        Thầy/Cô không đưa bài mẫu, mà đặt câu hỏi gợi mở để em tự phân tích, khám phá và tiến bộ.
      </p>
      <div className="mt-8 grid w-full gap-2 sm:grid-cols-2">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => onPick(s)}
            className="rounded-2xl bg-surface px-4 py-3 text-left text-[14px] text-text shadow-apple transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            {s}
          </button>
        ))}
      </div>
    </motion.div>
  );
}
