const AMOUNT_PATTERN = /^(\d+)(?:\.(\d{1,2}))?$/;

export function formatAmount(amount: string): string {
  const value = amount.trim();
  const match = AMOUNT_PATTERN.exec(value);

  if (!match) {
    return `Rp ${value}`;
  }

  const integerPart = match[1].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const fractionPart = (match[2] ?? "").padEnd(2, "0");

  return `Rp ${integerPart},${fractionPart}`;
}

export function formatSignedAmount(amount: string, type: "income" | "expense"): string {
  const sign = type === "income" ? "+" : "-";
  return `${sign}${formatAmount(amount)}`;
}

export function formatTransactionDate(value: string): string {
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

export function todayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
