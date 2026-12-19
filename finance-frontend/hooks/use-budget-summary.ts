"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchBudgetPeriodSummary } from "@/lib/api/budget-periods";
import { normalizeApiError } from "@/lib/utils/errors";
import type { BudgetSummary } from "@/types/finance";

export function useBudgetSummary(periodId: number | null) {
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [isLoading, setIsLoading] = useState(periodId !== null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const targetId = periodId;

    if (targetId === null) {
      return;
    }

    const id = targetId;
    const controller = new AbortController();
    let isActive = true;

    async function loadSummary() {
      setIsLoading(true);
      setError(null);
      setNotFound(false);

      try {
        const response = await fetchBudgetPeriodSummary(id, controller.signal);

        if (isActive) {
          setSummary(response.data);
        }
      } catch (caughtError) {
        if (!isActive || controller.signal.aborted) {
          return;
        }

        const normalized = normalizeApiError(caughtError);

        if (normalized.status === 404) {
          setNotFound(true);
          setSummary(null);
        } else {
          setError(normalized.message);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadSummary();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [periodId, reloadKey]);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  return { summary, isLoading, error, notFound, reload };
}
