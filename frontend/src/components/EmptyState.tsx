import type {
  ReactNode,
} from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  message: string;
  action?: ReactNode;
}

export default function EmptyState({
  icon,
  title,
  message,
  action,
}: EmptyStateProps) {
  return (
    <div className="content-state empty-state">

      {icon && (
        <div className="empty-state-icon">
          {icon}
        </div>
      )}

      <h3>
        {title}
      </h3>

      <p>
        {message}
      </p>

      {action && (
        <div className="empty-state-action">
          {action}
        </div>
      )}

    </div>
  );
}