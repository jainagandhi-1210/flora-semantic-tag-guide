import type {
  AttentionLevel,
  ColorRole,
  Emphasis,
  FloraHue,
  FloraTagProps,
  IconGuidance,
  IconKind,
  Recommendation,
  RecommendationInput,
  SemanticFamily,
  SemanticMeaning,
} from './types'
import { COLOR_ROLE_LABELS, FAMILY_QUESTIONS, SEMANTIC_FAMILY_LABELS } from './types'

/** Normalized lookup key for seeded rules. */
export function normalizeValue(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ')
}

/**
 * Map free-text tag values to seed keys.
 * e.g. "High risk", "risk: high", "Severity — High" → "high"
 */
export function canonicalizeValue(value: string, field = ''): string {
  const normalized = normalizeValue(value)
  const fieldKey = field.toLowerCase()

  const severityInValue = normalized.match(/\b(low|medium|high)\b/)
  if (
    severityInValue &&
    (/risk|severity/.test(fieldKey) || /\b(risk|severity)\b/.test(normalized))
  ) {
    return severityInValue[1]!
  }

  // Drop trailing role words: "pending approval status" stays as-is;
  // "high risk" already handled above.
  const stripped = normalized
    .replace(/^(risk|severity|status|state|type|health)\s*[:=\-–—]\s*/i, '')
    .replace(/\s+(risk|severity)$/i, '')
    .trim()

  return stripped || normalized
}

export interface SeedRule {
  /** Exact normalized values this rule matches. */
  values: string[]
  /** Optional product match (case-insensitive substring). */
  products?: string[]
  /** Optional field match (case-insensitive substring). */
  fields?: string[]
  semanticFamily: SemanticFamily
  semanticMeaning: SemanticMeaning
  colorRole: ColorRole
  /** Base attention before context modifiers. */
  attentionLevel: AttentionLevel
  emphasis: Emphasis
  iconGuidance: IconGuidance
  hue?: FloraHue
  icon?: IconKind
  interpretation: string
  treatmentSummary: string
  colorLogic: string
  why: string
  /** If true, engine returns ambiguity instead of a single recommendation. */
  ambiguous?: boolean
}

/**
 * Seeded deterministic rules for real Zendesk examples.
 * Product + field + value matter — wording alone does not pick color.
 */
export const SEED_RULES: SeedRule[] = [
  // —— Classification / metadata ——
  {
    values: ['standard', 'normal', 'minor', 'operational'],
    fields: ['type', 'change type', 'category'],
    semanticFamily: 'classification',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: undefined,
    interpretation:
      'This value identifies what kind of change or object this is. It does not describe success, failure, or urgency by itself.',
    treatmentSummary: 'Low-emphasis classification tag',
    colorLogic:
      'Use neutral or categorical color to distinguish types. Do not assign positive, warning, or negative meaning from the label alone.',
    why: 'Classification answers “what is this?” Color may differentiate values but should not carry outcome semantics.',
  },
  {
    values: ['standard'],
    semanticFamily: 'classification',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'green',
    interpretation: 'Standard identifies a classification. It does not communicate health or severity.',
    treatmentSummary: 'Low-emphasis square classification tag',
    colorLogic: 'Categorical green differentiates Standard among change types — not semantic success.',
    why: 'Classification describes identity, not progress or risk.',
  },
  {
    values: ['normal'],
    semanticFamily: 'classification',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'blue',
    interpretation: 'Normal identifies a classification of change type — not that everything is healthy.',
    treatmentSummary: 'Low-emphasis square classification tag',
    colorLogic: 'Categorical blue differentiates Normal among change types.',
    why: '“Normal” here means a type, not an outcome.',
  },
  {
    values: ['minor'],
    semanticFamily: 'classification',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'lemon',
    interpretation: 'Minor identifies a classification of change type.',
    treatmentSummary: 'Low-emphasis square classification tag',
    colorLogic: 'Categorical lemon differentiates Minor among change types.',
    why: 'Classification should stay low-emphasis unless product meaning says otherwise.',
  },
  {
    values: ['operational'],
    semanticFamily: 'classification',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'purple',
    interpretation: 'Operational identifies a category of work or change.',
    treatmentSummary: 'Low-emphasis square classification tag',
    colorLogic: 'Categorical purple differentiates Operational among change types.',
    why: 'Classification should stay low-emphasis unless product meaning says otherwise.',
  },
  {
    values: ['collaboration', 'design', 'prototype', 'messaging', 'video conference'],
    semanticFamily: 'classification',
    semanticMeaning: null,
    colorRole: 'neutral',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'grey',
    interpretation: 'SaaS categories are metadata about what the app is — all use neutral square tags.',
    treatmentSummary: 'Low-emphasis square classification tag',
    colorLogic: 'Neutral grey for catalog categories; differentiation comes from the label, not hue.',
    why: 'Categories benefit from quiet, consistent treatment rather than rainbow categorical color.',
  },
  {
    values: ['ci/cd', 'edit', 'open', 'status change', 'created'],
    semanticFamily: 'classification',
    semanticMeaning: null,
    colorRole: 'neutral',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'grey',
    interpretation: 'Audit log event types describe what happened — neutral classification tokens.',
    treatmentSummary: 'Low-emphasis square classification tag',
    colorLogic: 'Neutral grey; avoid outcome semantics.',
    why: 'Metadata should not look like an alert.',
  },
  {
    values: ['emergency'],
    fields: ['type', 'change type'],
    products: ['change'],
    semanticFamily: 'classification',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    ambiguous: true,
    interpretation: '',
    treatmentSummary: '',
    colorLogic: '',
    why: '',
  },
  {
    values: ['emergency'],
    semanticFamily: 'classification',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    ambiguous: true,
    interpretation: '',
    treatmentSummary: '',
    colorLogic: '',
    why: '',
  },

  // —— Lifecycle ——
  {
    values: ['draft'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'neutral',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    interpretation:
      'Draft describes where this object sits in its workflow. Nothing has failed; the item is simply early in the process.',
    treatmentSummary: 'Low-emphasis lifecycle tag',
    colorLogic: 'Neutral or soft differentiating color. Avoid warning semantics for ordinary early states.',
    why: 'Draft is position in a process, not product health.',
  },
  {
    values: ['pending approval'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'blue',
    interpretation:
      'Pending approval describes where the item currently sits in its workflow. Waiting for approval is not the same as failure.',
    treatmentSummary: 'Low-emphasis lifecycle tag',
    colorLogic:
      'Use a differentiating state color or neutral treatment. Warning semantics should only be introduced if the state genuinely requires attention (for example, overdue and blocking).',
    why: 'Pending approval represents workflow position rather than product health. A warning treatment could incorrectly imply that something has gone wrong.',
  },
  {
    values: ['scheduled'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'purple',
    interpretation: 'Scheduled marks a stage in the lifecycle. Purple differentiates this stage — it does not universally mean “scheduled” across Zendesk.',
    treatmentSummary: 'Low-emphasis categorical lifecycle tag',
    colorLogic: 'Categorical color helps scanning. Purple is not a universal semantic token for Scheduled.',
    why: 'Lifecycle colors differentiate stages without becoming universal meaning.',
  },
  {
    values: ['implemented'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'lemon',
    interpretation: 'Implemented indicates the change has been applied.',
    treatmentSummary: 'Low-emphasis lifecycle tag',
    colorLogic: 'Differentiating yellow/beige without outcome semantics.',
    why: 'This is process position, not health.',
  },
  {
    values: ['review'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'teal',
    interpretation: 'Review is a workflow stage. Color distinguishes it from peer stages.',
    treatmentSummary: 'Low-emphasis lifecycle tag',
    colorLogic: 'Categorical differentiation; no universal “review = green/blue” rule.',
    why: 'Lifecycle stages should stay scannable but quiet.',
  },
  {
    values: ['closed'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'green',
    interpretation: 'Closed is a terminal lifecycle state. It does not inherently mean success or failure.',
    treatmentSummary: 'Low-emphasis lifecycle tag',
    colorLogic: 'Soft green differentiates Closed among peers without framing it as semantic success.',
    why: 'Terminal states are still lifecycle positions unless the product defines them as outcomes.',
  },
  {
    values: ['approved'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'green',
    interpretation:
      'Approved marks progress in the purchase or change workflow. Green here differentiates a completed approval step — confirm product intent before treating it as universal “success.”',
    treatmentSummary: 'Low-emphasis lifecycle tag',
    colorLogic:
      'A positive-leaning categorical color can aid scanning, but Approved is still primarily workflow position. Prefer semantic success only if the product treats approval as a health/outcome signal.',
    why: 'Do not assume Approved always equals semantic success across products.',
  },
  {
    values: ['ordered'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'azure',
    interpretation: 'Ordered describes where the purchase order sits after approval.',
    treatmentSummary: 'Low-emphasis lifecycle tag',
    colorLogic: 'Differentiating lifecycle color without failure or warning meaning.',
    why: 'Same framework as Change Management statuses — different lifecycle, same model.',
  },
  {
    values: ['canceled', 'cancelled'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'pink',
    interpretation:
      'Canceled can be a terminal lifecycle state. Stress-test whether your product treats it as quiet closure or an outcome needing attention.',
    treatmentSummary: 'Low-emphasis lifecycle tag (default)',
    colorLogic:
      'Soft pink differentiates Canceled among peers. Introduce semantic warning/negative only if cancellation requires intervention or signals a problem.',
    why: 'Do not automatically paint Canceled as failure — meaning depends on product context.',
  },
  {
    values: ['rolled back'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'medium',
    emphasis: 'medium',
    iconGuidance: 'not-needed',
    hue: 'orange',
    interpretation:
      'Rolled back is a useful stress-test: it may be a terminal lifecycle state, or an outcome that needs attention. Default treats it as lifecycle with slightly elevated notice.',
    treatmentSummary: 'Medium-emphasis lifecycle tag',
    colorLogic:
      'Slightly elevated visual weight helps notice the state without assuming failure semantics. Clarify with product whether rollback is expected or problematic.',
    why: 'Ambiguity between lifecycle and outcome — start from process position, adjust if product meaning requires attention.',
  },
  {
    values: ['available'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'green',
    interpretation:
      'Available describes where the asset sits in its lifecycle: it is ready to be assigned. Green helps people find assignable assets while scanning.',
    treatmentSummary: 'Low-emphasis lifecycle tag',
    colorLogic:
      'Use categorical green for the ready-to-assign state. Keep the family as lifecycle — this is not the same as health “success.” Unavailable should stay neutral unless the product treats it as a failure.',
    why: 'Ready-to-assign is a desirable lifecycle position. Green aids scanning without turning the whole asset state set into health semantics.',
  },
  {
    values: ['unavailable'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'neutral',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    interpretation: 'Unavailable is an object/lifecycle state. Confirm whether it implies a problem or a valid configuration.',
    treatmentSummary: 'Low-emphasis lifecycle tag',
    colorLogic: 'Avoid danger semantics unless product meaning says the asset being unavailable is a failure.',
    why: 'State labels can sound negative without being health outcomes.',
  },
  {
    values: ['in use'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'blue',
    interpretation: 'In use marks the asset’s current lifecycle position.',
    treatmentSummary: 'Low-emphasis lifecycle tag',
    colorLogic: 'Categorical differentiation among asset states.',
    why: 'Lifecycle position, not severity.',
  },
  {
    values: ['retired'],
    semanticFamily: 'lifecycle',
    semanticMeaning: null,
    colorRole: 'neutral',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    interpretation: 'Retired is a late lifecycle state for an asset.',
    treatmentSummary: 'Low-emphasis lifecycle tag',
    colorLogic: 'Neutral treatment keeps retirement from looking like an error.',
    why: 'End-of-life states are usually quiet lifecycle markers.',
  },
  {
    values: ['visible'],
    semanticFamily: 'classification',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'green',
    interpretation:
      'Catalog visibility is a configuration state. Subtle green differentiates Visible from Not visible — it is not a health success.',
    treatmentSummary: 'Low-emphasis square classification tag',
    colorLogic: 'Use categorical green, not successHue + check. Visible is a setting, not a win.',
    why: 'Configuration states answer “what is the setting?” not “is it healthy?”',
  },
  {
    values: ['not visible'],
    semanticFamily: 'classification',
    semanticMeaning: null,
    colorRole: 'neutral',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'grey',
    interpretation:
      'Not visible is the alternate catalog setting. Keep it neutral grey.',
    treatmentSummary: 'Low-emphasis square classification tag',
    colorLogic: 'Neutral grey for the off/hidden catalog state.',
    why: 'Configuration states answer “what is the setting?” not “is it healthy?”',
  },

  // —— Health / outcome ——
  {
    values: ['active'],
    semanticFamily: 'health',
    semanticMeaning: 'positive',
    colorRole: 'semantic',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'successHue',
    interpretation: 'Active communicates that the source or connection is healthy and operating.',
    treatmentSummary: 'Low-emphasis semantic positive tag',
    colorLogic: 'Semantic positive/healthy color. Keep emphasis low when the information is reassuring context, not an urgent call to action.',
    why: 'Health meanings should stay consistent across products: Active → positive.',
  },
  {
    values: ['inactive', 'archived'],
    semanticFamily: 'health',
    semanticMeaning: 'neutral',
    colorRole: 'neutral',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    interpretation: 'Inactive/Archived is a quiet health-adjacent state — not failure.',
    treatmentSummary: 'Low-emphasis neutral tag',
    colorLogic: 'Neutral treatment; off is not an error.',
    why: 'Preserve distinction between “off” and “failed.”',
  },
  {
    values: ['completed'],
    semanticFamily: 'health',
    semanticMeaning: 'positive',
    colorRole: 'semantic',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'recommended',
    hue: 'successHue',
    icon: 'check',
    interpretation: 'Completed communicates successful outcome.',
    treatmentSummary: 'Low-emphasis semantic positive tag with optional check icon',
    colorLogic: 'Semantic success color. Icon reinforces comprehension when several progress tags appear together.',
    why: 'Outcome semantics should be consistent: Completed → positive.',
  },
  {
    values: ['action needed'],
    semanticFamily: 'health',
    semanticMeaning: 'warning',
    colorRole: 'semantic',
    attentionLevel: 'high',
    emphasis: 'high',
    iconGuidance: 'recommended',
    hue: 'warningHue',
    icon: 'warning',
    interpretation: 'Action needed communicates that intervention is required.',
    treatmentSummary: 'High-emphasis semantic warning tag',
    colorLogic: 'Semantic warning color with stronger emphasis so the need to act is visible.',
    why: 'Attention level is high because the user must do something — meaning stays “warning,” emphasis carries urgency.',
  },
  {
    values: ['sync failed'],
    semanticFamily: 'health',
    semanticMeaning: 'negative',
    colorRole: 'semantic',
    attentionLevel: 'high',
    emphasis: 'high',
    iconGuidance: 'recommended',
    hue: 'dangerHue',
    icon: 'error',
    interpretation: 'Sync failed communicates a negative operational outcome requiring intervention.',
    treatmentSummary: 'High-emphasis semantic negative tag',
    colorLogic: 'Semantic failure color. Color and icon both signal the problem — color is not the only cue.',
    why: 'Health/failure meanings should remain consistent across products.',
  },
  {
    values: ['expired credentials'],
    semanticFamily: 'health',
    semanticMeaning: 'warning',
    colorRole: 'semantic',
    attentionLevel: 'high',
    emphasis: 'high',
    iconGuidance: 'recommended',
    hue: 'warningHue',
    icon: 'warning',
    interpretation: 'Expired credentials warn that attention is needed before the connection works reliably.',
    treatmentSummary: 'High-emphasis semantic warning tag',
    colorLogic: 'Semantic warning — not yet a hard failure, but requires action.',
    why: 'Warning semantics stay consistent for attention-needed operational states.',
  },
  {
    values: ['initial sync'],
    semanticFamily: 'health',
    semanticMeaning: 'informational',
    colorRole: 'semantic',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'recommended',
    hue: 'primaryHue',
    icon: 'info',
    interpretation: 'Initial sync communicates an informational / processing operational state.',
    treatmentSummary: 'Low-emphasis semantic informational tag',
    colorLogic: 'Informational semantic color for in-progress processing — not success or failure.',
    why: 'Processing states need a consistent informational treatment across products.',
  },

  // —— Severity ——
  {
    values: ['low', 'low risk'],
    fields: ['risk', 'severity'],
    semanticFamily: 'severity',
    semanticMeaning: 'neutral',
    colorRole: 'semantic',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'recommended',
    hue: 'grey',
    icon: 'warning',
    interpretation: 'Low severity sits at the quiet end of an ordered risk hierarchy.',
    treatmentSummary: 'Low-emphasis severity tag with warning icon',
    colorLogic: 'Lowest visual weight in the severity scale. Low should not match High’s emphasis.',
    why: 'Severity uses ordered visual hierarchy; color alone is not the only signal.',
  },
  {
    values: ['medium', 'medium risk'],
    fields: ['risk', 'severity'],
    semanticFamily: 'severity',
    semanticMeaning: 'warning',
    colorRole: 'semantic',
    attentionLevel: 'medium',
    emphasis: 'medium',
    iconGuidance: 'recommended',
    hue: 'warningHue',
    icon: 'warning',
    interpretation: 'Medium severity communicates caution in an ordered risk scale.',
    treatmentSummary: 'Medium-emphasis severity tag with warning icon',
    colorLogic: 'Caution-level semantic color between Low and High.',
    why: 'Ordered hierarchy: Medium is noticeable without matching High.',
  },
  {
    values: ['high', 'high risk'],
    fields: ['risk', 'severity'],
    semanticFamily: 'severity',
    semanticMeaning: 'negative',
    colorRole: 'semantic',
    attentionLevel: 'high',
    emphasis: 'high',
    iconGuidance: 'recommended',
    hue: 'dangerHue',
    icon: 'severity-high',
    interpretation: 'High severity requires the strongest visual emphasis in the risk scale.',
    treatmentSummary: 'High-emphasis severity tag with reinforcing icon',
    colorLogic: 'Strongest semantic treatment. Icon reinforces severity for accessibility beyond color alone.',
    why: 'Severity should escalate visually from Low → Medium → High.',
  },
  // Fallback severity without field context
  {
    values: ['high', 'high risk'],
    semanticFamily: 'severity',
    semanticMeaning: 'negative',
    colorRole: 'semantic',
    attentionLevel: 'high',
    emphasis: 'high',
    iconGuidance: 'recommended',
    hue: 'dangerHue',
    icon: 'severity-high',
    interpretation: 'High is treated as the top of a severity/risk scale when used as a risk value.',
    treatmentSummary: 'High-emphasis severity tag',
    colorLogic: 'Strongest semantic treatment with icon support.',
    why: 'Ordered severity hierarchy.',
  },
  {
    values: ['medium', 'medium risk'],
    semanticFamily: 'severity',
    semanticMeaning: 'warning',
    colorRole: 'semantic',
    attentionLevel: 'medium',
    emphasis: 'medium',
    iconGuidance: 'not-needed',
    hue: 'warningHue',
    interpretation: 'Medium is treated as caution on a severity scale when used as a risk value.',
    treatmentSummary: 'Medium-emphasis severity tag',
    colorLogic: 'Mid-scale semantic caution.',
    why: 'Ordered severity hierarchy.',
  },
  {
    values: ['low', 'low risk'],
    semanticFamily: 'severity',
    semanticMeaning: 'neutral',
    colorRole: 'semantic',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'grey',
    interpretation: 'Low is treated as the quiet end of a severity/risk scale when used as a risk value.',
    treatmentSummary: 'Low-emphasis severity tag',
    colorLogic: 'Lowest visual weight.',
    why: 'Ordered severity hierarchy.',
  },
]

export function findSeedRule(input: RecommendationInput): SeedRule | undefined {
  const product = input.product.toLowerCase()
  const field = input.field.toLowerCase()
  const raw = normalizeValue(input.value)
  const canonical = canonicalizeValue(input.value, input.field)
  const lookupValues = raw === canonical ? [canonical] : [canonical, raw]

  const candidates = SEED_RULES.filter((rule) =>
    lookupValues.some((value) => rule.values.includes(value)),
  )
  if (candidates.length === 0) return undefined

  const scored = candidates
    .map((rule) => {
      let score = 0
      if (rule.fields?.some((f) => field.includes(f) || f.includes(field))) score += 3
      if (rule.products?.some((p) => product.includes(p))) score += 2
      if (rule.values.includes(canonical)) score += 1
      if (!rule.fields && !rule.products) score += 0.5
      return { rule, score }
    })
    .sort((a, b) => b.score - a.score)

  return scored[0]?.rule
}

/** Context phrases that elevate attention without changing semantic family. */
const ATTENTION_CONTEXT =
  /\b(overdue|blocking|blocked|urgent|escalat|immediate|critical|at risk|past due)\b/i

export function applyContextModifiers(
  rule: SeedRule,
  context?: string,
): Pick<SeedRule, 'attentionLevel' | 'emphasis' | 'colorLogic'> {
  if (!context || !ATTENTION_CONTEXT.test(context)) {
    return {
      attentionLevel: rule.attentionLevel,
      emphasis: rule.emphasis,
      colorLogic: rule.colorLogic,
    }
  }

  const attentionLevel: AttentionLevel =
    rule.attentionLevel === 'high' ? 'high' : rule.attentionLevel === 'medium' ? 'high' : 'medium'
  const emphasis: Emphasis =
    rule.emphasis === 'high' ? 'high' : rule.emphasis === 'medium' ? 'high' : 'medium'

  return {
    attentionLevel,
    emphasis,
    colorLogic: `${rule.colorLogic} Context indicates elevated urgency — increase emphasis without changing the underlying semantic family.`,
  }
}

export function getFloraTagProps(
  label: string,
  options: {
    hue?: FloraHue
    emphasis: Emphasis
    iconGuidance: IconGuidance
    icon?: IconKind
    semanticMeaning: SemanticMeaning
  },
): FloraTagProps {
  const isEmphasis = options.emphasis === 'high'
  let hue = options.hue

  if (!hue && options.semanticMeaning) {
    const map: Record<Exclude<SemanticMeaning, null>, FloraHue> = {
      positive: 'successHue',
      warning: 'warningHue',
      negative: 'dangerHue',
      informational: 'primaryHue',
      neutral: 'grey',
    }
    hue = map[options.semanticMeaning]
  }

  return {
    label,
    hue,
    isEmphasis,
    size: 'medium',
    icon: options.iconGuidance === 'recommended' ? options.icon ?? null : null,
  }
}

export function buildRecommendation(
  input: RecommendationInput,
  rule: SeedRule,
  overrides?: Partial<Pick<SeedRule, 'attentionLevel' | 'emphasis' | 'colorLogic'>>,
): Recommendation {
  const attentionLevel = overrides?.attentionLevel ?? rule.attentionLevel
  const emphasis = overrides?.emphasis ?? rule.emphasis
  const colorLogic = overrides?.colorLogic ?? rule.colorLogic

  const floraTag = getFloraTagProps(input.value.trim() || rule.values[0]!, {
    hue: rule.hue,
    emphasis,
    iconGuidance: rule.iconGuidance,
    icon: rule.icon,
    semanticMeaning: rule.semanticMeaning,
  })

  const familyLabel = SEMANTIC_FAMILY_LABELS[rule.semanticFamily]
  const hasUniversal =
    rule.colorRole === 'semantic'
      ? `Yes — ${rule.semanticMeaning ?? 'semantic'}`
      : 'No'

  return {
    kind: 'recommendation',
    input,
    semanticFamily: rule.semanticFamily,
    semanticMeaning: rule.semanticMeaning,
    colorRole: rule.colorRole,
    attentionLevel,
    emphasis,
    iconGuidance: rule.iconGuidance,
    floraTag,
    interpretation: rule.interpretation,
    treatmentSummary: rule.treatmentSummary,
    colorLogic,
    why: rule.why,
    reasoningPath: [
      { question: 'What does this communicate?', answer: FAMILY_QUESTIONS[rule.semanticFamily] },
      { question: 'Semantic family', answer: familyLabel },
      { question: 'Universal success, warning, or failure meaning?', answer: hasUniversal },
      {
        question: 'Requires immediate attention?',
        answer: attentionLevel === 'high' ? 'Yes' : attentionLevel === 'medium' ? 'Somewhat' : 'No',
      },
      { question: 'Color role', answer: COLOR_ROLE_LABELS[rule.colorRole] },
      { question: 'Emphasis', answer: emphasis.charAt(0).toUpperCase() + emphasis.slice(1) },
      { question: 'Recommended Flora treatment', answer: rule.treatmentSummary },
    ],
  }
}
