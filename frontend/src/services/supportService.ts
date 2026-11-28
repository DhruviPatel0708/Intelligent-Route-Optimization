import api from "./api";

export type SupportStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED";

export type SupportCategory =
  | "ORDER_ISSUE"
  | "DELIVERY_ISSUE"
  | "PAYMENT_ISSUE"
  | "ACCOUNT_ISSUE"
  | "TECHNICAL_ISSUE"
  | "OTHER";

export interface SupportTicket {
  ticket_id: string;
  user_id: string;
  customer_name: string;
  customer_email: string;
  subject: string;
  category: SupportCategory;
  description: string;
  order_id: string | null;
  status: SupportStatus;
  admin_response: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupportTicketCreate {
  subject: string;
  category: SupportCategory;
  description: string;
  order_id?: string;
}

export const getMySupportTickets = async (): Promise<SupportTicket[]> => {
  const response = await api.get("/api/support/tickets");
  return response.data.data;
};

export const createSupportTicket = async (
  data: SupportTicketCreate,
): Promise<SupportTicket> => {
  const response = await api.post("/api/support/tickets", data);
  return response.data.data;
};