import { useMemo } from "react";
import { FREE_APIS } from "@/lib/free-apis";

export function useAPIs(options: {
  category?: string;
  searchQuery?: string;
  sortBy?: "newest" | "trending" | "performance" | "all" | "legacy";
} = {}) {
  const apis = useMemo(() => {
    const search = (options.searchQuery || "").trim().toLowerCase();
    return FREE_APIS.filter(api =>
      (!options.category || options.category === "All" || api.category === options.category) &&
      (!search || [api.name, api.provider, api.description, ...api.tags].join(" ").toLowerCase().includes(search))
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [options.category, options.searchQuery]);
  return { apis, loading: false };
}
