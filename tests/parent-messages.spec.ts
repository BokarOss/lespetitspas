import { expect, test } from "@playwright/test";
import { login, uniqueText } from "./helpers";

// SC19 — Parent 1 envoie un message pour Ana Maria, puis le staff le retrouve
// dans /staff/messages avec le statut « Nouveau ».
test("SC19 · un message parent arrive dans la messagerie de l'équipe", async ({ browser }) => {
  const content = uniqueText("Ana Maria sera récupérée par sa grand-mère");

  // 1. Côté parent
  const parent = await browser.newContext();
  const parentPage = await parent.newPage();
  await login(parentPage, "parent1");
  await parentPage.getByRole("link", { name: "Envoyer un message à l'équipe" }).click();
  await expect(parentPage).toHaveURL(/\/parent\/messages\/new$/);

  await parentPage.getByRole("group", { name: "Pour quel enfant ?" }).getByText("Ana Maria", { exact: true }).click();
  await parentPage.getByLabel("Votre message").fill(content);
  await expect(parentPage.getByText(`${content.length} / 500 caractères`)).toBeVisible();
  await parentPage.getByRole("button", { name: "Envoyer à l'équipe" }).click();

  await expect(parentPage.getByText("Message envoyé au sujet d'Ana Maria.", { exact: false })).toBeVisible();
  await parent.close();

  // 2. Côté équipe (autre session, comme un autre téléphone)
  const staff = await browser.newContext();
  const staffPage = await staff.newPage();
  await login(staffPage, "staff");
  await staffPage.goto("/staff/messages");

  const message = staffPage.getByRole("listitem").filter({ hasText: content });
  await expect(message).toBeVisible();
  await expect(message).toContainText("Ana Maria");
  await expect(message).toContainText("Nouveau");
  await staff.close();
});
