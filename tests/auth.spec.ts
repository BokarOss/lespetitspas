import { expect, test } from "@playwright/test";
import { CHILDREN, login } from "./helpers";

// SC01 — Connexion staff : arrivée sur /staff avec la liste des enfants.
test("SC01 · le staff se connecte et voit la liste des enfants", async ({ page }) => {
  await login(page, "staff");

  await expect(page.getByRole("heading", { level: 1, name: "Les enfants" })).toBeVisible();
  for (const child of Object.values(CHILDREN)) {
    await expect(page.getByText(child.name)).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Se déconnecter" })).toBeVisible();
});

// SC03 — Connexion parent 1 : uniquement Ana Maria et Sarah.
test("SC03 · parent 1 se connecte et ne voit que ses deux enfants", async ({ page }) => {
  await login(page, "parent1");

  await expect(page.getByRole("heading", { level: 1, name: /^Bonjour/ })).toBeVisible();
  await expect(page.getByText(CHILDREN.anaMaria.name)).toBeVisible();
  await expect(page.getByText(CHILDREN.sarah.name)).toBeVisible();
  await expect(page.getByText(CHILDREN.ilyes.name)).toHaveCount(0);
});

// SC02 — Identifiants faux : message clair, on reste sur /login.
test("SC02 · un mauvais mot de passe affiche un message clair", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(process.env.E2E_STAFF_EMAIL ?? "inconnu@example.com");
  await page.getByLabel("Mot de passe").fill("mauvais-mot-de-passe");
  await page.getByRole("button", { name: "Se connecter" }).click();

  await expect(page.getByRole("main").getByRole("alert")).toHaveText("E-mail ou mot de passe incorrect.");
  await expect(page).toHaveURL(/\/login$/);
});
