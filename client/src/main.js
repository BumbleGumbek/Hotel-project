import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import store from "./store";
import { setUnauthorizedHandler } from "./api";

setUnauthorizedHandler(() => {
  store.commit("auth/setUserLoginFromLocalStorage", {});
});
store.dispatch("auth/loadUserLoginFromLocalStorageAction");

createApp(App).use(store).use(router).mount("#app");
