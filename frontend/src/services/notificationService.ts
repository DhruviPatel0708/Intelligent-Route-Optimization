
import api from "./api";

// =====================================================
// TYPES
// =====================================================

export type NotificationCategory =
  | "ORDER"
  | "DELIVERY"
  | "ROUTE"
  | "SYSTEM";

export interface CustomerNotification {
  notification_id: string;
  user_id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  related_order_id: string | null;
  is_read: boolean;
  created_at: string;
}

export interface NotificationListResponse {
  success: boolean;
  count: number;
  unread_count: number;
  notifications: CustomerNotification[];
}

export interface UnreadCountResponse {
  success: boolean;
  unread_count: number;
}

export interface NotificationActionResponse {
  success: boolean;
  message: string;
  updated_count?: number;
  deleted_count?: number;
}

// =====================================================
// GET CUSTOMER NOTIFICATIONS
// =====================================================

export async function getMyNotifications(
  unreadOnly: boolean = false,
): Promise<NotificationListResponse> {
  const response = await api.get<NotificationListResponse>(
    "/api/notifications",
    {
      params: {
        unread_only: unreadOnly,
      },
    },
  );

  return response.data;
}

// =====================================================
// GET UNREAD NOTIFICATION COUNT
// =====================================================

export async function getMyUnreadNotificationCount(): Promise<number> {
  const response = await api.get<UnreadCountResponse>(
    "/api/notifications/unread-count",
  );

  return response.data.unread_count;
}

// =====================================================
// MARK ONE NOTIFICATION AS READ
// =====================================================

export async function markMyNotificationAsRead(
  notificationId: string,
): Promise<NotificationActionResponse> {
  const response = await api.patch<NotificationActionResponse>(
    `/api/notifications/${encodeURIComponent(notificationId)}/read`,
  );

  return response.data;
}

// =====================================================
// MARK ALL NOTIFICATIONS AS READ
// =====================================================

export async function markAllMyNotificationsAsRead(): Promise<NotificationActionResponse> {
  const response = await api.patch<NotificationActionResponse>(
    "/api/notifications/read-all",
  );

  return response.data;
}

// =====================================================
// DELETE ONE NOTIFICATION
// =====================================================

export async function deleteMyNotification(
  notificationId: string,
): Promise<NotificationActionResponse> {
  const response = await api.delete<NotificationActionResponse>(
    `/api/notifications/${encodeURIComponent(notificationId)}`,
  );

  return response.data;
}

// =====================================================
// DELETE ALL CUSTOMER NOTIFICATIONS
// =====================================================

export async function deleteAllMyNotifications(): Promise<NotificationActionResponse> {
  const response = await api.delete<NotificationActionResponse>(
    "/api/notifications",
  );

  return response.data;
}
