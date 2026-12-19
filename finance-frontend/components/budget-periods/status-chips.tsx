import {
  CATEGORY_STATUS_LABELS,
  DAILY_STATUS_LABELS,
  PERIOD_STATUS_LABELS,
} from "@/lib/finance/budget";
import type {
  BudgetCategoryStatus,
  BudgetPeriodStatus,
  DailySpendingStatus,
} from "@/types/finance";

const PERIOD_STATUS_CLASSES: Record<BudgetPeriodStatus, string> = {
  draft: "bg-accent-blue",
  active: "bg-accent-green",
  completed: "bg-surface",
};

const CATEGORY_STATUS_CLASSES: Record<BudgetCategoryStatus, string> = {
  safe: "bg-accent-green",
  near_limit: "bg-primary",
  exceeded: "bg-danger-soft text-danger",
  unallocated: "bg-accent-pink",
};

const DAILY_STATUS_CLASSES: Record<DailySpendingStatus, string> = {
  available: "bg-accent-green",
  deficit: "bg-danger-soft text-danger",
  no_funds: "bg-primary",
  period_ended: "bg-surface",
};

export function PeriodStatusChip({ status }: { status: BudgetPeriodStatus }) {
  return (
    <span className={`neo-chip ${PERIOD_STATUS_CLASSES[status]}`}>
      {PERIOD_STATUS_LABELS[status]}
    </span>
  );
}

export function CategoryStatusChip({ status }: { status: BudgetCategoryStatus }) {
  return (
    <span className={`neo-chip ${CATEGORY_STATUS_CLASSES[status]}`}>
      {CATEGORY_STATUS_LABELS[status]}
    </span>
  );
}

export function DailyStatusChip({ status }: { status: DailySpendingStatus }) {
  return (
    <span className={`neo-chip ${DAILY_STATUS_CLASSES[status]}`}>
      {DAILY_STATUS_LABELS[status]}
    </span>
  );
}
