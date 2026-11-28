interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({
  status,
}: StatusBadgeProps) {
  const normalized =
    status
      .replace(/_/g, " ")
      .toLowerCase();

  const className =
    status.toLowerCase().replace(
      /_/g,
      "-"
    );

  return (
    <span
      className={`status-badge status-${className}`}
    >
      <span className="status-dot" />

      {normalized
        .split(" ")
        .map(
          (word) =>
            word.charAt(0).toUpperCase() +
            word.slice(1)
        )
        .join(" ")}
    </span>
  );
}