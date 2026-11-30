import {
  CivicCategory,
  CategoryInfo,
  ParsedComplaintResult,
} from '../types/complaint';

export const CATEGORIES: Record<CivicCategory, CategoryInfo> = {
  garbage: {
    id: 'garbage',
    nameEn: 'Garbage & Waste Disposal',
    nameMl: 'മാലിന്യ സംസ്കരണ പ്രശ്നം',
    icon: 'Trash2',
    color: 'emerald',
    keywordsEn: [
      'garbage',
      'trash',
      'waste',
      'dump',
      'bin',
      'litter',
      'kachra',
      'smell',
      'plastic',
      'rotting',
      'debris',
    ],
    keywordsMl: [
      'മാലിന്യം',
      'ചവറ്',
      'വേസ്റ്റ്',
      'ഡമ്പ്',
      'നാറ്റം',
      'കുപ്പത്തൊട്ടി',
      'മാലിന്യങ്ങൾ',
    ],
  },

  water_leakage: {
    id: 'water_leakage',
    nameEn: 'Drinking Water & Pipe Leakage',
    nameMl: 'കുടിവെള്ളം & പൈപ്പ് ചോർച്ച',
    icon: 'Droplets',
    color: 'sky',
    keywordsEn: [
      'water',
      'leak',
      'leakage',
      'pipe',
      'pipeline',
      'tap',
      'supply',
      'burst',
      'tank',
      'drinking water',
      'jal',
    ],
    keywordsMl: [
      'വെള്ളം',
      'പൈപ്പ്',
      'ചോർച്ച',
      'കുടിവെള്ളം',
      'പൊട്ടി',
      'ടാപ്പ്',
    ],
  },

  drainage: {
    id: 'drainage',
    nameEn: 'Drainage & Sewage Overflow',
    nameMl: 'ഡ്രെയിനേജ് & ഓവുചാൽ തടസ്സം',
    icon: 'Waves',
    color: 'amber',
    keywordsEn: [
      'drain',
      'drainage',
      'sewage',
      'gutter',
      'overflow',
      'clog',
      'clogged',
      'stagnant',
      'sewer',
      'manhole',
      'waterlogging',
    ],
    keywordsMl: [
      'ഡ്രെയിനേജ്',
      'ഓവുചാൽ',
      'അഴുക്കുചാൽ',
      'മലിനജലം',
      'തടസ്സം',
      'ഓട',
      'വെള്ളക്കെട്ട്',
    ],
  },

  streetlights: {
    id: 'streetlights',
    nameEn: 'Streetlights & Electrical Poles',
    nameMl: 'തെരുവ് വിളക്ക് & വൈദ്യുതി പോസ്റ്റ്',
    icon: 'Lightbulb',
    color: 'yellow',
    keywordsEn: [
      'streetlight',
      'street light',
      'light',
      'pole',
      'dark',
      'bulb',
      'lamp',
      'electric',
      'wire',
      'flickering',
      'broken light',
    ],
    keywordsMl: [
      'തെരുവ് വിളക്ക്',
      'വിളക്ക്',
      'ലൈറ്റ്',
      'പോസ്റ്റ്',
      'വൈദ്യുതി',
      'പ്രകാശമില്ല',
      'കത്തുന്നില്ല',
    ],
  },

  potholes: {
    id: 'potholes',
    nameEn: 'Potholes & Damaged Roads',
    nameMl: 'റോഡ് കുഴികൾ & കേടുപാടുകൾ',
    icon: 'AlertCircle',
    color: 'rose',
    keywordsEn: [
      'pothole',
      'potholes',
      'road',
      'tar',
      'crack',
      'asphalt',
      'accident',
      'speed breaker',
      'broken road',
      'gadda',
      'ditch',
    ],
    keywordsMl: [
      'കുഴി',
      'റോഡ്',
      'കുഴികൾ',
      'ടാർ',
      'പൊട്ടിപ്പൊളിഞ്ഞ',
      'ഗതാഗതതടസ്സം',
    ],
  },

  other: {
    id: 'other',
    nameEn: 'General Civic Grievance',
    nameMl: 'മറ്റു പൊതുപരാതികൾ',
    icon: 'HelpCircle',
    color: 'indigo',
    keywordsEn: [
      'issue',
      'problem',
      'civic',
      'complaint',
      'help',
      'corporation',
      'panchayat',
    ],
    keywordsMl: [
      'പരാതി',
      'പ്രശ്നം',
      'സഹായം',
      'പഞ്ചായത്ത്',
      'കോർപ്പറേഷൻ',
    ],
  },
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsEnglishKeyword(text: string, keyword: string): boolean {
  const escaped = escapeRegExp(keyword.toLowerCase());
  const expression = new RegExp(
    `(^|[^a-z0-9])${escaped}($|[^a-z0-9])`,
    'i'
  );

  return expression.test(text);
}

/**
 * Identifies the most likely civic complaint category.
 */
export function extractCategory(text: string): CivicCategory {
  const lower = text.toLowerCase();

  let bestCategory: CivicCategory = 'other';
  let maxMatches = 0;

  (Object.keys(CATEGORIES) as CivicCategory[]).forEach((catKey) => {
    if (catKey === 'other') return;

    const category = CATEGORIES[catKey];
    let matches = 0;

    category.keywordsEn.forEach((keyword) => {
      if (containsEnglishKeyword(lower, keyword)) {
        matches += 2;
      }
    });

    category.keywordsMl.forEach((keyword) => {
      if (text.includes(keyword)) {
        matches += 3;
      }
    });

    if (matches > maxMatches) {
      maxMatches = matches;
      bestCategory = catKey;
    }
  });

  return bestCategory;
}

/**
 * Extracts a location from the user's original complaint.
 * Returns null when the location is not sufficiently clear.
 */
export function extractInitialLocation(text: string): string | null {
  const trimmed = text.trim();

  if (trimmed.length < 5) {
    return null;
  }

  const englishLocationRegex =
    /\b(?:in front of|next to|near|opposite|behind|around|beside|outside|inside|at|in|by|on)\s+(.+?)(?=\s+(?:because|but|however|and then|so)\b|[.!?;]|$)/i;

  const englishMatch = trimmed.match(englishLocationRegex);

  if (englishMatch?.[1]) {
    let candidate = englishMatch[1]
      .trim()
      .replace(/^[,:\s]+/, '')
      .replace(/[.,!?;:]+$/, '')
      .replace(/\s+/g, ' ')
      .replace(/^(?:the|a|an)\s+/i, '');

    const words = candidate.split(/\s+/);

    const invalidCandidates = [
      'problem',
      'the problem',
      'an issue',
      'this issue',
      'my problem',
    ];

    if (
      candidate.length >= 3 &&
      words.length <= 12 &&
      !invalidCandidates.includes(candidate.toLowerCase())
    ) {
      return candidate;
    }
  }

  // Malayalam locations with common landmark suffixes.
  const malayalamLocationRegex =
    /([\p{L}\d]+(?:[\s-]+[\p{L}\d]+){0,5}\s+(?:അടുത്ത്|സമീപം|മുൻപിൽ|മുന്നിൽ|ഭാഗത്ത്|റോഡിൽ|കവലയിൽ|ജംഗ്ഷനിൽ))/u;

  const malayalamMatch = trimmed.match(malayalamLocationRegex);

  if (malayalamMatch?.[1]) {
    return malayalamMatch[1].trim();
  }

  // Also handle phrases where the location marker comes first.
  const malayalamAfterMarker =
    /(?:അടുത്ത്|സമീപം|മുൻപിൽ|മുന്നിൽ)\s+([\p{L}\d]+(?:[\s-]+[\p{L}\d]+){0,5})/u;

  const afterMarkerMatch = trimmed.match(malayalamAfterMarker);

  if (afterMarkerMatch?.[1]) {
    return afterMarkerMatch[1].trim();
  }

  return null;
}

/**
 * Interprets spoken confirmation.
 */
export function checkVoiceConfirmation(
  text: string
): 'yes' | 'no' | 'unclear' {
  const normalized = text
    .toLowerCase()
    .replace(/[.,!?;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const containsToken = (token: string): boolean => {
    return (
      normalized === token ||
      normalized.startsWith(`${token} `) ||
      normalized.endsWith(` ${token}`) ||
      normalized.includes(` ${token} `)
    );
  };

  const noTokens = [
    'no',
    'nope',
    'not',
    'cancel',
    'stop',
    'wrong',
    'dont',
    "don't",
    'change',
    'nahi',
    'galat',
    'ruko',
    'അല്ല',
    'വേണ്ട',
    'ഇല്ല',
    'തെറ്റാണ്',
    'മാറ്റണം',
  ];

  const yesTokens = [
    'yes',
    'yeah',
    'yep',
    'confirm',
    'correct',
    'proceed',
    'submit',
    'okay',
    'ok',
    'haan',
    'sahi hai',
    'theek hai',
    'done',
    'അതെ',
    'ശരി',
    'ശരിയാണ്',
    'കൺഫേം',
    'സബ്മിറ്റ്',
  ];

  // Check negative responses first to prevent accidental confirmation.
  if (noTokens.some(containsToken)) {
    return 'no';
  }

  if (yesTokens.some(containsToken)) {
    return 'yes';
  }

  return 'unclear';
}

/**
 * Combines category and location extraction.
 */
export function parseComplaintText(
  text: string
): ParsedComplaintResult {
  const category = extractCategory(text);
  const location = extractInitialLocation(text);

  return {
    category,
    description: text.trim(),
    location,
    confidence: location ? 'high' : 'medium',
  };
}