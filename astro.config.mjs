// @ts-check
import { defineConfig, envField } from "astro/config";
import preact from "@astrojs/preact";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  output: "static",
  build: {
    format: "preserve",
  },
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
  integrations: [preact()],
  env: {
    schema: {
      DRAKSPIRE_API_URL: envField.string({
        context: "client",
        access: "public",
        default: "http://localhost:8080",
        url: true,
      }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
