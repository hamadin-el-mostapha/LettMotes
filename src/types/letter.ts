export type WritingTone = 'classique' | 'dynamique' | 'executif';

export type LetterFont = 'serif' | 'sans';

export interface SenderInfo {
  fullName: string;
  address: string;
  phone: string;
  email: string;
}

export interface RecipientInfo {
  companyName: string;
  contactOrDepartment: string;
  address: string;
}

export interface CoverLetterData {
  sender: SenderInfo;
  recipient: RecipientInfo;
  dateAndPlace: string;
  subject: string;
  salutation: string;
  introduction: string;
  bodyParagraphs: string[];
  conclusion: string;
  closingFormula: string;
  signature: string;
}

export interface LetterAnalysis {
  targetRole: string;
  matchedSkills: string[];
  relevantExperiences: string[];
  missingInformation: string[];
}


export interface CompatibilityAnalysis {
  targetRole: string;
  matchedSkills: string[];
  unmentionedSkills: string[];
  requiredSkills: string[];
  relevantExperiences: string[];
  compatibilitySummary: string;
  // Extraits de l'offre / du CV (chaîne vide si non mentionnés)
  companyName: string;
  companyCity: string;
  candidateCity: string;
}

// Résultat de la recherche automatique de l'entreprise (site officiel lu
// par le serveur + localisation gratuite OpenStreetMap Nominatim)
export interface CompanyResearchResult {
  found: boolean;
  companyName: string;
  websiteUrl: string;
  activityExcerpt: string;
  city: string;
  region: string;
  country: string;
  addressLine: string;
  candidateCity: string;
  sourceUrls: string[];
  message: string;
}


export interface GeneratedLetterResponse {
  letter: CoverLetterData;
  analysis: LetterAnalysis;
}

export interface SavedLetterEntry {
  id: string;
  title: string;
  companyName: string;
  createdAt: string;
  letter: CoverLetterData;
  analysis: LetterAnalysis;
  tone: WritingTone;
}
