# Thầy Cô AI — trợ lý học Ngữ Văn (giao diện phong cách Apple)

Ứng dụng chat AI hỗ trợ học sinh học Ngữ Văn theo phương pháp **gợi mở** (không đưa bài mẫu),
dựng lại bố cục và tính năng của một trang tham khảo, với giao diện theo phong cách Apple:
font hệ thống SF, nhiều khoảng trắng, kính mờ, bo góc lớn, chuyển động lò xo nhẹ, tự đổi sáng/tối.

## Công nghệ

| Phần | Lựa chọn | Lý do |
| --- | --- | --- |
| Framework | **Next.js 16** (App Router) + **TypeScript** | Một repo cho cả giao diện và API; deploy Vercel 1 lệnh |
| Style | **Tailwind CSS v4** | Viết nhanh, token màu Apple khai báo 1 chỗ trong `globals.css` |
| Chuyển động | **Motion** (`motion/react`, tên mới của Framer Motion) | Hiệu ứng lò xo kiểu iOS |
| Icon | **lucide-react** | Nét mảnh, gần SF Symbols |
| AI | **OpenRouter** (mặc định `google/gemini-2.5-flash`, đổi được trong `.env.local`) gọi qua **API route phía server** | Một khóa dùng được hàng trăm mô hình; khóa không lộ ra trình duyệt |
| Markdown | react-markdown + remark-gfm | Hiển thị câu trả lời có định dạng |

## Chạy thử

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
# điền OPENROUTER_API_KEY (lấy tại https://openrouter.ai/keys), có thể đổi OPENROUTER_MODEL
npm run dev
```

Mở http://localhost:3000

## Cấu trúc

```
src/
  app/
    layout.tsx            # font, metadata, theme color
    page.tsx              # trang chính
    globals.css           # design tokens Apple (sáng/tối) + style Markdown
    api/chat/route.ts     # gọi OpenRouter, stream câu trả lời
  components/
    ui/                   # Button (pill), Glass (kính mờ), Sheet (hộp thoại)
    chat/                 # ChatApp, Sidebar, MessageBubble, Composer, AboutSheet, EmptyState
  config/site.ts          # tên, mô tả, phần ghi công — sửa tại đây
  lib/
    system-prompt.ts      # lời nhắc hệ thống "Thầy/Cô" + lời chào
    storage.ts            # lưu lịch sử chat vào localStorage
```

## Tính năng

- Chat stream theo thời gian thực, hiển thị Markdown
- Đính kèm ảnh / PDF (tối đa 8 MB mỗi tệp) gửi kèm cho mô hình
- Lịch sử nhiều cuộc trò chuyện ở thanh bên (lưu trên trình duyệt), tạo mới / xóa
- Hộp thoại "Giới thiệu & Hướng dẫn"
- Responsive: thanh bên dạng ngăn kéo trên điện thoại

## Deploy

Đẩy lên GitHub rồi import vào Vercel, thêm biến môi trường `OPENROUTER_API_KEY` (và `OPENROUTER_MODEL` nếu muốn).

> Ghi chú: tệp đính kèm không được lưu vào lịch sử (để tránh đầy localStorage), nên khi mở lại cuộc trò chuyện cũ, mô hình chỉ còn thấy phần chữ.
