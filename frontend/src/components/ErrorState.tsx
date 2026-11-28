import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  message?: string;

  actionLabel?: string;
  onAction?: () => void;

  onRetry?: () => void | Promise<void>;
}

export default function ErrorState({
  title = "Something went wrong",
  message = "We were unable to complete this request.",
  actionLabel = "Try again",
  onAction,
  onRetry,
}: ErrorStateProps) {
  const handleRetry = () => {
    if (onRetry) {
      void onRetry();
      return;
    }

    onAction?.();
  };

  const hasAction = Boolean(onRetry || onAction);

  return (
    <div className="state-card error-state">
      <div className="state-icon error-state-icon">
        <AlertCircle size={24} />
      </div>

      <div className="state-content">
        <h3>{title}</h3>
        <p>{message}</p>

        {hasAction && (
          <button
            type="button"
            className="secondary-button"
            onClick={handleRetry}
          >
            <RefreshCw size={16} />
            {onRetry ? "Try again" : actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}