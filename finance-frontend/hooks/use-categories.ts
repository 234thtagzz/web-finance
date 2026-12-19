"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchCategories } from "@/lib/api/categories";
import { normalizeApiError } from "@/lib/utils/errors";
import type { Category } from "@/types/finance";

const PER_PAGE = 100;

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function loadCategories() {
      setIsLoading(true);
      setError(null);

      try {
        const collected: Category[] = [];
        let page = 1;
        let lastPage = 1;

        do {
          const response = await fetchCategories({ page, per_page: PER_PAGE }, controller.signal);
          collected.push(...response.data);
          lastPage = response.meta.last_page;
          page += 1;
        } while (page <= lastPage && !controller.signal.aborted);

        if (isActive) {
          setCategories(collected);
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

    void loadCategories();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [reloadKey]);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  return { categories, isLoading, error, reload };
}
