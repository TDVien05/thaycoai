export type Role = "user" | "model";

export interface Attachment {
  name: string;
  mimeType: string;
  /** base64, không kèm tiền tố data: */
  data: string;
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  attachments?: Attachment[];
  createdAt: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}
