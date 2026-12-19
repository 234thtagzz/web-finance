export type CategoryType = "income" | "expense";

export type TransactionSortBy = "date" | "amount" | "created_at";

export type SortDirection = "asc" | "desc";

export interface Category {
  id: number;
  name: string;
  type: CategoryType;
  created_at: string | null;
  updated_at: string | null;
}

export interface Transaction {
  id: number;
  category_id: number;
  amount: string;
  description: string | null;
  date: string;
  category: Category;
  created_at: string | null;
  updated_at: string | null;
}

export interface PaginationMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
}

export interface PaginationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface CategoryListResponse {
  message: string;
  data: Category[];
  meta: PaginationMeta;
  links: PaginationLinks;
}

export interface TransactionListResponse {
  message: string;
  data: Transaction[];
  meta: PaginationMeta;
  links: PaginationLinks;
}

export interface CategoryResponse {
  message: string;
  data: Category;
}

export interface TransactionResponse {
  message: string;
  data: Transaction;
}

export interface CategoryPayload {
  name: string;
  type: CategoryType;
}

export interface TransactionPayload {
  category_id: number;
  amount: string;
  description: string | null;
  date: string;
}

export interface CategoryQuery {
  type?: CategoryType;
  page?: number;
  per_page?: number;
}

export interface TransactionFilters {
  search: string;
  categoryId: number | null;
  type: CategoryType | null;
  startDate: string;
  endDate: string;
  month: string;
  year: string;
  sortBy: TransactionSortBy;
  sortDirection: SortDirection;
  page: number;
  perPage: number;
}
