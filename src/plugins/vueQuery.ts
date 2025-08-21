import { VueQueryPlugin, QueryClient } from "@tanstack/vue-query";
import type { QueryClientConfig } from "@tanstack/vue-query";
import type { App } from "vue";

const queryClientConfig: QueryClientConfig = {
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
};

const queryClient = new QueryClient(queryClientConfig);

export const setupVueQuery = (app: App) => {
  app.use(VueQueryPlugin, {
    queryClient,
  });
};
