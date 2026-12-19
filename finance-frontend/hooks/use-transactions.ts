"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchTransactions } from "@/lib/api/transactions";
import { buildTransactionQueryParams } from "@/lib/finance/transaction-query";
import { normalizeApiError } from "@/lib/utils/errors";
import type { PaginationMeta, Transaction, TransactionFilters } from "@/types/finance";

const EMPTY_META: PaginationMeta = {
  current_page: 1,
  from: null,
  last_page: 1,
  per_page: 15,
  to: null,
  total: 0,
};

export function useTransactions(filters: TransactionFilters) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(EMPTY_META);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const paramsKey = JSON.stringify(buildTransactionQueryParams(filters));

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;
    const params = JSON.parse(paramsKey) as Record<string, string>;

    async function loadTransactions() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetchTransactions(params, controller.signal);

        if (isActive) {
          setTransactions(response.data);
          setMeta(response.meta);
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

    void loadTransactions();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [paramsKey, reloadKey]);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  return { transactions, meta, isLoading, error, reload };
}
