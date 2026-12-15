import {
  CheckCircle2,
  Clock,
  Target,
  ListTodo,
} from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: "activities" | "completed" | "time" | "goals";
}

const icons = {
  activities: ListTodo,
  completed: CheckCircle2,
  time: Clock,
  goals: Target,
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
}: StatCardProps) {
  const Icon = icons[icon];

  return (
    <div className="stat-card">
      <div className={`stat-icon ${icon}`}>
        <Icon size={21} />
      </div>

      <p className="stat-title">{title}</p>
      <h2>{value}</h2>
      <p className="stat-subtitle">{subtitle}</p>
    </div>
  );
}