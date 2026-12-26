import { lookup } from 'dns/promises';
import net from 'net';
import type { CompanyResearchResult } from '../src/types/letter.ts';

// Recherche d'entreprise sans clé API payante :
// - Moteur de recherche HTML public (Bing, puis DuckDuckGo Lite en secours)
// - Lecture du site officiel trouvé (texte uniquement, jamais exécuté)
// - Géocodage gratuit OpenStreetMap Nominatim (sans clé)
// Protection SSRF stricte : aucune URL fournie par l'utilisateur n'est
// récupérée directement, et chaque redirection est revalidée.

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const NOMINATIM_UA = 'LettMotes/1.0 (https://lettmotes.vercel.app)';
const FETCH_TIMEOUT_MS = 8000;
const MAX_RESPONSE_BYTES = 1_500_000;
const MAX_REDIRECTS = 3;
const MAX_EXCERPT_CHARS = 1800;

// Domaines qui ne sont jamais le site officiel d'une entreprise
const EXCLUDED_HOST_PARTS = [
  'facebook.', 'instagram.', 'linkedin.', 'twitter.', 'x.com', 'youtube.',
  'tiktok.', 'wikipedia.', 'indeed.', 'rekrute.', 'emploi', 'job',
  'glassdoor.', 'monster.', 'bayt.', 'optioncarriere', 'annuaire',
  'pagesjaunes', 'kompass.', 'societe.com', 'pappers.', 'infogreffe',
  'google.', 'bing.', 'duckduckgo.', 'yahoo.', 'amazon.', 'apple.',
  'play.google', 'crunchbase.', 'zoominfo.', 'dnb.com', 'bloomberg.',
  'lefigaro', 'lemonde', 'journal', 'presse', 'news', 'actualites',
  'wikipedia', 'wikidata', 'openstreetmap', 'tripadvisor', 'yelp.',
];

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 0 || a === 10 || a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }
  const lower = ip.toLowerCase();
  return (
    lower === '::1' || lower === '::' ||
    lower.startsWith('fe80:') || lower.startsWith('fc') ||
    lower.startsWith('fd') || lower.startsWith('::ffff:127.') ||
    lower.startsWith('::ffff:10.') || lower.startsWith('::ffff:192.168.')
  );
}

async function assertPublicUrl(url: URL): Promise<void> {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Protocole non autorisé');
  }
  const host = url.hostname.toLowerCase();
  if (
    host === 'localhost' || host.endsWith('.local') ||
    host.endsWith('.internal') || host === ''
  ) {
    throw new Error('Hôte non autorisé');
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error('Adresse IP privée interdite');
    return;
  }
  const records = await lookup(host, { all: true });
  if (records.length === 0) throw new Error('Hôte introuvable');
  for (const record of records) {
    if (isPrivateIp(record.address)) {
      throw new Error('Adresse IP privée interdite');
    }
  }
}

// Récupération sûre : validation SSRF à chaque redirection, délai et taille bornés.
export async function safeFetchText(
  rawUrl: string,
  accept = 'text/html,application/xhtml+xml'
): Promise<{ finalUrl: string; text: string; contentType: string }> {
  let current = new URL(rawUrl);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicUrl(current);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    let response: Response;
    try {
      response = await fetch(current.toString(), {
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': BROWSER_UA,
          Accept: accept,
          'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.6',
        },
      });
    } finally {
      clearTimeout(timer);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location || hop === MAX_REDIRECTS) {
        throw new Error('Redirection non suivie');
      }
      current = new URL(location, current);
      continue;
    }
    if (!response.ok) {
      throw new Error(`Réponse HTTP ${response.status}`);
    }
    const contentType = response.headers.get('content-type') || '';
    if (
      !contentType.includes('text/html') &&
      !contentType.includes('application/xhtml') &&
      !contentType.includes('application/json') &&
      !contentType.includes('text/plain')
    ) {
      throw new Error('Type de contenu non autorisé');
    }
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > MAX_RESPONSE_BYTES) {
      throw new Error('Réponse trop volumineuse');
    }
    return {
      finalUrl: current.toString(),
      text: new TextDecoder('utf-8', { fatal: false }).decode(buffer),
      contentType,
    };
  }
  throw new Error('Trop de redirections');
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) =>
      String.fromCodePoint(Number(n))
    );
}

function htmlToText(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMeta(html: string): { title: string; description: string } {
  const title = decodeHtmlEntities(
    html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ''
  ).replace(/\s+/g, ' ').trim();
  const description = decodeHtmlEntities(
    html.match(
      /<meta[^>]+(?:name|property)=["'](?:description|og:description)["'][^>]+content=["']([^"']*)["']/i
    )?.[1] ||
      html.match(
        /<meta[^>]+content=["']([^"']*)["'][^>]+(?:name|property)=["'](?:description|og:description)["']/i
      )?.[1] ||
      ''
  ).replace(/\s+/g, ' ').trim();
  return { title, description };
}

function normalizeToken(text: string): string {
  return text
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]/g, '');
}

function companyTokens(companyName: string): string[] {
  const stop = new Set([
    'holding', 'company', 'societe', 'entreprise',
    'sarl', 'sa', 'sas', 'the', 'de', 'du', 'des',
    'et', 'and', 'international', 'services', 'solutions',
  ]);
  return companyName
    .split(/[^A-Za-zÀ-ÿ0-9]+/)
    .map(normalizeToken)
    .filter((t) => t.length >= 2 && !stop.has(t));
}

interface SearchHit { url: string; title: string }

function parseBingResults(html: string): SearchHit[] {
  const hits: SearchHit[] = [];
  const regex = /<h2[^>]*>\s*<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null && hits.length < 12) {
    let href = decodeHtmlEntities(match[1]);
    // Les liens Bing passent par /ck/a?...&u=a1<base64url de l'URL réelle>
    try {
      const parsed = new URL(href);
      const u = parsed.searchParams.get('u');
      if (u && u.startsWith('a1')) {
        href = Buffer.from(u.slice(2), 'base64url').toString('utf-8');
      }
    } catch { /* lien ignoré plus bas si invalide */ }
    hits.push({ url: href, title: htmlToText(match[2]) });
  }
  return hits;
}

function parseDuckDuckGoResults(html: string): SearchHit[] {
  const hits: SearchHit[] = [];
  const regex = /<a[^>]+href=["']([^"']+)["'][^>]*class=["'][^"']*result-link[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
  const fallback = /<a[^>]+class=["'][^"']*result__a[^"']*["'][^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const re of [regex, fallback]) {
    let match: RegExpExecArray | null;
    while ((match = re.exec(html)) !== null && hits.length < 12) {
      let href = decodeHtmlEntities(match[1]);
      try {
        const parsed = new URL(href, 'https://duckduckgo.com');
        const uddg = parsed.searchParams.get('uddg');
        if (uddg) href = uddg;
      } catch { /* ignoré plus bas */ }
      hits.push({ url: href, title: htmlToText(match[2]) });
    }
    if (hits.length > 0) break;
  }
  return hits;
}

async function searchWeb(query: string): Promise<SearchHit[]> {
  const encoded = encodeURIComponent(query);
  // Bing d'abord (fonctionne depuis les IP de datacenter), DuckDuckGo en secours
  try {
    const { text } = await safeFetchText(
      `https://www.bing.com/search?q=${encoded}&setlang=fr`
    );
    const hits = parseBingResults(text);
    if (hits.length > 0) return hits;
  } catch { /* secours ci-dessous */ }
  try {
    const { text } = await safeFetchText(
      `https://lite.duckduckgo.com/lite/?q=${encoded}`
    );
    return parseDuckDuckGoResults(text);
  } catch {
    return [];
  }
}

function scoreHit(hit: SearchHit, tokens: string[], city: string): number {
  let url: URL;
  try {
    url = new URL(hit.url);
  } catch {
    return -1;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return -1;
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (EXCLUDED_HOST_PARTS.some((part) => host.includes(part))) return -1;
  const hostNorm = normalizeToken(host.split('.')[0]);
  const titleNorm = normalizeToken(hit.title);
  let score = 0;
  for (const token of tokens) {
    if (hostNorm === token) score += 50;
    else if (hostNorm.includes(token)) score += 30;
    if (titleNorm.includes(token)) score += 10;
  }
  if (tokens.length > 1 && hostNorm.includes(tokens.join(''))) score += 40;
  if (host.endsWith('.ma')) score += 15;
  if (tokens.every((token) => titleNorm.includes(token))) score += 20;
  if (url.pathname === '/' || url.pathname === '') score += 5;
  if (city && normalizeToken(hit.title).includes(normalizeToken(city))) score += 5;
  return score;
}

interface GeocodeResult {
  city: string;
  region: string;
  country: string;
  displayName: string;
}

// API gratuite OpenStreetMap Nominatim (sans clé). Une requête à la fois.
async function geocode(query: string): Promise<GeocodeResult | null> {
  if (!query.trim()) return null;
  try {
    const url =
      'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&q=' +
      encodeURIComponent(query);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    let response: Response;
    try {
      response = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': NOMINATIM_UA, Accept: 'application/json' },
      });
    } finally {
      clearTimeout(timer);
    }
    if (!response.ok) return null;
    const data = (await response.json()) as Array<{
      display_name?: string;
      address?: Record<string, string>;
    }>;
    const first = data[0];
    if (!first) return null;
    const address = first.address || {};
    // Nettoyer les noms multilingues type "Casablanca ⵜⴰⴷⴷⴰⵔⵜ ... الدار البيضاء"
    const clean = (value: string) =>
      value.replace(/[^\p{L}\p{N}\s\-']/gu, ' ').replace(/\s+/g, ' ').trim()
        .split(' ')
        .filter((word) => /[A-Za-zÀ-ÿ]/.test(word))
        .join(' ') || value;
    return {
      city: clean(
        address.city || address.town || address.village ||
        address.municipality || address.county || ''
      ),
      region: clean(address.state || address.region || ''),
      country: clean(address.country || ''),
      displayName: first.display_name || '',
    };
  } catch {
    return null;
  }
}

function findAboutLinks(html: string, baseUrl: string): string[] {
  const links: string[] = [];
  const regex = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  const base = new URL(baseUrl);
  while ((match = regex.exec(html)) !== null && links.length < 2) {
    const label = htmlToText(match[2]).toLowerCase();
    const href = decodeHtmlEntities(match[1]);
    if (
      /(à propos|a propos|qui sommes|about|présentation|presentation|contact|notre entreprise|le groupe)/.test(
        label + ' ' + href.toLowerCase()
      )
    ) {
      try {
        const resolved = new URL(href, base);
        if (resolved.hostname === base.hostname && resolved.toString() !== baseUrl) {
          links.push(resolved.toString());
        }
      } catch { /* lien invalide ignoré */ }
    }
  }
  return [...new Set(links)];
}

export async function researchCompany(params: {
  companyName: string;
  city?: string;
  candidateCity?: string;
}): Promise<CompanyResearchResult> {
  const companyName = params.companyName.trim().slice(0, 120);
  const cityHint = (params.city || '').trim().slice(0, 80);
  const candidateCityHint = (params.candidateCity || '').trim().slice(0, 80);

  const empty: CompanyResearchResult = {
    found: false,
    companyName,
    websiteUrl: '',
    activityExcerpt: '',
    city: cityHint,
    region: '',
    country: '',
    addressLine: '',
    candidateCity: candidateCityHint,
    sourceUrls: [],
    message:
      "Aucun site officiel fiable n'a été trouvé pour cette entreprise. La lettre restera générale, sans information inventée.",
  };
  if (companyName.length < 2) {
    return { ...empty, message: "Nom d'entreprise manquant pour la recherche." };
  }

  const tokens = companyTokens(companyName);

  // Localisation gratuite (Nominatim) d'abord : elle sert d'ancre pour
  // rejeter les entreprises homonymes d'un autre pays.
  let geo = await geocode(
    [companyName, cityHint].filter(Boolean).join(', ') || cityHint
  ).catch(() => null);
  if (cityHint && geo && normalizeToken(geo.city) !== normalizeToken(cityHint)) {
    geo = (await geocode(cityHint)) || geo;
  }
  if (!geo && cityHint) geo = await geocode(cityHint);

  const queries = [
    `${companyName} ${cityHint} site officiel`.trim(),
    `"${companyName}" ${cityHint || 'Maroc'}`.trim(),
    `${companyName} entreprise ${cityHint || 'Maroc'}`.trim(),
  ];
  const seenHits = new Set<string>();
  const allHits: SearchHit[] = [];
  for (const query of queries) {
    for (const hit of await searchWeb(query)) {
      if (!seenHits.has(hit.url)) {
        seenHits.add(hit.url);
        allHits.push(hit);
      }
    }
    const best = Math.max(
      0,
      ...allHits.map((hit) => scoreHit(hit, tokens, cityHint))
    );
    if (best >= 45) break;
  }
  const ranked = allHits
    .map((hit) => ({ hit, score: scoreHit(hit, tokens, cityHint) }))
    .filter((entry) => entry.score >= 25)
    .sort((a, b) => b.score - a.score);

  // Candidats directs : domaine officiel deviné depuis le nom
  // (ex. "OCP Group" -> ocpgroup.ma), vérifiés par leur contenu réel.
  const joined = tokens.join('');
  const guessBases = [...new Set([joined, tokens[0] || '', tokens.slice(0, 2).join('')])]
    .filter((base) => base.length >= 3);
  const guessedUrls: string[] = [];
  for (const base of guessBases) {
    for (const tld of ['ma', 'com', 'co.ma', 'fr']) {
      guessedUrls.push(`https://www.${base}.${tld}/`);
    }
  }
  const candidateUrls = [
    ...guessedUrls,
    ...ranked.slice(0, 4).map((entry) => entry.hit.url),
  ].filter((url, index, arr) => arr.indexOf(url) === index);

  let websiteUrl = '';
  let activityExcerpt = '';
  const sourceUrls: string[] = [];

  const verifyContent = (text: string): boolean => {
    const norm = normalizeToken(text);
    // Tous les mots significatifs du nom doivent apparaître dans la page
    // (évite "Maroc Telecom" -> portail maroc.ma sans "telecom").
    if (!tokens.every((token) => norm.includes(token))) return false;
    if (!cityHint) return true;
    // Ancrage géographique selon le pays géocodé de la ville visée,
    // pour éviter les homonymes étrangers (ex. un autre "OCP" en France).
    const country = normalizeToken(geo?.country || '');
    if (country === 'maroc' || country === 'morocco') {
      return (
        norm.includes('maroc') ||
        norm.includes('morocco') ||
        norm.includes(normalizeToken(cityHint))
      );
    }
    if (country) {
      return norm.includes(country) || norm.includes(normalizeToken(cityHint));
    }
    return norm.includes(normalizeToken(cityHint));
  };

  for (const candidateUrl of candidateUrls.slice(0, 10)) {
    try {
      const home = await safeFetchText(candidateUrl);
      const meta = extractMeta(home.text);
      const bodyText = htmlToText(home.text);
      const parts = [meta.title, meta.description, bodyText.slice(0, 4000)]
        .filter((part) => part && part.length > 20);
      const combined = parts.join(' — ');
      if (combined.length < 80 || !verifyContent(combined)) continue;
      websiteUrl = home.finalUrl;
      sourceUrls.push(home.finalUrl);
      activityExcerpt = combined;

      for (const aboutUrl of findAboutLinks(home.text, home.finalUrl)) {
        try {
          const about = await safeFetchText(aboutUrl);
          const aboutText = htmlToText(about.text).slice(0, 3000);
          if (aboutText.length > 100) {
            activityExcerpt += ' ' + aboutText;
            sourceUrls.push(about.finalUrl);
          }
        } catch { /* page secondaire optionnelle */ }
      }
      break;
    } catch {
      continue;
    }
  }

  activityExcerpt = activityExcerpt.replace(/\s+/g, ' ').trim()
    .slice(0, MAX_EXCERPT_CHARS);

  // Ville du candidat via la même API gratuite
  let candidateCity = candidateCityHint;
  if (candidateCityHint) {
    // Respecter la limite d'usage Nominatim (1 requête/seconde)
    await new Promise((resolve) => setTimeout(resolve, 1100));
    const candidateGeo = await geocode(candidateCityHint);
    if (candidateGeo?.city) candidateCity = candidateGeo.city;
  }

  if (!websiteUrl) {
    return {
      ...empty,
      city: geo?.city || cityHint,
      region: geo?.region || '',
      country: geo?.country || '',
      candidateCity,
    };
  }

  return {
    found: true,
    companyName,
    websiteUrl,
    activityExcerpt,
    city: geo?.city || cityHint,
    region: geo?.region || '',
    country: geo?.country || '',
    addressLine: '',
    candidateCity,
    sourceUrls,
    message: 'Site officiel trouvé et lu par LettMotes.',
  };
}
