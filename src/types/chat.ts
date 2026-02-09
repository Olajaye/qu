// components/chat.ts
export interface User {
  id: string;
  name: string;
  avatar?: string;
}

export interface Message {
  id: string;
  text: string;
  sender_id: string;
  sender_name: string;
  sender_avatar?: string;
  recipient_id: string;
  conversation_id: string;
  created_date: string;
  is_read: boolean;
  status?: 'sending' | 'sent' | 'failed';
  attachment_url?: string;
}

export interface Conversation {
  id: string;
  participant_1_id: string;
  participant_1_name: string;
  participant_1_avatar?: string;
  participant_2_id: string;
  participant_2_name: string;
  participant_2_avatar?: string;
  last_message_text?: string;
  last_message_time?: string;
}

export interface Order {
  id: string;
  service_title: string;
  amount: number;
  status: string;
}