export const CATEGORY_NAME_MIN_LENGTH = 2;
export const CATEGORY_NAME_MAX_LENGTH = 50;
export const TRANSACTION_DESCRIPTION_MAX_LENGTH = 255;
export const TRANSACTION_AMOUNT_PATTERN = /^\d{1,13}(\.\d{1,2})?$/;
export const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface CategoryFormValues {
  name: string;
  type: string;
}

export type CategoryFieldErrors = Partial<Record<"name" | "type", string>>;

export interface TransactionFormValues {
  categoryId: string;
  amount: string;
  description: string;
  date: string;
}

export type TransactionFieldErrors = Partial<
  Record<"category_id" | "amount" | "description" | "date", string>
>;

export function validateCategoryName(value: string): string | undefined {
  const name = value.trim();

  if (name.length === 0) {
    return "Nama kategori wajib diisi.";
  }

  if (name.length < CATEGORY_NAME_MIN_LENGTH) {
    return `Nama kategori minimal ${CATEGORY_NAME_MIN_LENGTH} karakter.`;
  }

  if (name.length > CATEGORY_NAME_MAX_LENGTH) {
    return `Nama kategori maksimal ${CATEGORY_NAME_MAX_LENGTH} karakter.`;
  }

  return undefined;
}

export function validateCategoryType(value: string): string | undefined {
  if (value !== "income" && value !== "expense") {
    return "Tipe kategori wajib dipilih.";
  }

  return undefined;
}

export function validateCategoryForm(values: CategoryFormValues): CategoryFieldErrors {
  const errors: CategoryFieldErrors = {};
  const nameError = validateCategoryName(values.name);
  const typeError = validateCategoryType(values.type);

  if (nameError) {
    errors.name = nameError;
  }

  if (typeError) {
    errors.type = typeError;
  }

  return errors;
}

export function isValidIsoDate(value: string): boolean {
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

export function validateTransactionAmount(value: string): string | undefined {
  const amount = value.trim();

  if (amount.length === 0) {
    return "Jumlah wajib diisi.";
  }

  if (!TRANSACTION_AMOUNT_PATTERN.test(amount)) {
    return "Jumlah harus berupa angka positif dengan maksimal dua angka desimal.";
  }

  if (/^0+(\.0{1,2})?$/.test(amount)) {
    return "Jumlah harus lebih besar dari 0.";
  }

  return undefined;
}

export function validateTransactionDescription(value: string): string | undefined {
  if (value.trim().length > TRANSACTION_DESCRIPTION_MAX_LENGTH) {
    return `Deskripsi maksimal ${TRANSACTION_DESCRIPTION_MAX_LENGTH} karakter.`;
  }

  return undefined;
}

export function validateTransactionDate(value: string): string | undefined {
  if (value.length === 0) {
    return "Tanggal wajib diisi.";
  }

  if (!isValidIsoDate(value)) {
    return "Tanggal tidak valid.";
  }

  return undefined;
}

export function validateTransactionForm(
  values: TransactionFormValues,
): TransactionFieldErrors {
  const errors: TransactionFieldErrors = {};

  if (!/^[1-9]\d*$/.test(values.categoryId)) {
    errors.category_id = "Kategori wajib dipilih.";
  }

  const amountError = validateTransactionAmount(values.amount);

  if (amountError) {
    errors.amount = amountError;
  }

  const descriptionError = validateTransactionDescription(values.description);

  if (descriptionError) {
    errors.description = descriptionError;
  }

  const dateError = validateTransactionDate(values.date);

  if (dateError) {
    errors.date = dateError;
  }

  return errors;
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some((value) => typeof value === "string" && value.length > 0);
}
