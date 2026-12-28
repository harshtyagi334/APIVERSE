import { FREE_APIS } from "@/lib/free-apis";

export function useAPI(apiId: string | undefined) {
  return { api: FREE_APIS.find(api => api.id === apiId) || null, loading: false };
}
