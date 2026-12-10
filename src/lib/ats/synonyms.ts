/**
 * Bidirectional synonym & alias dictionary for deterministic ATS matching.
 * All matching runs 100% offline with zero external API calls.
 */

export const SKILL_SYNONYM_GROUPS: ReadonlyArray<ReadonlyArray<string>> = [
  // Software & Cloud
  ['js', 'javascript', 'ecmascript'],
  ['ts', 'typescript'],
  ['py', 'python', 'python3'],
  ['react', 'react.js', 'reactjs'],
  ['next', 'next.js', 'nextjs'],
  ['node', 'node.js', 'nodejs'],
  ['vue', 'vue.js', 'vuejs'],
  ['angular', 'angularjs'],
  ['k8s', 'kubernetes'],
  ['docker', 'containerization', 'containers'],
  ['aws', 'amazon web services'],
  ['gcp', 'google cloud', 'google cloud platform'],
  ['azure', 'microsoft azure'],
  ['ci/cd', 'continuous integration', 'continuous delivery', 'continuous deployment'],
  ['rest', 'rest api', 'restful', 'restful api', 'restful apis'],
  ['graphql', 'gql'],
  ['sql', 'structured query language'],
  ['postgres', 'postgresql'],
  ['mongo', 'mongodb'],
  ['redis', 'in-memory cache'],
  ['ml', 'machine learning'],
  ['dl', 'deep learning'],
  ['nlp', 'natural language processing'],
  ['cv', 'computer vision'],
  ['llm', 'large language model', 'large language models'],
  ['db', 'database', 'databases'],
  ['oop', 'object-oriented programming', 'object oriented programming'],
  ['tdd', 'test-driven development', 'test driven development'],
  ['qa', 'quality assurance', 'software testing'],
  ['ui', 'user interface'],
  ['ux', 'user experience'],
  ['ui/ux', 'ux/ui', 'product design'],
  ['html', 'html5'],
  ['css', 'css3'],
  ['tailwind', 'tailwindcss', 'tailwind css'],
  ['git', 'version control'],
  ['gh', 'github'],
  ['linux', 'unix'],
  ['c#', 'csharp', 'c sharp'],
  ['c++', 'cpp'],
  ['golang', 'go'],

  // Product, Business, Finance & Marketing
  ['pm', 'product management', 'product manager', 'project management', 'project manager'],
  ['agile', 'scrum', 'kanban'],
  ['okr', 'okrs', 'objectives and key results'],
  ['kpi', 'kpis', 'key performance indicators'],
  ['roi', 'return on investment'],
  ['p&l', 'profit and loss'],
  ['fp&a', 'financial planning and analysis'],
  ['gaap', 'generally accepted accounting principles'],
  ['cpa', 'certified public accountant'],
  ['cfa', 'chartered financial analyst'],
  ['b2b', 'business-to-business', 'business to business'],
  ['b2c', 'business-to-consumer', 'business to consumer'],
  ['saas', 'software as a service'],
  ['crm', 'customer relationship management', 'salesforce'],
  ['erp', 'enterprise resource planning', 'sap'],
  ['seo', 'search engine optimization'],
  ['sem', 'search engine marketing'],
  ['ppc', 'pay-per-click', 'pay per click'],
  ['cro', 'conversion rate optimization'],
  ['ms excel', 'excel', 'microsoft excel'],
  ['power bi', 'powerbi'],
  ['scm', 'supply chain management'],
  ['hr', 'human resources', 'people operations'],
  ['hris', 'human resource information system'],

  // Healthcare, Legal, Trades & Operations
  ['rn', 'registered nurse'],
  ['lpn', 'licensed practical nurse'],
  ['ehr', 'electronic health records', 'electronic health record'],
  ['emr', 'electronic medical records', 'electronic medical record'],
  ['hipaa', 'health insurance portability and accountability act'],
  ['bls', 'basic life support'],
  ['acls', 'advanced cardiac life support'],
  ['icu', 'intensive care unit'],
  ['ed', 'emergency department', 'er', 'emergency room'],
  ['sop', 'sops', 'standard operating procedure', 'standard operating procedures'],
  ['osha', 'occupational safety and health administration'],
  ['hvac', 'heating ventilation and air conditioning'],
  ['cad', 'autocad', 'computer-aided design'],
  ['sla', 'service level agreement', 'service level agreements'],
  ['csat', 'customer satisfaction'],
  ['nps', 'net promoter score'],
];

const NORMALIZED_TERM_TO_CANONICAL = new Map<string, string>();
const CANONICAL_TO_ALIASES = new Map<string, ReadonlyArray<string>>();

function initIndex(): void {
  if (NORMALIZED_TERM_TO_CANONICAL.size > 0) return;

  for (const group of SKILL_SYNONYM_GROUPS) {
    const normalizedGroup = group.map(normalizeTerm).filter(Boolean);
    const canonical = normalizedGroup[1] ?? normalizedGroup[0];
    if (!canonical) continue;

    CANONICAL_TO_ALIASES.set(canonical, Array.from(new Set(normalizedGroup)));
    for (const term of normalizedGroup) {
      NORMALIZED_TERM_TO_CANONICAL.set(term, canonical);
    }
  }
}

/**
 * Normalizes a skill or keyword string for consistent comparison.
 */
export function normalizeTerm(term: string): string {
  return term
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Returns the canonical form of a known term, or its normalized form if unmapped.
 */
export function canonicalizeTerm(term: string): string {
  initIndex();
  const norm = normalizeTerm(term);
  return NORMALIZED_TERM_TO_CANONICAL.get(norm) ?? norm;
}

/**
 * Returns all known aliases (including the normalized input) for a term.
 */
export function expandAliases(term: string): string[] {
  initIndex();
  const norm = normalizeTerm(term);
  if (!norm) return [];
  const canonical = NORMALIZED_TERM_TO_CANONICAL.get(norm);
  if (!canonical) return [norm];
  const group = CANONICAL_TO_ALIASES.get(canonical) ?? [norm];
  return Array.from(new Set([norm, ...group]));
}

/**
 * Checks whether a normalized haystack text contains a term or any of its aliases
 * using boundary-aware matching that handles symbols like C++, C#, .js, P&L.
 */
export function textContainsTermOrAlias(haystackLower: string, term: string): boolean {
  const candidates = expandAliases(term);
  return candidates.some((candidate) => containsBoundaryTerm(haystackLower, candidate));
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsBoundaryTerm(haystackLower: string, termLower: string): boolean {
  if (!termLower) return false;
  const escaped = escapeRegex(termLower);
  const pattern = new RegExp(`(^|[^a-z0-9+#.])${escaped}(?=$|[^a-z0-9+#])`, 'i');
  return pattern.test(haystackLower);
}

/**
 * Checks whether two keyword phrases are direct or alias equivalents.
 */
export function termsMatch(a: string, b: string): boolean {
  const normA = normalizeTerm(a);
  const normB = normalizeTerm(b);
  if (!normA || !normB) return false;
  if (normA === normB) return true;
  return canonicalizeTerm(normA) === canonicalizeTerm(normB);
}
