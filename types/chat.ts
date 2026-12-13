export interface ClientProfile {
  id: string;
  name: string;
  email: string;
  mobile_number: string;
  company_name: string;
  designation: string;
  last_seen_at: string;
  created_at?: string;
}

export interface ChatMessage {
  id: string;
  client_id: string;
  sender_role: "client" | "admin";
  sender_id: string;
  body: string;
  read_by_admin: boolean;
  read_by_client: boolean;
  created_at: string;
}

export function formatMessageTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function isClientOnline(lastSeenAt?: string | null): boolean {
  if (!lastSeenAt) return false;
  const diffMs = Date.now() - new Date(lastSeenAt).getTime();
  return diffMs >= 0 && diffMs <= 90_000;
}