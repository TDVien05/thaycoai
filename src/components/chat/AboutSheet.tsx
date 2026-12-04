import { Sheet } from "@/components/ui/Sheet";
import { site } from "@/config/site";
import { Logo } from "@/components/ui/Logo";

const steps = [
  { title: "Bắt đầu cuộc trò chuyện", body: "Gõ câu hỏi vào khung chat: hỏi về một tác phẩm, nhờ hướng dẫn lập dàn ý, kiểm tra ngữ pháp, hoặc bất cứ điều gì về Ngữ Văn." },
  { title: "Đính kèm tài liệu", body: "Bấm biểu tượng kẹp ghim để tải ảnh (đề bài, trang sách...) hoặc tệp PDF. Thầy/Cô sẽ đọc và hỗ trợ dựa trên tài liệu đó." },
  { title: "Tương tác hiệu quả", body: "Thầy/Cô sẽ đặt câu hỏi để dẫn dắt. Em hãy trả lời chân thành và chi tiết, đó là cách học tốt nhất." },
  { title: "Quản lý lịch sử", body: "Các cuộc trò chuyện được lưu ở thanh bên trái trên trình duyệt của em. Em có thể mở lại hoặc bắt đầu cuộc mới bất cứ lúc nào." },
];

export function AboutSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Giới thiệu & Hướng dẫn">
      <section className="space-y-3">
        <div className="flex items-center gap-3">
          <Logo size={48} className="rounded-[12px]" />
          <h3 className="text-[22px] font-semibold tracking-tight">{site.name}</h3>
        </div>
        <p className="text-[15px] leading-relaxed text-text-2">{site.description}</p>
        <p className="text-[15px] leading-relaxed text-text-2">
          Triết lý cốt lõi: <span className="font-medium text-text">kiến tạo năng lực ngôn ngữ và tư duy phản biện</span>.
        </p>
      </section>

      <ol className="mt-6 space-y-3">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4 rounded-2xl bg-fill/60 p-4">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-[13px] font-semibold text-white">
              {i + 1}
            </span>
            <div>
              <p className="text-[15px] font-semibold">{s.title}</p>
              <p className="mt-0.5 text-[14px] leading-relaxed text-text-2">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-center text-[12px] text-text-3">{site.credit}</p>
    </Sheet>
  );
}
