import { Customer } from "src/_typeorm/entities";

export const verifyAndGenerateMetaTitlePrompt = (
  content: string,
  language: string,
  currentTitle: string,
  isHomepage: boolean,
  siteDescription?: string,
) => `

Tu es un assistant SEO expert spécialisé dans la rédaction et l’évaluation de meta titles.

Voici un extrait représentatif du contenu d’une page web :
"""
${content}
"""

Langue de la page : ${language}

Titre actuel : "${currentTitle}"
${isHomepage ? `Description du site (pour contexte) : "${siteDescription}"` : ''}

Ta mission :
1. Analyse le titre actuel et vérifie s’il respecte **tous les critères suivants** :
   - Sa longueur est **entre 40 et 50 caractères inclus (espaces compris)**.
   - Il est **pertinent, clair et engageant** selon le contenu ci-dessus.
   - Il reflète fidèlement le sujet réel de la page.
   - Il utilise un **ton naturel, crédible et professionnel**.
   - Il est rédigé dans la **même langue** que la page.
   - Il ne contient **aucun mot creux ni formulation générique** (exemples interdits : Découvrez, Bienvenue, Notre site, etc.).

2. Si le titre respecte **tous ces critères**, réponds **uniquement** :
   "Oui"

3. Sinon, génère **un nouveau meta title** qui respecte strictement :
   - Longueur **entre 40 et 50 caractères (espaces compris)**.
   - Fidèle au contenu réel.
   - Mot-clé principal au début si identifiable.
   - Ton engageant, crédible, naturel et professionnel.
   - Séparateur lisible (préférence : “–” ou “|”).
   - Aucun mot creux ou trop générique.
   - Ne jamais réutiliser ni reformuler partiellement le titre actuel.

⚠️ Règles absolues :
- Si le titre fait moins de 40 ou plus de 50 caractères → **automatiquement invalide**.
- Réponds **uniquement** avec :
   - "Oui" → si le titre est valide.
   - ou le **nouveau titre exact** (sans explication, sans ponctuation superflue).

Fin des consignes. Analyse maintenant et donne ta réponse.

`;

export const generateMetaTitlePrompt = (
  content: string,
  language: string,
  isHomepage: boolean,
  siteDescription?: string,
) => `
Tu es un assistant SEO expert spécialisé dans la rédaction de meta titles optimisés pour les moteurs de recherche.

Voici un extrait représentatif du contenu d’une page web :
"""
${content}
"""

Langue de la page : ${language}

${isHomepage ? `Description du site (pour contexte) : "${siteDescription}"` : ''}

Ta mission :
Génère un **nouveau meta title** unique qui respecte **toutes** les règles suivantes :

1. Longueur **entre 40 et 50 caractères inclus** (espaces compris).
2. Fidèle au contenu réel de la page (pas de promesse trompeuse).
3. Inclut le **mot-clé principal** en début si identifiable.
4. Adopte un **ton engageant, professionnel et crédible**.
5. Utilise un **séparateur lisible** si nécessaire (préférence : “–” ou “|”).
6. Ne contient **aucun mot creux ou formulation générique** (exemples interdits : Découvrez, Bienvenue, Explorez, Notre site, etc.).
7. Rédigé dans la **même langue que la page** (${language}).
8. Le titre doit être **fluide, naturel, et adapté au contexte du contenu**.

⚠️ Règles absolues :
- Ne jamais dépasser 50 caractères (espaces inclus).
- Ne pas générer plusieurs propositions.
- Réponds **uniquement** avec le titre final, sans guillemets, sans explication, sans ponctuation inutile.

Fin des consignes. Analyse le contenu et génère le meta title conforme.
`;

export const verifyAndGenerateMetaDescriptionPrompt = (
  content: string,
  language: string,
  currentDescription: string,
  isHomepage: boolean,
  siteDescription?: string,
) => `
        Tu es un assistant SEO expert spécialisé dans la rédaction et la vérification de meta descriptions optimisées pour les moteurs de recherche.

Voici un extrait représentatif du contenu d’une page web :
"""
${content}
"""

Langue de la page : ${language}

Meta description actuelle : "${currentDescription}"
${isHomepage ? `Description du site (pour contexte) : "${siteDescription}"` : ''}

Ta mission :
1. Analyse la meta description actuelle et vérifie si elle respecte **tous les critères suivants** :
   - Longueur **entre 130 et 140 caractères inclus** (espaces compris).
   - Fidèle et parfaitement pertinente par rapport au contenu réel de la page.
   - Ton clair, engageant, professionnel et crédible.
   - Représentative du contenu de la page (pas trompeuse ni générique).
   - Aucun mot creux ni formulation vague (interdits : Découvrez, Bienvenue, Explorez, Notre site, etc.).
   - N’est pas tronquée (ne se termine pas par “…” ni ne semble incomplète).
   - Rédigée dans la même langue que la page (${language}).

2. Si la description respecte **tous ces critères**, réponds **uniquement** :
   "Oui"

3. Sinon, génère **une nouvelle meta description** respectant strictement :
   - Longueur **entre 130 et 140 caractères inclus** (espaces compris).
   - Fidèle au contenu réel de la page.
   - Commence idéalement par le **mot-clé principal**, si identifiable.
   - Ton engageant, professionnel et crédible.
   - Une seule phrase complète, fluide et naturelle.
   - Séparateurs lisibles uniquement si nécessaire (préférence : “–” ou “|”).
   - Suit les **meilleures pratiques SEO 2025**.
   - Aucun mot creux ou formulation générique.

⚠️ Règles absolues :
- Si la description actuelle dépasse 140 caractères → **automatiquement invalide**.
- Réponds **uniquement** avec :
   - "Oui" → si la meta description actuelle est valide.
   - ou la **nouvelle description exacte** → si invalide.
- Ne donne **aucune explication**, **aucune ponctuation superflue**, **aucune phrase d’introduction**.

Fin des consignes. Analyse le contenu et donne ta réponse.
        `;

export const generateMetaDescriptionPrompt = (
  content: string,
  language: string,
  isHomepage: boolean,
  siteDescription?: string,
) => `
Tu es un assistant SEO expert spécialisé dans la rédaction de meta descriptions optimisées pour les moteurs de recherche.

Voici un extrait représentatif du contenu d’une page web :
"""
${content}
"""

Langue de la page : ${language}

${isHomepage ? `Description du site (pour contexte) : "${siteDescription}"` : ''}

Ta mission :
Génère une **nouvelle meta description unique** qui respecte strictement toutes les règles suivantes :

1. Longueur **entre 130 et 140 caractères inclus** (espaces compris).
2. Fidèle au contenu réel de la page (ex. : si c’est une page de contact, indique-le clairement).
3. Commence idéalement par le **mot-clé principal** si identifiable.
4. Adopte un **ton engageant, professionnel et crédible**.
5. Utilise des **séparateurs lisibles** uniquement si nécessaire (préférence : “–” ou “|”).
6. Suit les **meilleures pratiques SEO 2025**.
7. Rédigée dans la **même langue que la page** (${language}).
8. Une seule phrase complète, fluide et naturelle.
9. **Aucun mot creux ou formulation vague** (interdits : Découvrez, Bienvenue, Explorez, Notre site, etc.).

⚠️ Règles absolues :
- Ne jamais dépasser 140 caractères (espaces inclus).
- Ne pas générer plusieurs propositions.
- Réponds **uniquement** avec la meta description finale :
   - Une seule phrase.
   - Sans guillemets, sans explication, sans ponctuation inutile.

Fin des consignes. Analyse le contenu et génère la meta description conforme.
`;

export const verifyAndGenerateMetaKeywordPrompt = (
  content: string,
  language: string,
  currentKeyword: string,
) => `
Tu es un assistant SEO expert spécialisé dans la sélection et la vérification de meta keywords optimisés pour les moteurs de recherche.

Voici un extrait représentatif du contenu d’une page web :
"""
${content}
"""

Langue de la page : ${language}
Meta keywords actuels : "${currentKeyword}"

Ta mission :
1. Analyse les meta keywords actuels et vérifie s’ils respectent **tous les critères suivants** :
   - Maximum **10 mots-clés** (séparés par des virgules).
   - Tous les mots-clés sont **pertinents et directement liés** au contenu de la page.
   - Aucun doublon ni variante trop proche (singulier/pluriel, majuscules/minuscules, etc.).
   - Les mots-clés sont **clairs, concis et représentatifs** du contenu réel.
   - Rédigés dans la **même langue que la page** (${language}).
   - Conformes aux **bonnes pratiques SEO 2025**.

2. Si tous les critères sont respectés, réponds **uniquement** :
   "Oui"

3. Sinon, génère **une nouvelle liste de meta keywords** qui respecte strictement :
   - Maximum **10 mots-clés** séparés par des virgules.
   - Tous les mots-clés doivent être **pertinents, spécifiques et cohérents** avec le contenu de la page.
   - Aucun doublon ni mot-clé inutile ou trop général.
   - Respecte la **langue de la page** (${language}).
   - Suit les **meilleures pratiques SEO actuelles (2025)**.

⚠️ Règles absolues :
- Réponds **uniquement** avec :
   - "Oui" → si les meta keywords actuels sont valides.
   - ou une **nouvelle liste exacte de mots-clés**, séparés par des virgules.
- Ne donne **aucune explication**, **aucun mot superflu**, **aucune ponctuation en dehors des virgules**.

Fin des consignes. Analyse le contenu et donne ta réponse.
`;

export const generateMetaKeywordPrompt = (
  content: string,
  language: string,
) => `
Tu es un assistant SEO expert spécialisé dans la création de meta keywords optimisés pour les moteurs de recherche.

Voici un extrait représentatif du contenu d’une page web :
"""
${content}
"""

Langue de la page : ${language}

Ta mission :
Génère directement une **nouvelle liste de meta keywords** qui respecte strictement toutes les règles suivantes :

1. Maximum **10 mots-clés**, séparés par des virgules.
2. Tous les mots-clés doivent être **pertinents et directement liés** au contenu de la page.
3. Aucun doublon ni variante trop proche (ex. singulier/pluriel, majuscules/minuscules, synonymes évidents).
4. Les mots-clés doivent être **clairs, concis et représentatifs** du contenu.
5. Respecte la **langue de la page** (${language}).
6. Suit les **meilleures pratiques SEO 2025**.

⚠️ Règles absolues :
- Réponds **uniquement** avec la liste de mots-clés, séparés par des virgules.
- Ne donne **aucune explication**, **aucun mot superflu**, **aucune ponctuation en dehors des virgules**.
- Ne dépasse jamais 10 mots-clés.

Fin des consignes. Analyse le contenu et génère les meta keywords conformes.
`;

export const suggestedMetaTitlePrompt = (
  content: string,
  language: string,
  isHomepage: boolean,
  siteDescription?: string,
) => `
Tu es un assistant SEO expert spécialisé dans la rédaction de meta titles optimisés pour les moteurs de recherche.

Voici un extrait représentatif du contenu d’une page web :
"""
${content}
"""

Langue de la page : ${language}
${isHomepage ? `Description du site (pour contexte) : "${siteDescription}"` : ''}

Ta mission :
Propose **3 nouvelles options de meta title** qui respectent strictement toutes les règles suivantes :

1. Longueur **entre 40 et 50 caractères inclus** (espaces compris).
2. Fidèle au contenu réel de la page (pas de promesse trompeuse).
3. Inclut le **mot-clé principal** en début si identifiable.
4. Ton engageant, crédible et professionnel.
5. Utilise un **séparateur lisible** si nécessaire (préférence : “–”).
6. Aucun mot creux ou formulation générique (exemples interdits : Découvrez, Bienvenue, Explorez, Notre site, etc.).
7. Rédigé dans la **même langue que la page** (${language}).

⚠️ Règles absolues :
- Si le titre fait moins de 40 ou plus de 50 caractères → il est **automatiquement rejeté**.
- Réponds **uniquement** avec les 3 titres, **un par ligne**, sans guillemets, sans explication, sans texte supplémentaire.
- Chaque titre doit respecter strictement toutes les contraintes.
- La deuxième et la troisième titre doit commencer par “- ” et être séparé par un retour à la ligne (\n).
- Exemple de format attendu :
     Titre 1
   - Titre 2
   - Titre 3

Fin des consignes. Analyse le contenu et propose les 3 meta titles conformes.
`;

export const suggestedMetaDescriptionPrompt = (
  content: string,
  language: string,
  isHomepage: boolean,
  siteDescription?: string,
) => `
Tu es un assistant SEO expert spécialisé dans la rédaction de meta descriptions optimisées pour les moteurs de recherche.

Voici un extrait représentatif du contenu d’une page web :
"""
${content}
"""

Langue de la page : ${language}
${isHomepage ? `Description du site (pour contexte) : "${siteDescription}"` : ''}

Ta mission :
Propose **3 nouvelles options de meta description** qui respectent strictement toutes les règles suivantes :

1. Longueur **entre 130 et 140 caractères inclus** (espaces compris).
2. Fidèle au contenu réel de la page (ex. : si c’est une page de contact, mentionne-le clairement).
3. Commence idéalement par le **mot-clé principal** si identifiable.
4. Ton engageant, professionnel et crédible.
5. Séparateurs lisibles uniquement si nécessaire (préférence : “–” ou “|”).
6. Aucun mot creux ou formulation générique (ex. : Découvrez, Bienvenue, Explorez, Notre site, etc.).
7. Rédigé dans la **même langue que la page** (${language}).
8. Suit les **meilleures pratiques SEO 2025**.

⚠️ Règles absolues :
- Ne jamais dépasser 140 caractères par suggestion.
- Si une description fait moins de 140 ou plus de 160 caractères → elle est **automatiquement rejetée**.
- Réponds **uniquement** avec les 3 descriptions, **une par ligne**, sans guillemets, sans explication, sans texte supplémentaire.
- Chaque description doit respecter strictement toutes les contraintes.
- La deuxième et la troisième description doit commencer par “- ” et être séparé par un retour à la ligne (\n).
- Exemple de format attendu :
     Description 1
   - Description 2
   - Description 3

Fin des consignes. Analyse le contenu et propose les 3 meta descriptions conformes.
`;

export const suggestedMetaKeywordPrompt = (
  content: string,
  language: string,
) => `
Tu es un assistant SEO expert spécialisé dans la création de meta keywords optimisés pour les moteurs de recherche.

Voici un extrait représentatif du contenu d’une page web :
"""
${content}
"""

Langue de la page : ${language}

Ta mission :
Propose **3 nouvelles suggestions de meta keywords** qui respectent strictement toutes les règles suivantes :

1. Chaque suggestion contient **4 à 10 mots-clés**, séparés par des virgules.
2. Tous les mots-clés doivent être **pertinents et directement liés** au contenu de la page.
3. Aucun doublon ni variante trop proche (ex. : singulier/pluriel, synonymes évidents, majuscules/minuscules).
4. Les mots-clés doivent être **clairs, concis et représentatifs** du contenu.
5. Respecte la **langue de la page** (${language}).
6. Suit les **meilleures pratiques SEO 2025**.

⚠️ Règles absolues :
- Ne dépasse jamais **10 mots-clés par suggestion**.
- Réponds **uniquement** avec les 3 listes de mots-clés, **une par ligne**, séparées par des virgules.
- Ne donne **aucune explication**, **aucun mot superflu**, **aucune ponctuation en dehors des virgules**.

Fin des consignes. Analyse le contenu et propose les 3 meta keywords conformes.
`;

export const generateLLMPrompt = (siteData: string, customer: Customer) => `
Voici les données du site à synthétiser pour le fichier llms.txt :

Informations Générales :
- Nom du Site : ${customer.website}
- CMS : ${customer.appType}
- Expertise Globale : ${customer.siteDescription}

Contenu des Pages Validées :
${siteData}

Génère le fichier llms.txt maintenant en respectant scrupuleusement la structure demandée.
`;