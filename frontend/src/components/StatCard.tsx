import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  danger?: boolean;
  onClick?: () => void;
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  danger = false,
  onClick,
}: StatCardProps) {
  return (
    <div
      className={`stat-card ${danger ? "stat-card-danger" : ""} ${
        onClick ? "stat-card-clickable" : ""
      }`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(event) => {
        if (onClick && (event.key === "Enter" || event.key === " ")) {
          onClick();
        }
      }}
    >
      <div className="stat-card-top">
        <div className="stat-card-icon">
          {icon}
        </div>
      </div>

      <div className="stat-card-content">
        <p className="stat-card-title">{title}</p>
        <h3 className="stat-card-value">{value}</h3>

        {subtitle && (
          <p className="stat-card-subtitle">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}