import Card from "../ui/Card";

function StatisticCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "text-blue-600",
  iconBackground = "bg-blue-100",
}) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>

          <h2 className="mt-2 text-3xl font-bold text-gray-900">{value}</h2>

          {description && (
            <p className="mt-2 text-xs text-gray-500">{description}</p>
          )}
        </div>

        <div className={`rounded-xl p-3 ${iconBackground}`}>
          {Icon && <Icon size={24} className={iconColor} />}
        </div>
      </div>
    </Card>
  );
}

export default StatisticCard;
