"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchBudgetPeriods } from "@/lib/api/budget-periods";
import { sortBudgetPeriods } from "@/lib/finance/budget";
import { normalizeApiError } from "@/lib/utils/errors";
import type { BudgetPeriod } from "@/types/finance";

const PER_PAGE = 100;

export function useBudgetPeriods() {
  const [periods, setPeriods] = useState<BudgetPeriod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function loadPeriods() {
      setIsLoading(true);
      setError(null);

      try {
        const collected: BudgetPeriod[] = [];
        let page = 1;
        let lastPage = 1;

        do {
          const response = await fetchBudgetPeriods(
            {
              page: String(page),
              per_page: String(PER_PAGE),
              sort_by: "start_date",
              sort_direction: "desc",
            },
            controller.signal,
          );
          collected.push(...response.data);
          lastPage = response.meta.last_page;
          page += 1;
        } while (page <= lastPage && !controller.signal.aborted);

        if (isActive) {
          setPeriods(sortBudgetPeriods(collected));
        }
      } catch (caughtError) {
        if (!isActive || controller.signal.aborted) {
          return;
        }

        setError(normalizeApiError(caughtError).message);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadPeriods();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [reloadKey]);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  return { periods, isLoading, error, reload };
}
