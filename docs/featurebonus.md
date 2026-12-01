# Fonctionnalité bonus : Météo et habillement (US-16)

## Ce que fait la fonctionnalité

Sur l'accueil parent (`/parent`), une carte montre la météo du **prochain jour de crèche** à l'emplacement de la crèche, avec un **conseil d'habillement** pour l'enfant :

- le ciel (Ensoleillé, Nuageux, Brouillard, Pluie, Neige, Orage) avec une icône ;
- la température minimale et maximale, et la probabilité de pluie ;
- une liste de conseils : manteau, bonnet et gants, cape de pluie et bottes, combinaison pour la neige, casquette et crème solaire…

Le vendredi et le week-end, la carte montre la météo du **lundi** (la crèche est fermée le week-end).

## Pourquoi je l'ai choisie

- **Un vrai besoin** : le matin, le parent se demande comment habiller son enfant pour la journée et pour la sortie dans la cour. La veille au soir, il prépare les affaires (bottes, cape de pluie, rechange) : la prévision du lendemain l'aide à ne rien oublier, et l'équipe a moins d'enfants sans manteau ni bottes.
- **Une API externe simple et sûre** : Open-Meteo est gratuite, sans inscription ni clé. Il n'y a donc **aucun secret** à stocker.
- **Aucune donnée personnelle** ne quitte l'application : on envoie seulement les coordonnées GPS de la crèche, jamais le nom ou l'adresse d'un parent ou d'un enfant (RGPD).

## Comment ça marche

| Fichier | Rôle |
|---|---|
| `src/lib/weather.ts` | Appel à l'API, cache d'une heure, gestion des erreurs, règles d'habillement |
| `src/components/weather-card.tsx` | Carte affichée (Server Component), et carte de repli si la météo est indisponible |
| `src/app/parent/page.tsx` | Place la carte sous le message d'accueil, dans un `<Suspense>` |

Appel effectué (côté serveur uniquement) :

```
https://api.open-meteo.com/v1/forecast?latitude=48.8566&longitude=2.3522
  &daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max
  &timezone=Europe/Paris&start_date=AAAA-MM-JJ&end_date=AAAA-MM-JJ
```

- **Cache** : `"use cache"` + `cacheLife("hours")`. Tous les parents partagent la même prévision : l'API est appelée au plus une fois par heure, pas à chaque visite. Le jour visé fait partie de la clé du cache : à minuit, on passe à la prévision suivante.
- **Chargement** : la carte est dans un `<Suspense>` avec un squelette. Si l'API est lente, la liste des enfants s'affiche quand même.
- **Emplacement** : constante `CRECHE_LOCATION` dans `src/lib/weather.ts` (Paris par défaut). À remplacer par les coordonnées GPS de l'adresse réelle de la crèche.

### Règles d'habillement

| Condition | Conseil |
|---|---|
| Minimale < 5 °C | Manteau chaud, bonnet, écharpe et gants |
| Minimale < 12 °C | Manteau ou veste chaude |
| Maximale < 20 °C | Petit gilet ou veste légère |
| Sinon | Vêtements légers |
| Neige | Combinaison et bottes pour la neige |
| Pluie, orage, ou pluie probable à 50 % ou plus | Cape de pluie et bottes |
| Maximale ≥ 25 °C | Casquette et crème solaire |
| Maximale ≥ 25 °C, ou soleil et ≥ 20 °C | Une gourde d'eau |

### Cas limites de l'API

| Cas | Comportement |
|---|---|
| Délai dépassé (plus de 5 s) | Carte discrète « La météo de demain n'est pas disponible pour le moment… », le reste de la page s'affiche normalement |
| API en panne (erreur HTTP) | Même carte de repli |
| Donnée manquante (jour absent, température absente) | Même carte de repli : sans température, aucun conseil fiable |
| Probabilité de pluie absente | La météo s'affiche sans le « pluie X % » |
| Erreur | Jamais mise en cache (la prochaine visite réessaie) ; message technique seulement dans les logs serveur `[météo]`, jamais à l'écran |

## Comment la tester

1. Lancer `pnpm dev`, ouvrir http://localhost:3000 et se connecter avec un compte parent (par exemple `dioumbokar+parent1@gmail.com`).
2. Sur `/parent`, la carte « Demain à Paris » apparaît sous « Bonjour … ! », avant la liste des enfants.
3. Comparer avec l'API dans le navigateur (remplacer la date par celle de demain) :
   `https://api.open-meteo.com/v1/forecast?latitude=48.8566&longitude=2.3522&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe/Paris&forecast_days=2`
   Les températures (arrondies) et la probabilité de pluie doivent correspondre à la 2ᵉ valeur de chaque liste.
4. En largeur téléphone (375 px), la carte tient sur l'écran sans défilement horizontal.
5. Tester la panne : couper le Wi-Fi (ou changer `API_URL` en une adresse invalide) puis recharger la page après l'expiration du cache. La carte de repli s'affiche et la liste des enfants reste visible.

Tests réalisés le 30/11/2026 :

| Test | Résultat |
|---|---|
| Carte sur `/parent` (parent1, 375 px) | « Demain à Paris · Pluie · 4° à 7° · pluie 35 % », conseils « Manteau chaud, bonnet, écharpe et gants » et « Cape de pluie et bottes » ; pas de défilement horizontal |
| Comparaison avec l'API | 1/12 : code 61 (pluie), 3,9 °C à 7,1 °C, 35 % : identique |
| Prochain jour de crèche | lundi → mardi ; vendredi → lundi ; samedi → lundi |
| Délai dépassé (délai réduit à 1 ms) | `{ ok: false, reason: "timeout" }` |
| API en panne (URL invalide, HTTP 404) | `{ ok: false, reason: "unavailable" }` |
| Jour hors des prévisions (HTTP 400) | `{ ok: false, reason: "unavailable" }` |
| Règles d'habillement | froid + pluie, été ensoleillé, neige : conseils attendus |
