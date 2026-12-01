import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Comptes de test (E2E_*) et variables Supabase : lus dans .env.local, jamais
// écrits dans le code (le fichier est ignoré par Git). En CI, ils viennent des
// secrets GitHub (voir .github/workflows/playwright.yml).
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const PORT = 3000;
// Par défaut : l'application locale. Avec E2E_BASE_URL (ex. l'URL de staging),
// les mêmes tests tournent sur un déploiement Vercel. Jamais sur la production :
// les tests créent des données à chaque exécution.
const remote = process.env.E2E_BASE_URL;
if (remote && /lespetitspas(-virid)?\.vercel\.app\/?$/.test(remote)) {
  throw new Error("Les tests Playwright ne doivent jamais viser la production.");
}
const baseURL = remote ?? `http://localhost:${PORT}`;
// Staging est protégé par Vercel : clé de contournement (« Protection Bypass
// for Automation ») passée en en-tête, lue dans l'environnement, jamais écrite ici.
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;

// See https://playwright.dev/docs/test-configuration.
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 2,
  reporter: [["list"], ["html", { open: "never" }]],
  // Next.js compile chaque page au premier passage en mode dev : on laisse du temps.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    // Réglage 1 : l'adresse de l'application en local. Les tests écrivent
    // page.goto("/login") au lieu de répéter l'adresse complète.
    baseURL,
    extraHTTPHeaders: remote && bypass ? { "x-vercel-protection-bypass": bypass } : undefined,
    locale: "fr-FR",
    timezoneId: "Europe/Paris",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    // L'équipe et les parents utilisent surtout un téléphone.
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  // Réglage 2 : Playwright lance lui-même `pnpm dev` avant les tests, ou
  // réutilise le serveur s'il tourne déjà sur le port 3000.
  webServer: remote
    ? undefined
    : {
        command: "pnpm dev",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
