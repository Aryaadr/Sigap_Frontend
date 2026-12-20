import { theme } from "../../constants/theme";

function StatusBadge({ status }) {
  const config = theme.status[status];

  if (!config) {
    return null;
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${config.color}`}
    >
      {config.label}
    </span>
  );
}

export default StatusBadge;