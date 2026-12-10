/**
 * Deterministic Tier-1 Bullet Rewriter (100% offline, zero AI fabrication).
 * Generates 2-3 active, concise Action Verb + Task + Measurable Result variants
 * and surfaces inline metric prompts instead of inventing fake numbers.
 */

import { stripInlineMarkers } from '@/lib/validation/sanitize';

export interface MetricPromptField {
  id: 'percent' | 'scale' | 'timeOrCost';
  label: string;
  placeholder: string;
}

export interface BulletRewriteVariant {
  id: string;
  angle: string;
  text: string;
}

export interface BulletRewriteResult {
  original: string;
  hasExistingMetric: boolean;
  metricPrompts: MetricPromptField[];
  variants: BulletRewriteVariant[];
}

const HAS_METRIC_REGEX =
  /(\d+(?:\.\d+)?%|\$\s?\d+|₹\s?\d+|€\s?\d+|£\s?\d+|\b\d+(?:\.\d+)?x\b|\b\d{1,3}(?:,\d{3})+\b|\b\d+\b)/;

const WEAK_LEAD_REGEX =
  /^(?:I\s+|we\s+|my\s+|our\s+|was\s+responsible\s+for\s+|were\s+responsible\s+for\s+|responsible\s+for\s+|duties\s+included\s+|tasked\s+with\s+|helped\s+(?:with|to)\s+|assisted\s+(?:with|in)\s+|worked\s+on\s+|involved\s+in\s+|handled\s+)/i;

function cleanupCorePhrase(raw: string): string {
  let clean = stripInlineMarkers(raw)
    .replace(/^[•\-*]\s*/, '')
    .trim();

  clean = clean.replace(WEAK_LEAD_REGEX, '').trim();
  clean = clean.replace(/\b(I|my|me|we|our|ours)\b/gi, '').replace(/\s+/g, ' ').trim();
  clean = clean.replace(
    /\b(hard[- ]?working|team player|go[- ]?getter|detail[- ]?oriented|self[- ]?starter|synergy|results[- ]?driven)\b/gi,
    ''
  );
  clean = clean.replace(/\s+/g, ' ').replace(/^[,\s]+|[.\s]+$/g, '').trim();
  return clean;
}

function toGerundOrNounClause(core: string): string {
  if (!core) return 'core team workflows';
  const lowerFirst = core.charAt(0).toLowerCase() + core.slice(1);
  return lowerFirst;
}

function chooseVerbPair(core: string): {
  primary: string;
  efficiency: string;
  collaboration: string;
} {
  const lower = core.toLowerCase();
  if (/(api|code|app|system|service|feature|software|pipeline|database|frontend|backend)/.test(lower)) {
    return { primary: 'Engineered', efficiency: 'Optimized', collaboration: 'Delivered' };
  }
  if (/(patient|care|clinical|nurse|ward|triage|ehr|medication)/.test(lower)) {
    return { primary: 'Delivered', efficiency: 'Standardized', collaboration: 'Coordinated' };
  }
  if (/(sales|quota|revenue|client|account|pipeline|marketing|campaign|seo)/.test(lower)) {
    return { primary: 'Drove', efficiency: 'Accelerated', collaboration: 'Expanded' };
  }
  if (/(teach|student|curriculum|lesson|class|course)/.test(lower)) {
    return { primary: 'Designed', efficiency: 'Elevated', collaboration: 'Facilitated' };
  }
  if (/(budget|audit|ledger|finance|forecast|reconcil|tax|gaap)/.test(lower)) {
    return { primary: 'Streamlined', efficiency: 'Automated', collaboration: 'Managed' };
  }
  return { primary: 'Spearheaded', efficiency: 'Streamlined', collaboration: 'Executed' };
}

/**
 * Generates 3 deterministic bullet rewrite variants plus inline metric prompts when metrics are missing.
 */
export function rewriteBulletDeterministic(options: {
  bulletText: string;
  targetKeyword?: string;
  metricValues?: Partial<Record<'percent' | 'scale' | 'timeOrCost', string>>;
}): BulletRewriteResult {
  const original = stripInlineMarkers(options.bulletText).trim();
  const hasExistingMetric = HAS_METRIC_REGEX.test(original);
  const core = cleanupCorePhrase(original);
  const clause = toGerundOrNounClause(core);
  const verbs = chooseVerbPair(core);

  const kwSuffix =
    options.targetKeyword &&
    !core.toLowerCase().includes(options.targetKeyword.toLowerCase())
      ? ` leveraging ${options.targetKeyword}`
      : '';

  const pct = options.metricValues?.percent?.trim() || '[X%]';
  const scale = options.metricValues?.scale?.trim() || '[N users/records]';
  const timeCost = options.metricValues?.timeOrCost?.trim() || '[X hrs/week]';

  const metricPrompts: MetricPromptField[] = hasExistingMetric
    ? []
    : [
        {
          id: 'percent',
          label: 'What % faster, higher, or reduced?',
          placeholder: 'e.g. 28%',
        },
        {
          id: 'scale',
          label: 'How many users, cases, or items?',
          placeholder: 'e.g. 1,200 customers',
        },
        {
          id: 'timeOrCost',
          label: 'Time or budget saved?',
          placeholder: 'e.g. 5 hrs/week',
        },
      ];

  const variants: BulletRewriteVariant[] = hasExistingMetric
    ? [
        {
          id: 'rw-ownership',
          angle: 'Direct Ownership',
          text: `${verbs.primary} ${clause}${kwSuffix}, strengthening reliability and measurable delivery.`,
        },
        {
          id: 'rw-impact',
          angle: 'Outcome-First',
          text: `${verbs.efficiency} ${clause}${kwSuffix} with sustained, verifiable operational gains.`,
        },
        {
          id: 'rw-collab',
          angle: 'Cross-Team Scope',
          text: `${verbs.collaboration} ${clause}${kwSuffix} in partnership with key stakeholders on schedule.`,
        },
      ]
    : [
        {
          id: 'rw-efficiency',
          angle: 'Performance & Efficiency',
          text: `${verbs.efficiency} ${clause}${kwSuffix}, improving turnaround by ${pct} across ${scale}.`,
        },
        {
          id: 'rw-scale',
          angle: 'Scale & Savings',
          text: `${verbs.primary} ${clause}${kwSuffix} for ${scale}, saving ${timeCost} in manual effort.`,
        },
        {
          id: 'rw-delivery',
          angle: 'Focused Execution',
          text: `${verbs.collaboration} ${clause}${kwSuffix}, achieving ${pct} stronger consistency across weekly operations.`,
        },
      ];

  return {
    original,
    hasExistingMetric,
    metricPrompts,
    variants,
  };
}
