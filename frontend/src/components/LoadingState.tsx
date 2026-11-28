interface LoadingStateProps {
  message?: string;
}

export default function LoadingState({
  message = "Loading...",
}: LoadingStateProps) {
  return (
    <div className="content-state loading-state">

      <div className="content-spinner" />

      <h3>
        {message}
      </h3>

      <p>
        Please wait while we load the
        latest information.
      </p>

    </div>
  );
}