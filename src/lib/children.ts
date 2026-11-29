// Outils partagés autour des enfants (table children, voir docs/datamodel.md).

export type Section = "bebes" | "moyens" | "grands";

export const SECTIONS: { value: Section; label: string }[] = [
  { value: "bebes", label: "Bébés" },
  { value: "moyens", label: "Moyens" },
  { value: "grands", label: "Grands" },
];

export function sectionLabel(section: string) {
  return SECTIONS.find((s) => s.value === section)?.label ?? section;
}

// Classes de la pastille de section (couleurs de la charte Nuage).
export const SECTION_BADGE: Record<Section, string> = {
  bebes: "bg-section-bebes",
  moyens: "bg-section-moyens",
  grands: "bg-section-grands",
};

export function initials(firstName: string, lastName: string) {
  return `${firstName.trim()[0] ?? ""}${lastName.trim()[0] ?? ""}`.toUpperCase();
}

// Âge lisible en français : « 14 mois », « 2 ans », « 2 ans et 3 mois ».
export function formatAge(birthDate: string, today = new Date()) {
  const birth = new Date(`${birthDate}T00:00:00`);
  let months =
    (today.getFullYear() - birth.getFullYear()) * 12 +
    (today.getMonth() - birth.getMonth());
  if (today.getDate() < birth.getDate()) months -= 1;
  months = Math.max(months, 0);

  if (months < 24) return `${months} mois`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest === 0 ? `${years} ans` : `${years} ans et ${rest} mois`;
}

// « de Sarah », mais « d'Ana Maria » / « d'Ilyès » (élision devant une voyelle).
export function deName(firstName: string) {
  return /^[aeiouyhàâäéèêëîïôöùûü]/i.test(firstName.trim()) ? `d'${firstName}` : `de ${firstName}`;
}
