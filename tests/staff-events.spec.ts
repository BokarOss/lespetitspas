import { expect, test } from "@playwright/test";
import { CHILDREN, login, uniqueText } from "./helpers";

// SC10 — Le staff crée un repas pour Ana Maria, qui apparaît dans sa timeline.
test("SC10 · création d'un repas pour Ana Maria", async ({ page }) => {
  await login(page, "staff");
  await page.goto(`/staff/children/${CHILDREN.anaMaria.id}`);

  await page.getByRole("button", { name: "Ajouter un événement" }).click();
  await page.getByRole("radio", { name: "Repas" }).click();
  await page.getByText("Midi", { exact: true }).click();
  await page.getByText("Tout mangé", { exact: true }).click();
  const note = uniqueText("repas");
  await page.getByLabel(/Note libre/).fill(note);
  await page.getByRole("button", { name: "Enregistrer" }).click();

  // Le formulaire se ferme et le repas est dans la timeline, avec l'auteur.
  await expect(page.getByRole("button", { name: "Ajouter un événement" })).toBeVisible();
  const item = page.getByRole("listitem").filter({ hasText: note });
  await expect(item).toBeVisible();
  await expect(item).toContainText("Repas");
  await expect(item).toContainText("Midi · Tout mangé");
  await expect(item).toContainText("Saisi par");
});

// SC12 — Médicament pour Sarah (pas d'autorisation parentale) : saisie bloquée.
test("SC12 · médicament impossible sans autorisation parentale", async ({ page }) => {
  await login(page, "staff");
  await page.goto(`/staff/children/${CHILDREN.sarah.id}`);
  await expect(page.getByText("Autorisation médicaments")).toBeVisible();

  await page.getByRole("button", { name: "Ajouter un événement" }).click();
  await page.getByRole("radio", { name: "Médicament" }).click();

  await expect(page.getByText("Saisie impossible : pas d'autorisation parentale pour les médicaments.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Enregistrer" })).toBeDisabled();
});

// BUG001 (non-régression) — après une erreur, la saisie reste dans le formulaire.
test("BUG001 · une erreur de saisie ne vide pas le formulaire", async ({ page }) => {
  await login(page, "staff");
  await page.goto(`/staff/children/${CHILDREN.anaMaria.id}`);

  await page.getByRole("button", { name: "Ajouter un événement" }).click();
  await page.getByRole("radio", { name: "Sieste" }).click();
  await page.getByLabel("Début").fill("14:00");
  await page.getByLabel("Fin").fill("13:00");
  const note = uniqueText("sieste invalide");
  await page.getByLabel(/Note libre/).fill(note);
  await page.getByRole("button", { name: "Enregistrer" }).click();

  await expect(page.getByRole("main").getByRole("alert")).toHaveText("L'heure de fin doit être après l'heure de début.");
  await expect(page.getByLabel("Début")).toHaveValue("14:00");
  await expect(page.getByLabel(/Note libre/)).toHaveValue(note);
});
