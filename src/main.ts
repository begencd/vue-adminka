import { createApp } from "vue";
import "@/style.css";
import App from "@/App.vue";
import router from "@/router";
import { setupVueQuery } from "@/plugins/vueQuery";
import { i18n } from "@/i18n";
import "@mdi/font/css/materialdesignicons.css";

import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import { useAppStore } from "@/stores";
import Loading from "./components/app/Loading.vue";

const app = createApp(App);
const pinia = createPinia();

pinia.use(piniaPluginPersistedstate);

app.use(setupVueQuery);
app.use(router);
app.use(pinia);
app.component("Loading", Loading);
app.use(i18n);

const { initializeLocale } = useAppStore();

initializeLocale().then(() => {
  app.mount("#app");
});
