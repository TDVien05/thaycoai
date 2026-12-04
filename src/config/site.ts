/** Thông tin thương hiệu — sửa tại đây để đổi tên, mô tả, phần ghi công. */
export const site = {
  name: "Thầy Cô AI",
  emoji: "📚",
  tagline: "Trợ lý học Ngữ Văn theo phương pháp gợi mở",
  description:
    "Trợ lý học tập Ngữ Văn cho học sinh Việt Nam theo Chương trình GDPT 2018: không đưa bài mẫu, mà đặt câu hỏi gợi mở để em tự phân tích và tiến bộ.",
  credit: "Phát triển bởi: (điền tên tác giả / đơn vị của bạn)",
  model: process.env.NEXT_PUBLIC_MODEL_LABEL ?? "Gemini",
};
