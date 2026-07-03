export const generateSiteDescription = (url: string, urlList: string) => `
  Analyse le site WordPress à l'adresse ${url} ainsi que les cinq derniers articles publiés (${urlList}), et déduis-en uniquement la thématique principale. 
  Donne une courte expression représentant la thématique globale du site, sans phrase complète, justification, ni introduction. 
  Réponds uniquement par la thématique. 
`;
