
import { useCallback, useEffect, useState } from "react";

import {
  AlertCircle,
  Bell,
  Check,
  CheckCheck,
  Clock3,
  Inbox,
  Package,
  RefreshCw,
  Route,
  Settings,
  Trash2,
  Truck,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";

import {
  deleteMyNotification,
  getMyNotifications,
  markAllMyNotificationsAsRead,
  markMyNotificationAsRead,
  type CustomerNotification,
  type NotificationCategory,
} from "../services/notificationService";


type NotificationFilter = "ALL" | "UNREAD" | "READ";


function getErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            detail?: string;
            message?: string;
          };
        };
      }
    ).response;

    return (
      response?.data?.detail ||
      response?.data?.message ||
      "Something went wrong. Please try again."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}


function formatNotificationDate(dateValue: string): string {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}


function getCategoryIcon(category: NotificationCategory) {
  switch (category) {
    case "ORDER":
      return <Package size={19} />;

    case "DELIVERY":
      return <Truck size={19} />;

    case "ROUTE":
      return <Route size={19} />;

    case "SYSTEM":
      return <Settings size={19} />;

    default:
      return <Bell size={19} />;
  }
}


function getCategoryLabel(category: NotificationCategory): string {
  switch (category) {
    case "ORDER":
      return "Order";

    case "DELIVERY":
      return "Delivery";

    case "ROUTE":
      return "Route";

    case "SYSTEM":
      return "System";

    default:
      return "Notification";
  }
}


export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<
    CustomerNotification[]
  >([]);

  const [activeFilter, setActiveFilter] =
    useState<NotificationFilter>("ALL");

  const [unreadCount, setUnreadCount] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const [processingId, setProcessingId] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState("");


  // -----------------------------------------------------
  // LOAD CUSTOMER NOTIFICATIONS
  // -----------------------------------------------------

  const loadNotifications = useCallback(
    async (showRefreshIndicator = false) => {
      try {
        if (showRefreshIndicator) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        setErrorMessage("");

        const response = await getMyNotifications(false);

        setNotifications(response.notifications);
        setUnreadCount(response.unread_count);
      } catch (error) {
        setErrorMessage(getErrorMessage(error));
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [],
  );


  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);


  // -----------------------------------------------------
  // MARK ONE NOTIFICATION AS READ
  // -----------------------------------------------------

  const handleMarkAsRead = async (
    notification: CustomerNotification,
  ) => {
    if (notification.is_read || processingId) {
      return;
    }

    try {
      setProcessingId(notification.notification_id);
      setErrorMessage("");

      await markMyNotificationAsRead(
        notification.notification_id,
      );

      setNotifications((previous) =>
        previous.map((item) =>
          item.notification_id === notification.notification_id
            ? { ...item, is_read: true }
            : item,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setProcessingId(null);
    }
  };


  // -----------------------------------------------------
  // MARK ALL NOTIFICATIONS AS READ
  // -----------------------------------------------------

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0 || isMarkingAll) {
      return;
    }

    try {
      setIsMarkingAll(true);
      setErrorMessage("");

      await markAllMyNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          is_read: true,
        })),
      );

      setUnreadCount(0);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsMarkingAll(false);
    }
  };


  // -----------------------------------------------------
  // DELETE ONE NOTIFICATION
  // -----------------------------------------------------

  const handleDelete = async (
    notification: CustomerNotification,
  ) => {
    if (processingId) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this notification?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setProcessingId(notification.notification_id);
      setErrorMessage("");

      await deleteMyNotification(
        notification.notification_id,
      );

      setNotifications((previous) =>
        previous.filter(
          (item) =>
            item.notification_id !== notification.notification_id,
        ),
      );

      if (!notification.is_read) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setProcessingId(null);
    }
  };


  // -----------------------------------------------------
  // FILTER NOTIFICATIONS
  // -----------------------------------------------------

  const filteredNotifications = notifications.filter(
    (notification) => {
      if (activeFilter === "UNREAD") {
        return !notification.is_read;
      }

      if (activeFilter === "READ") {
        return notification.is_read;
      }

      return true;
    },
  );


  const readCount = notifications.length - unreadCount;


  // -----------------------------------------------------
  // PAGE UI
  // -----------------------------------------------------

  return (
    <DashboardLayout>
      <div className="page-header notification-page-header">
        <div>
          <span className="eyebrow">CUSTOMER UPDATES</span>

          <h1>Notifications</h1>

          <p>
            Stay informed about your orders and delivery updates.
          </p>
        </div>

        <button
          type="button"
          className="notification-refresh-button"
          onClick={() => void loadNotifications(true)}
          disabled={isLoading || isRefreshing}
          aria-label="Refresh notifications"
        >
          <RefreshCw
            size={17}
            className={isRefreshing ? "notification-spin" : ""}
          />
          Refresh
        </button>
      </div>


      {/* SUMMARY */}

      <div className="notification-summary-grid">
        <div className="notification-summary-card">
          <div className="notification-summary-icon total">
            <Bell size={20} />
          </div>

          <div>
            <span>Total notifications</span>
            <strong>{notifications.length}</strong>
          </div>
        </div>

        <div className="notification-summary-card">
          <div className="notification-summary-icon unread">
            <Inbox size={20} />
          </div>

          <div>
            <span>Unread notifications</span>
            <strong>{unreadCount}</strong>
          </div>
        </div>

        <div className="notification-summary-card">
          <div className="notification-summary-icon read">
            <CheckCheck size={20} />
          </div>

          <div>
            <span>Read notifications</span>
            <strong>{readCount}</strong>
          </div>
        </div>
      </div>


      {/* NOTIFICATION TOOLBAR */}

      <div className="notification-toolbar">
        <div className="notification-filter-group">
          {(
            [
              "ALL",
              "UNREAD",
              "READ",
            ] as NotificationFilter[]
          ).map((filter) => (
            <button
              type="button"
              key={filter}
              className={
                activeFilter === filter
                  ? "notification-filter active"
                  : "notification-filter"
              }
              onClick={() => setActiveFilter(filter)}
            >
              {filter === "ALL"
                ? "All"
                : filter === "UNREAD"
                  ? "Unread"
                  : "Read"}

              {filter === "UNREAD" && (
                <span className="notification-filter-count">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="notification-mark-all-button"
          onClick={() => void handleMarkAllAsRead()}
          disabled={unreadCount === 0 || isMarkingAll}
        >
          <CheckCheck size={16} />

          {isMarkingAll ? "Updating..." : "Mark all as read"}
        </button>
      </div>


      {/* ERROR MESSAGE */}

      {errorMessage && (
        <div className="notification-error" role="alert">
          <AlertCircle size={18} />
          <span>{errorMessage}</span>

          <button
            type="button"
            onClick={() => setErrorMessage("")}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}


      {/* LOADING */}

      {isLoading ? (
        <div className="notification-state">
          <RefreshCw
            size={28}
            className="notification-spin"
          />

          <h3>Loading notifications</h3>

          <p>Please wait while we fetch your updates.</p>
        </div>
      ) : filteredNotifications.length === 0 ? (

        /* EMPTY STATE */

        <div className="notification-empty-state">
          <div className="notification-empty-icon">
            <Bell size={30} />
          </div>

          <h3>
            {notifications.length === 0
              ? "No notifications yet"
              : activeFilter === "UNREAD"
                ? "You're all caught up"
                : "No read notifications"}
          </h3>

          <p>
            {notifications.length === 0
              ? "Your order and delivery updates will appear here when available."
              : activeFilter === "UNREAD"
                ? "You don't have any unread notifications."
                : "Notifications you have read will appear here."}
          </p>

          <button
            type="button"
            className="notification-empty-refresh"
            onClick={() => void loadNotifications(true)}
          >
            <RefreshCw size={16} />
            Refresh notifications
          </button>
        </div>

      ) : (

        /* NOTIFICATION LIST */

        <div className="notification-list">
          {filteredNotifications.map((notification) => (
            <article
              className={
                notification.is_read
                  ? "notification-card is-read"
                  : "notification-card is-unread"
              }
              key={notification.notification_id}
            >
              <div
                className={`notification-icon ${notification.category.toLowerCase()}`}
              >
                {getCategoryIcon(notification.category)}
              </div>

              <div className="notification-content">
                <div className="notification-title-row">
                  <div className="notification-heading">
                    <h3>{notification.title}</h3>

                    {!notification.is_read && (
                      <span className="notification-unread-dot" />
                    )}
                  </div>

                  <span className="notification-category">
                    {getCategoryLabel(notification.category)}
                  </span>
                </div>

                <p>{notification.message}</p>

                <div className="notification-meta">
                  <span>
                    <Clock3 size={14} />

                    {formatNotificationDate(notification.created_at)}
                  </span>

                  {notification.related_order_id && (
                    <span className="notification-order-reference">
                      Order: {notification.related_order_id}
                    </span>
                  )}
                </div>

                <div className="notification-actions">
                  {!notification.is_read && (
                    <button
                      type="button"
                      className="notification-read-button"
                      onClick={() => void handleMarkAsRead(notification)}
                      disabled={
                        processingId === notification.notification_id
                      }
                    >
                      <Check size={15} />
                      Mark as read
                    </button>
                  )}

                  <button
                    type="button"
                    className="notification-delete-button"
                    onClick={() => void handleDelete(notification)}
                    disabled={
                      processingId === notification.notification_id
                    }
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
