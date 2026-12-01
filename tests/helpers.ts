import { expect, type Page } from "@playwright/test";

// Données de test de la base `lespetitspas` (voir docs/sql/04-seed-test.sql).
export const CHILDREN = {
  anaMaria: { id: "d9cd43e0-df69-4f4d-b332-c87ff2c7aa3b", name: "Ana Maria Martin" },
  sarah: { id: "23c7a239-0ae9-4b4d-8a3e-002061be5f52", name: "Sarah Martin" },
  ilyes: { id: "19e3b224-d4d2-426b-ad17-8da88f903b74", name: "Ilyès Benali" },
} as const;

type Account = "staff" | "parent1";

// Identifiants lus dans .env.local (jamais dans le code) : E2E_STAFF_EMAIL…
function credentials(account: Account) {
  const prefix = account === "staff" ? "E2E_STAFF" : "E2E_PARENT1";
  const email = process.env[`${prefix}_EMAIL`];
  const password = process.env[`${prefix}_PASSWORD`];
  if (!email || !password) {
    throw new Error(`Variables ${prefix}_EMAIL et ${prefix}_PASSWORD manquantes dans .env.local.`);
  }
  return { email, password };
}

// Connexion par le formulaire, comme un utilisateur.
export async function login(page: Page, account: Account) {
  const { email, password } = credentials(account);
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(account === "staff" ? /\/staff$/ : /\/parent$/);
}

// Texte unique pour retrouver ce que le test vient de créer.
export function uniqueText(label: string) {
  return `[E2E] ${label} ${Date.now().toString(36)}`;
}
