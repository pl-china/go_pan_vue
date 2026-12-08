import { defineBoot } from "#q-app";
import { createPinia } from "pinia";

const pinia = createPinia();

export default defineBoot(({ app }) => {
  app.use(pinia);
});