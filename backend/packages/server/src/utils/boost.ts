import axios from 'axios';
import * as cheerio from 'cheerio';

const { detect } = require('langdetect');

export const sleep = (ms: number) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const testOpenAIKey = async () => {
  const prompt = `Bonjour, comment ça va ?`;

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY_V4}`,
        },
      },
    );

    console.log('response ===> ', response.status);

    return true;
  } catch (error) {
    if (error.response) {
      console.error(`❌ Erreur ${error.response.status} :`);
      console.error(error.response.data);
    } else {
      console.error('❌ Erreur inconnue :', error.message);
    }
    return false;
  }
};

export const openAIService = async (prompt: string, systemPrompt: string) => {
  // const systemPrompt = `Tu es un expert SEO de 2025. Tes réponses sont basées sur les guidelines officielles de Google, ainsi que celles de Search Engine Land, Moz et Ahrefs.`;

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY_V4}`,
        },
      },
    );

    return response.data.choices[0].message.content.trim();
  } catch (error) {
    console.error({ error });
    return {
      status: 'error',
      message: 'Error_with_openai',
    };
  }
};

export const getContentByUrl = async (url: string) => {
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0',
        'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      },
    });

    const html = response.data;
    const $ = cheerio.load(html);

    // 2. Récupère le titre de la page
    const title =
      $('h1').first().text().trim() ||
      $('head > title').text().trim() ||
      $('title').text().toLowerCase() ||
      'Sans titre';

    $(
      'script, style, iframe, noscript, link, meta, header, footer, nav, aside, svg',
    ).remove();

    $('[style*="display:none"], [style*="visibility:hidden"]').remove();

    const bodyText = $('main').text() || $('body').text();

    const cleanText = bodyText
      .replace(/[\t\r\n]+/g, ' ')
      .replace(/ {2,}/g, ' ')
      .trim();

    console.log('title', { title });
    console.log('cleanText', { cleanText });

    // 2. Tente de détecter la langue depuis le HTML
    let lang =
      $('html').attr('lang') || // attribut lang du HTML
      $('link[rel="alternate"][hreflang]').attr('hreflang') || // lien alternate hreflang
      '';

    // 3. Si pas de langue trouvée, détecte automatiquement
    if (!lang) {
      const francLang = detect(cleanText);

      lang = francLang !== 'und' ? francLang : 'unknown';
    }

    const parsed = new URL(url);
    const isLikelyHomepageUrl =
      parsed.pathname === '/' ||
      parsed.pathname === '' ||
      parsed.pathname.toLowerCase() === '/index.html' ||
      parsed.pathname.toLowerCase() === '/index.php';

    // const title = $('title').text().toLowerCase();
    const ogType = $('meta[property="og:type"]').attr('content');
    const metaDescription =
      $('meta[name="description"]').attr('content')?.toLowerCase() || '';

    const isLikelyHomepageContent =
      title.includes('accueil') ||
      title.includes('home') ||
      ogType === 'website' ||
      metaDescription.includes('page d’accueil') ||
      metaDescription.includes('homepage');

    const isHomepage = isLikelyHomepageUrl || isLikelyHomepageContent;

    return {
      content: cleanText,
      language: lang,
      isHomepage,
    };
  } catch (error) {
    console.warn(`[getContentByUrl] Failed to fetch ${url}`);
    if (axios.isAxiosError(error)) {
      console.warn(`[Axios error] ${error.message}`);
      if (error.response) {
        console.warn(`[Status] ${error.response.status}`);
      }
    } else {
      console.warn(`[Unknown error]`, error);
    }
    return null;
  }
};
