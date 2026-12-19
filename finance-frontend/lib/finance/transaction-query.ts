import type {
  CategoryType,
  SortDirection,
  TransactionFilters,
  TransactionSortBy,
} from "../../types/finance";

export const DEFAULT_PER_PAGE = 15;
export const MAX_PER_PAGE = 100;
export const DEFAULT_SORT_BY: TransactionSortBy = "date";
export const DEFAULT_SORT_DIRECTION: SortDirection = "desc";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const SORT_FIELDS: TransactionSortBy[] = ["date", "amount", "created_at"];
const SORT_DIRECTIONS: SortDirection[] = ["asc", "desc"];
const TYPES: CategoryType[] = ["income", "expense"];

function isIsoCalendarDate(value: string): boolean {
  if (!ISO_DATE.test(value)) {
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

function firstValue(params: URLSearchParams, key: string): string {
  return (params.get(key) ?? "").trim();
}

function parsePositiveInt(value: string, fallback: number): number {
  if (!/^\d+$/.test(value)) {
    return fallback;
  }

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return fallback;
  }

  return parsed;
}

function parseCategoryId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const parsed = Number(value);

  return Number.isSafeInteger(parsed) ? parsed : null;
}

function parseType(value: string): CategoryType | null {
  return TYPES.includes(value as CategoryType) ? (value as CategoryType) : null;
}

function parseSortBy(value: string): TransactionSortBy {
  return SORT_FIELDS.includes(value as TransactionSortBy)
    ? (value as TransactionSortBy)
    : DEFAULT_SORT_BY;
}

function parseSortDirection(value: string): SortDirection {
  return SORT_DIRECTIONS.includes(value as SortDirection)
    ? (value as SortDirection)
    : DEFAULT_SORT_DIRECTION;
}

export function parseTransactionFilters(search: string): TransactionFilters {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);

  const startDate = firstValue(params, "start_date");
  const endDate = firstValue(params, "end_date");
  const month = firstValue(params, "month");
  const year = firstValue(params, "year");
  const perPageRaw = parsePositiveInt(firstValue(params, "per_page"), DEFAULT_PER_PAGE);

  return {
    search: firstValue(params, "search").slice(0, 100),
    categoryId: parseCategoryId(firstValue(params, "category_id")),
    type: parseType(firstValue(params, "type")),
    startDate: isIsoCalendarDate(startDate) ? startDate : "",
    endDate: isIsoCalendarDate(endDate) ? endDate : "",
    month: ISO_MONTH.test(month) ? month : "",
    year: /^(19|20)\d{2}$/.test(year) || /^2100$/.test(year) ? year : "",
    sortBy: parseSortBy(firstValue(params, "sort_by")),
    sortDirection: parseSortDirection(firstValue(params, "sort_direction")),
    page: parsePositiveInt(firstValue(params, "page"), 1),
    perPage: Math.min(perPageRaw, MAX_PER_PAGE),
  };
}

export function serializeTransactionFilters(filters: TransactionFilters): string {
  return new URLSearchParams(buildTransactionQueryParams(filters)).toString();
}

export function buildTransactionQueryParams(filters: TransactionFilters): Record<string, string> {
  const params: Record<string, string> = {};
  const search = filters.search.trim();

  if (search.length > 0) {
    params.search = search.slice(0, 100);
  }

  if (filters.categoryId !== null) {
    params.category_id = String(filters.categoryId);
  }

  if (filters.type !== null) {
    params.type = filters.type;
  }

  if (isIsoCalendarDate(filters.startDate)) {
    params.start_date = filters.startDate;
  }

  if (isIsoCalendarDate(filters.endDate)) {
    params.end_date = filters.endDate;
  }

  if (ISO_MONTH.test(filters.month)) {
    params.month = filters.month;
  }

  if (/^(19|20)\d{2}$/.test(filters.year) || filters.year === "2100") {
    params.year = filters.year;
  }

  if (filters.sortBy !== DEFAULT_SORT_BY) {
    params.sort_by = filters.sortBy;
  }

  if (filters.sortDirection !== DEFAULT_SORT_DIRECTION) {
    params.sort_direction = filters.sortDirection;
  }

  if (filters.page > 1) {
    params.page = String(filters.page);
  }

  if (filters.perPage !== DEFAULT_PER_PAGE && filters.perPage <= MAX_PER_PAGE) {
    params.per_page = String(filters.perPage);
  }

  return params;
}

export function hasActiveTransactionFilters(filters: TransactionFilters): boolean {
  return (
    filters.search.trim().length > 0 ||
    filters.categoryId !== null ||
    filters.type !== null ||
    filters.startDate.length > 0 ||
    filters.endDate.length > 0 ||
    filters.month.length > 0 ||
    filters.year.length > 0
  );
}

export function defaultTransactionFilters(): TransactionFilters {
  return {
    search: "",
    categoryId: null,
    type: null,
    startDate: "",
    endDate: "",
    month: "",
    year: "",
    sortBy: DEFAULT_SORT_BY,
    sortDirection: DEFAULT_SORT_DIRECTION,
    page: 1,
    perPage: DEFAULT_PER_PAGE,
  };
}
