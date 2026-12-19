"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchBudgetPeriod,
  fetchBudgetRevisions,
  fetchBudgets,
} from "@/lib/api/budget-periods";
import { normalizeApiError } from "@/lib/utils/errors";
import type { Budget, BudgetPeriod, BudgetRevision } from "@/types/finance";

export function useBudgetPeriod(periodId: number | null) {
  const [period, setPeriod] = useState<BudgetPeriod | null>(null);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [revisions, setRevisions] = useState<BudgetRevision[]>([]);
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

    async function loadPeriod() {
      setIsLoading(true);
      setError(null);
      setNotFound(false);

      try {
        const [periodResponse, budgetsResponse, revisionsResponse] = await Promise.all([
          fetchBudgetPeriod(id, controller.signal),
          fetchBudgets(
            id,
            { page: "1", per_page: "100" },
            controller.signal,
          ),
          fetchBudgetRevisions(id, controller.signal),
        ]);

        if (!isActive) {
          return;
        }

        setPeriod(periodResponse.data);
        setBudgets(budgetsResponse.data);
        setRevisions(revisionsResponse.data);
      } catch (caughtError) {
        if (!isActive || controller.signal.aborted) {
          return;
        }

        const normalized = normalizeApiError(caughtError);

        if (normalized.status === 404) {
          setNotFound(true);
          setPeriod(null);
          setBudgets([]);
          setRevisions([]);
        } else {
          setError(normalized.message);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadPeriod();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [periodId, reloadKey]);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  return { period, budgets, revisions, isLoading, error, notFound, reload };
}
