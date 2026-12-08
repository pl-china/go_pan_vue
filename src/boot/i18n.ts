import { defineBoot } from "#q-app";
import { Lang } from "quasar";
import { createI18n } from "vue-i18n";

import messages from "@/i18n";
import {
  getInitialLocale,
  loadQuasarLanguagePack,
  setDocumentLocale
} from "@/i18n/locale";

export type MessageLanguages = keyof typeof messages;
// Type-define 'en-US' as the master schema for the resource
export type MessageSchema = (typeof messages)["en-US"];

// See https://vue-i18n.intlify.dev/guide/advanced/typescript.html#global-resource-schema-type-definition
/* eslint-disable @typescript-eslint/no-empty-object-type */
declare module "vue-i18n" {
  // define the locale messages schema
  export interface DefineLocaleMessage extends MessageSchema {}

  // define the datetime format schema
  export interface DefineDateTimeFormat {}

  // define the number format schema
  export interface DefineNumberFormat {}
}
/* eslint-enable @typescript-eslint/no-empty-object-type */

export default defineBoot(async ({ app }) => {
  const locale = getInitialLocale();
  setDocumentLocale(locale);
  const i18n = createI18n<{ message: MessageSchema }, MessageLanguages>({
    locale,
    legacy: false,
    messages
  });

  Lang.set(await loadQuasarLanguagePack(locale));

  // Set i18n instance on app
  app.use(i18n);
});
