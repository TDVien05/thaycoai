"use client";

import dynamic from "next/dynamic";

// Giao diện chat dùng localStorage nên chỉ render phía client.
export const ClientChat = dynamic(() => import("./ChatApp").then((m) => m.ChatApp), {
  ssr: false,
  loading: () => <div className="h-full bg-bg" />,
});
