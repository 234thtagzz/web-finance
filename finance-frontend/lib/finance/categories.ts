import type { Category } from "../../types/finance";

export interface GroupedCategories {
  income: Category[];
  expense: Category[];
}

export function groupCategoriesByType(categories: Category[]): GroupedCategories {
  const grouped: GroupedCategories = { income: [], expense: [] };

  for (const category of categories) {
    if (category.type === "income") {
      grouped.income.push(category);
    } else if (category.type === "expense") {
      grouped.expense.push(category);
    }
  }

  return grouped;
}

export function sortCategoriesByName(categories: Category[]): Category[] {
  return [...categories].sort((left, right) =>
    left.name.localeCompare(right.name, "id-ID", { sensitivity: "base" }),
  );
}
