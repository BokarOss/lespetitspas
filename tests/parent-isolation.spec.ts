import { expect, test } from "@playwright/test";
import { CHILDREN, login } from "./helpers";

// SC17 — Parent 1 tape l'URL de la fiche d'Ilyès (autre famille) :
// redirection vers /parent avec un message, et rien sur Ilyès.
test("SC17 · parent 1 ne peut pas ouvrir la journée d'Ilyès par l'URL", async ({ page }) => {
  await login(page, "parent1");

  await page.goto(`/parent/children/${CHILDREN.ilyes.id}`);

  await expect(page).toHaveURL(/\/parent\?acces=refuse$/);
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Cette page n'est pas accessible depuis votre compte.");
  await expect(page.getByText(/Ilyès/)).toHaveCount(0);
});

// SC07 — Un parent qui tape une URL de l'équipe est renvoyé vers /parent.
test("SC07 · parent 1 ne peut pas ouvrir l'espace de l'équipe", async ({ page }) => {
  await login(page, "parent1");

  for (const path of ["/staff", "/staff/messages", `/staff/children/${CHILDREN.ilyes.id}`]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/parent$/);
  }
  await expect(page.getByText("Lait de vache")).toHaveCount(0);
});

// SC06 — Sans session, les pages privées renvoient vers /login.
test("SC06 · sans connexion, les pages privées renvoient vers /login", async ({ page }) => {
  for (const path of ["/staff", "/parent", "/parent/messages/new"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login$/);
  }
});
