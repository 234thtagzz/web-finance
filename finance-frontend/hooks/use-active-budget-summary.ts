"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchBudgetPeriodSummary,
  fetchBudgetPeriods,
} from "@/lib/api/budget-periods";
import { normalizeApiError } from "@/lib/utils/errors";
import type { BudgetSummary } from "@/types/finance";

export function useActiveBudgetSummary() {
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function loadActiveSummary() {
      setIsLoading(true);
      setError(null);

      try {
        const periodsResponse = await fetchBudgetPeriods(
          {
            status: "active",
            page: "1",
            per_page: "1",
            sort_by: "start_date",
            sort_direction: "desc",
          },
          controller.signal,
        );
        const activePeriod = periodsResponse.data[0];

        if (!activePeriod) {
          if (isActive) {
            setSummary(null);
          }
          return;
        }

        const summaryResponse = await fetchBudgetPeriodSummary(
          activePeriod.id,
          controller.signal,
        );

        if (isActive) {
          setSummary(summaryResponse.data);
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

    void loadActiveSummary();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [reloadKey]);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  return { summary, isLoading, error, reload };
}
