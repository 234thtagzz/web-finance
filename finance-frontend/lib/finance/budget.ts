import type {
  Budget,
  BudgetCategoryStatus,
  BudgetPeriod,
  BudgetPeriodStatus,
  DailySpendingStatus,
} from "../../types/finance";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function formatCalendarDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return value;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export const BUDGET_PERIOD_NAME_MIN_LENGTH = 2;
export const BUDGET_PERIOD_NAME_MAX_LENGTH = 100;
export const BUDGET_AMOUNT_PATTERN = /^\d{1,13}(\.\d{1,2})?$/;
export const BUDGET_THRESHOLD_PATTERN = /^\d{1,3}(\.\d{1,2})?$/;
export const DEFAULT_ALERT_THRESHOLD = "80";

export const PERIOD_STATUS_LABELS: Record<BudgetPeriodStatus, string> = {
  draft: "Draf",
  active: "Aktif",
  completed: "Selesai",
};

export const CATEGORY_STATUS_LABELS: Record<BudgetCategoryStatus, string> = {
  safe: "Aman",
  near_limit: "Mendekati batas",
  exceeded: "Melebihi anggaran",
  unallocated: "Tanpa alokasi",
};

export const DAILY_STATUS_LABELS: Record<DailySpendingStatus, string> = {
  available: "Tersedia",
  deficit: "Defisit",
  no_funds: "Dana habis",
  period_ended: "Periode berakhir",
};

export const REVISION_ACTION_LABELS: Record<string, string> = {
  created: "Ditambahkan",
  updated: "Diperbarui",
  deleted: "Dihapus",
};

export interface BudgetPeriodFormValues {
  name: string;
  startDate: string;
  endDate: string;
  initialAmount: string;
}

export type BudgetPeriodFormField = "name" | "start_date" | "end_date" | "initial_amount";

export type BudgetPeriodFormErrors = Partial<Record<BudgetPeriodFormField, string>>;

export interface BudgetAllocationFormValues {
  categoryId: string;
  plannedAmount: string;
  alertThreshold: string;
}

export type BudgetAllocationFormField =
  | "category_id"
  | "planned_amount"
  | "alert_threshold";

export type BudgetAllocationFormErrors = Partial<
  Record<BudgetAllocationFormField, string>
>;

export interface BudgetAllocationValidationContext {
  requireCategory: boolean;
  maxPlannedCents: number;
}

export function parseAmountToCents(value: string): number | null {
  const trimmed = value.trim();

  if (!BUDGET_AMOUNT_PATTERN.test(trimmed)) {
    return null;
  }

  const [whole, fraction = ""] = trimmed.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));

  return Number.isSafeInteger(cents) ? cents : null;
}

export function formatCentsToAmount(cents: number): string {
  const rounded = Math.trunc(cents);
  const sign = rounded < 0 ? "-" : "";
  const absolute = Math.abs(rounded);
  const whole = Math.floor(absolute / 100);
  const fraction = String(absolute % 100).padStart(2, "0");

  return `${sign}${whole}.${fraction}`;
}

export function formatBudgetCurrency(amount: string): string {
  const value = amount.trim();
  const match = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(value);

  if (!match) {
    return `Rp ${value}`;
  }

  const [, sign, whole, fraction = ""] = match;
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const decimals = fraction.padEnd(2, "0");

  return `${sign}Rp ${grouped},${decimals}`;
}

export function formatPeriodDateRange(startDate: string, endDate: string): string {
  return `${formatCalendarDate(startDate)} – ${formatCalendarDate(endDate)}`;
}

export function formatTimestamp(value: string | null): string {
  if (!value) {
    return "–";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function validateBudgetPeriodName(value: string): string | undefined {
  const name = value.trim();

  if (name.length === 0) {
    return "Nama periode wajib diisi.";
  }

  if (name.length < BUDGET_PERIOD_NAME_MIN_LENGTH) {
    return `Nama periode minimal ${BUDGET_PERIOD_NAME_MIN_LENGTH} karakter.`;
  }

  if (name.length > BUDGET_PERIOD_NAME_MAX_LENGTH) {
    return `Nama periode maksimal ${BUDGET_PERIOD_NAME_MAX_LENGTH} karakter.`;
  }

  return undefined;
}

export function validateBudgetPeriodForm(
  values: BudgetPeriodFormValues,
): BudgetPeriodFormErrors {
  const errors: BudgetPeriodFormErrors = {};
  const nameError = validateBudgetPeriodName(values.name);

  if (nameError) {
    errors.name = nameError;
  }

  const startDate = values.startDate.trim();
  const endDate = values.endDate.trim();

  if (startDate.length === 0) {
    errors.start_date = "Tanggal mulai wajib diisi.";
  } else if (!isValidIsoDate(startDate)) {
    errors.start_date = "Tanggal mulai tidak valid.";
  }

  if (endDate.length === 0) {
    errors.end_date = "Tanggal selesai wajib diisi.";
  } else if (!isValidIsoDate(endDate)) {
    errors.end_date = "Tanggal selesai tidak valid.";
  } else if (isValidIsoDate(startDate) && endDate < startDate) {
    errors.end_date = "Tanggal selesai tidak boleh lebih awal dari tanggal mulai.";
  }

  const initialAmount = values.initialAmount.trim();

  if (initialAmount.length === 0) {
    errors.initial_amount = "Dana awal wajib diisi.";
  } else if (!BUDGET_AMOUNT_PATTERN.test(initialAmount)) {
    errors.initial_amount =
      "Dana awal harus berupa angka non-negatif dengan maksimal dua angka desimal.";
  }

  return errors;
}

export function validateThreshold(value: string): string | undefined {
  const threshold = value.trim();

  if (threshold.length === 0) {
    return undefined;
  }

  if (!BUDGET_THRESHOLD_PATTERN.test(threshold)) {
    return "Ambang peringatan harus berupa angka antara 1 dan 100.";
  }

  const [whole, fraction = ""] = threshold.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));

  if (!Number.isSafeInteger(cents) || cents < 100 || cents > 10000) {
    return "Ambang peringatan harus di antara 1 dan 100.";
  }

  return undefined;
}

export function validateBudgetAllocationForm(
  values: BudgetAllocationFormValues,
  context: BudgetAllocationValidationContext,
): BudgetAllocationFormErrors {
  const errors: BudgetAllocationFormErrors = {};

  if (context.requireCategory && !/^[1-9]\d*$/.test(values.categoryId)) {
    errors.category_id = "Kategori wajib dipilih.";
  }

  const plannedAmount = values.plannedAmount.trim();
  const plannedCents =
    plannedAmount.length > 0 ? parseAmountToCents(plannedAmount) : null;

  if (plannedAmount.length === 0) {
    errors.planned_amount = "Jumlah rencana wajib diisi.";
  } else if (plannedCents === null) {
    errors.planned_amount =
      "Jumlah rencana harus berupa angka non-negatif dengan maksimal dua angka desimal.";
  } else if (plannedCents > context.maxPlannedCents) {
    errors.planned_amount = `Total alokasi melebihi dana awal periode. Sisa yang dapat dialokasikan: ${formatBudgetCurrency(formatCentsToAmount(Math.max(0, context.maxPlannedCents)))}.`;
  }

  const thresholdError = validateThreshold(values.alertThreshold);

  if (thresholdError) {
    errors.alert_threshold = thresholdError;
  }

  return errors;
}

export function totalPlannedCents(budgets: Array<Pick<Budget, "planned_amount">>): number {
  return budgets.reduce(
    (total, budget) => total + (parseAmountToCents(budget.planned_amount) ?? 0),
    0,
  );
}

export function remainingAllocationCents(
  initialAmount: string,
  budgets: Array<Pick<Budget, "planned_amount">>,
): number {
  const initialCents = parseAmountToCents(initialAmount) ?? 0;

  return initialCents - totalPlannedCents(budgets);
}

export function isPeriodEditable(status: BudgetPeriodStatus): boolean {
  return status === "draft";
}

export function areBudgetsMutable(status: BudgetPeriodStatus): boolean {
  return status !== "completed";
}

export function isAmountNegative(amount: string): boolean {
  const parsed = Number(amount);
  return Number.isFinite(parsed) && parsed < 0;
}

export function clampPercentage(value: string | null | undefined): number {
  if (value === null || value === undefined) {
    return 0;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return 0;
  }

  return Math.min(100, Math.max(0, parsed));
}

export function formatUtilization(value: string | null | undefined): string {
  if (value === null || value === undefined || value.length === 0) {
    return "–";
  }

  return `${value.replace(".", ",")}%`;
}

export function normalizeThresholdForPayload(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function getPeriodStatusLabel(status: BudgetPeriodStatus): string {
  return PERIOD_STATUS_LABELS[status];
}

export function getCategoryStatusLabel(status: BudgetCategoryStatus): string {
  return CATEGORY_STATUS_LABELS[status];
}

export function getDailyStatusLabel(status: DailySpendingStatus): string {
  return DAILY_STATUS_LABELS[status];
}

export function sortBudgetPeriods(periods: BudgetPeriod[]): BudgetPeriod[] {
  return [...periods].sort((left, right) => {
    if (left.start_date === right.start_date) {
      return right.id - left.id;
    }

    return right.start_date.localeCompare(left.start_date);
  });
}

export function filterBudgetPeriodsByStatus(
  periods: BudgetPeriod[],
  status: BudgetPeriodStatus | "all",
): BudgetPeriod[] {
  if (status === "all") {
    return periods;
  }

  return periods.filter((period) => period.status === status);
}

export function countPeriodsByStatus(
  periods: BudgetPeriod[],
): Record<BudgetPeriodStatus | "all", number> {
  return periods.reduce(
    (counts, period) => {
      counts.all += 1;
      counts[period.status] += 1;
      return counts;
    },
    { all: 0, draft: 0, active: 0, completed: 0 },
  );
}
