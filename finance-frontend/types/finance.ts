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

export type BudgetPeriodStatus = "draft" | "active" | "completed";

export type BudgetPeriodSortBy = "start_date" | "end_date" | "created_at";

export type BudgetCategoryStatus = "safe" | "near_limit" | "exceeded" | "unallocated";

export type DailySpendingStatus = "available" | "deficit" | "no_funds" | "period_ended";

export type RecommendationDataSource = "ai" | "historical" | "estimate";

export type RecommendationConfidence = "high" | "medium" | "low";

export type BudgetRevisionAction = "created" | "updated" | "deleted";

export interface BudgetPeriod {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  initial_amount: string;
  status: BudgetPeriodStatus;
  approved_at: string | null;
  activated_at: string | null;
  completed_at: string | null;
  budgets_count?: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface Budget {
  id: number;
  budget_period_id: number;
  category_id: number;
  planned_amount: string;
  alert_threshold: string;
  category: Category;
  created_at: string | null;
  updated_at: string | null;
}

export interface BudgetRevision {
  id: number;
  budget_period_id: number;
  budget_id: number | null;
  category_id: number | null;
  category_name: string;
  action: BudgetRevisionAction;
  planned_amount_before: string | null;
  planned_amount_after: string | null;
  alert_threshold_before: string | null;
  alert_threshold_after: string | null;
  created_at: string | null;
}

export interface BudgetPeriodListResponse {
  message: string;
  data: BudgetPeriod[];
  meta: PaginationMeta;
  links: PaginationLinks;
}

export interface BudgetPeriodResponse {
  message: string;
  data: BudgetPeriod;
}

export interface BudgetPeriodPayload {
  name: string;
  start_date: string;
  end_date: string;
  initial_amount: string;
}

export interface BudgetListResponse {
  message: string;
  data: Budget[];
  meta: PaginationMeta;
  links: PaginationLinks;
}

export interface BudgetResponse {
  message: string;
  data: Budget;
}

export interface BudgetPayload {
  category_id: number;
  planned_amount: string;
  alert_threshold?: string;
}

export interface BudgetUpdatePayload {
  planned_amount?: string;
  alert_threshold?: string;
}

export interface RecommendationItem {
  category_id: number;
  category_name: string;
  recommended_amount: string;
  recommendation_reason: string;
  priority: boolean;
  data_source: RecommendationDataSource;
  confidence: RecommendationConfidence;
}

export interface BudgetRecommendation {
  budget_period_id: number;
  initial_amount: string;
  total_recommended: string;
  unallocated_amount: string;
  data_source: RecommendationDataSource;
  history_period_count: number;
  summary: string | null;
  categories: RecommendationItem[];
}

export interface RecommendationResponse {
  message: string;
  data: BudgetRecommendation;
}

export interface RecommendationPayload {
  category_ids: number[];
  priority_category_ids?: number[];
}

export interface BudgetCategoryMonitoring {
  category_id: number;
  category_name: string;
  has_budget: boolean;
  planned_amount: string;
  actual_amount: string;
  remaining_amount: string;
  utilization_percentage: string | null;
  alert_threshold: string | null;
  status: BudgetCategoryStatus;
}

export interface BudgetAlert {
  category_id: number;
  category_name: string;
  status: BudgetCategoryStatus;
  message: string;
  utilization_percentage: string | null;
}

export interface BudgetDailySpending {
  date: string;
  amount: string;
  cumulative_amount: string;
}

export interface BudgetStatusCounts {
  safe: number;
  near_limit: number;
  exceeded: number;
  unallocated: number;
}

export interface BudgetSummary {
  period: BudgetPeriod;
  initial_amount: string;
  actual_income: string;
  available_funds: string;
  total_planned_expenses: string;
  total_actual_expenses: string;
  remaining_funds: string;
  unallocated_funds: string;
  remaining_planned_budget: string;
  budget_utilization_percentage: string | null;
  remaining_days: number;
  daily_spending_limit: string;
  daily_spending_status: DailySpendingStatus;
  status_counts: BudgetStatusCounts;
  categories: BudgetCategoryMonitoring[];
  daily_spending: BudgetDailySpending[];
  alerts: BudgetAlert[];
}

export interface BudgetSummaryResponse {
  message: string;
  data: BudgetSummary;
}

export interface BudgetRevisionListResponse {
  message: string;
  data: BudgetRevision[];
  meta: PaginationMeta;
  links: PaginationLinks;
}
