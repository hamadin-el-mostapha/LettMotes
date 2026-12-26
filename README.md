# LettMotes — Générateur de lettres de motivation IA

**Démo en ligne : https://lettmotes.vercel.app**

LettMotes analyse votre CV et une offre d'emploi, évalue leur compatibilité
(compétences correspondantes, compétences non mentionnées), puis génère une
lettre de motivation française personnalisée, modifiable et exportable en
**PDF** ou **Word (.docx)**.

## Fonctionnalités

- Import du CV en PDF ou DOCX (5 Mo max), y compris les PDF scannés
- Offre d'emploi collée en texte ou importée en fichier
- Analyse de compatibilité avant génération, avec confirmation des
  compétences que vous possédez sans les avoir écrites dans le CV
- Recherche automatique de l'entreprise : le nom est extrait de l'offre
  (modifiable si l'IA se trompe), le site officiel est cherché et lu par
  le serveur pour personnaliser la lettre avec son activité réelle, et
  la ville est localisée via l'API gratuite OpenStreetMap Nominatim
- Trois tons d'écriture : Classique, Dynamique, Exécutif
- Aperçu A4 éditable, historique local des lettres, mode sombre
- Export PDF et Word

## Confidentialité et sécurité

- Les CV sont traités **en mémoire uniquement** : aucun fichier n'est écrit
  sur le disque ni conservé après la requête
- Validation des fichiers par signature réelle (octets magiques), garde
  anti « zip bomb » et refus des documents contenant des macros
- Protection contre les abus : limite de requêtes IA par IP (10 min et
  quotidienne) et refus des appels API venant d'autres sites
- L'IA n'invente aucune compétence ni expérience : elle utilise uniquement
  le contenu du CV et de l'offre, et signale les informations manquantes
- La recherche d'entreprise est protégée contre les requêtes vers des
  adresses internes (SSRF) : protocoles et IP privées bloqués, chaque
  redirection revalidée, délai et taille de réponse bornés

## Stack technique

- **Front-end** : React 19, TypeScript, Vite, Tailwind CSS 4, Lucide
- **Back-end** : Express (fonction serverless Vercel), Multer, Zod
- **IA** : Google Gemini (`@google/genai`), réponses JSON structurées
- **Documents** : unpdf (PDF), Mammoth (DOCX), jsPDF et docx (export)

## Lancer en local

```bash
npm install
cp .env.example .env.local   # puis renseigner GEMINI_API_KEY
npm run dev
```

Variables d'environnement :

| Variable         | Requise | Description                                      |
| ---------------- | ------- | ------------------------------------------------ |
| `GEMINI_API_KEY` | Oui     | Clé API Google Gemini                            |
| `GEMINI_MODEL`   | Non     | Modèle Gemini (défaut : `gemini-3.5-flash-lite`) |

## Déploiement

Le projet est déployé sur Vercel : le front-end Vite est servi en statique
et `api/[...path].ts` expose l'application Express en fonction serverless.
Pensez à définir `GEMINI_API_KEY` (et éventuellement `GEMINI_MODEL`) dans
les variables d'environnement du projet Vercel, puis redéployer.

---

Projet réalisé par [Hamadin El Mostapha](https://github.com/hamadin-el-mostapha),
étudiant en développement digital au CMC Béni Mellal.
