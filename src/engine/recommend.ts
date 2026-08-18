import {
  applyContextModifiers,
  buildRecommendation,
  canonicalizeValue,
  findSeedRule,
  getFloraTagProps,
  normalizeValue,
  type SeedRule,
} from './seedRules'
import type {
  AmbiguityResult,
  EngineResult,
  Recommendation,
  RecommendationInput,
} from './types'

export type { RecommendationInput, EngineResult, Recommendation, AmbiguityResult }

/**
 * Heuristic family classification when no seed rule matches.
 * Mirrors the workshop framework questions — still deterministic for V1.
 */
export function classifySemanticFamily(input: RecommendationInput): SeedRule['semanticFamily'] {
  const field = input.field.toLowerCase()
  const value = canonicalizeValue(input.value, input.field)
  const context = (input.context ?? '').toLowerCase()

  if (/risk|severity/.test(field) || /^(low|medium|high)$/.test(value)) return 'severity'
  if (/health|outcome|sync|credential/.test(field)) return 'health'
  if (/type|category|classif|visibility|label/.test(field)) return 'classification'
  if (/status|state|lifecycle|workflow|phase/.test(field)) return 'lifecycle'

  if (/(fail|error|expired|action needed|completed|active|inactive)/.test(value)) return 'health'
  if (/(draft|pending|scheduled|approved|ordered|retired|available)/.test(value)) return 'lifecycle'
  if (context.includes('failed') || context.includes('broken')) return 'health'

  return 'classification'
}

export function determineColorRole(
  family: SeedRule['semanticFamily'],
  meaning: SeedRule['semanticMeaning'],
): SeedRule['colorRole'] {
  if (family === 'health' || family === 'severity') return meaning ? 'semantic' : 'neutral'
  if (family === 'lifecycle') return 'categorical'
  return 'neutral'
}

export function determineAttentionLevel(
  family: SeedRule['semanticFamily'],
  meaning: SeedRule['semanticMeaning'],
  context?: string,
): SeedRule['attentionLevel'] {
  if (meaning === 'negative') return 'high'
  if (meaning === 'warning') {
    return family === 'severity' ? 'medium' : 'high'
  }
  if (context && /\b(overdue|blocking|urgent|critical)\b/i.test(context)) return 'medium'
  return 'low'
}

export function determineEmphasis(
  attention: SeedRule['attentionLevel'],
): SeedRule['emphasis'] {
  return attention
}

export function determineIconNeed(
  family: SeedRule['semanticFamily'],
  meaning: SeedRule['semanticMeaning'],
  attention: SeedRule['attentionLevel'],
): SeedRule['iconGuidance'] {
  if (family === 'severity' && attention === 'high') return 'recommended'
  if (meaning === 'warning' || meaning === 'negative' || meaning === 'informational') {
    return 'recommended'
  }
  if (meaning === 'positive' && family === 'health') return 'recommended'
  return 'not-needed'
}

function buildEmergencyAmbiguity(input: RecommendationInput): AmbiguityResult {
  const classification = buildRecommendation(input, {
    values: ['emergency'],
    semanticFamily: 'classification',
    semanticMeaning: null,
    colorRole: 'categorical',
    attentionLevel: 'low',
    emphasis: 'low',
    iconGuidance: 'not-needed',
    hue: 'crimson',
    interpretation:
      'Emergency identifies what kind of change this is — a change type classification, not necessarily an alert.',
    treatmentSummary: 'Low-emphasis categorical classification tag',
    colorLogic:
      'Categorical or neutral treatment. Color may distinguish the type without implying universal urgency semantics.',
    why: 'If Emergency is a change type, treat it as classification metadata.',
  })

  const severity = buildRecommendation(input, {
    values: ['emergency'],
    semanticFamily: 'severity',
    semanticMeaning: 'negative',
    colorRole: 'semantic',
    attentionLevel: 'high',
    emphasis: 'high',
    iconGuidance: 'recommended',
    hue: 'dangerHue',
    icon: 'severity-high',
    interpretation:
      'Emergency signals that this change requires urgent attention — a severity/risk message.',
    treatmentSummary: 'High-emphasis semantic severity tag',
    colorLogic:
      'Semantic high-attention treatment. Icon reinforces seriousness beyond color alone.',
    why: 'If Emergency means urgency, use severity hierarchy with strong emphasis.',
  })

  return {
    kind: 'ambiguity',
    title: 'A little clarification would help',
    explanation:
      '“Emergency” could mean a change type, or it could signal urgency. Confirming that meaning first helps us choose the right Flora treatment.',
    clarifyingQuestion: 'What should Emergency communicate?',
    options: [
      {
        id: 'classification',
        label: 'It identifies what kind of change this is.',
        description: 'Classification → categorical or neutral treatment',
        recommendation: classification,
      },
      {
        id: 'severity',
        label: 'It signals that this change needs urgent attention.',
        description: 'Severity → semantic high-attention treatment',
        recommendation: severity,
      },
    ],
  }
}

function heuristicMeaning(
  family: ReturnType<typeof classifySemanticFamily>,
  value: string,
): SeedRule['semanticMeaning'] {
  if (family !== 'health' && family !== 'severity') return null
  if (/(fail|error|broken)/.test(value)) return 'negative'
  if (/(expired|action needed|warning|degraded)/.test(value)) return 'warning'
  if (/(active|completed|success|healthy)/.test(value)) return 'positive'
  if (/(sync|processing|initial|pending|in progress)/.test(value)) return 'informational'
  if (family === 'severity') {
    if (value === 'high') return 'negative'
    if (value === 'medium') return 'warning'
    return 'neutral'
  }
  return 'neutral'
}

function fallbackRecommendation(input: RecommendationInput): Recommendation {
  const family = classifySemanticFamily(input)
  const value = canonicalizeValue(input.value, input.field)
  const meaning = heuristicMeaning(family, value)
  const colorRole = determineColorRole(family, meaning)
  const attentionLevel = determineAttentionLevel(family, meaning, input.context)
  const emphasis = determineEmphasis(attentionLevel)
  const iconGuidance = determineIconNeed(family, meaning, attentionLevel)

  const hueFromMeaning = {
    positive: 'successHue',
    warning: 'warningHue',
    negative: 'dangerHue',
    informational: 'primaryHue',
    neutral: 'grey',
  } as const

  const rule: SeedRule = {
    values: [value],
    semanticFamily: family,
    semanticMeaning: meaning,
    colorRole,
    attentionLevel,
    emphasis,
    iconGuidance,
    hue: meaning ? hueFromMeaning[meaning] : 'grey',
    icon:
      family === 'severity' && value === 'high'
        ? 'severity-high'
        : meaning === 'negative'
          ? 'error'
          : meaning === 'warning'
            ? 'warning'
            : meaning === 'positive'
              ? 'check'
              : meaning === 'informational'
                ? 'info'
                : null,
    interpretation: `Based on product context, “${input.value.trim()}” appears to communicate ${family === 'lifecycle' ? 'workflow position' : family === 'health' ? 'operational health or outcome' : family === 'severity' ? 'severity or risk' : 'classification / metadata'}.`,
    treatmentSummary: `${emphasis.charAt(0).toUpperCase() + emphasis.slice(1)}-emphasis ${colorRole} tag`,
    colorLogic:
      colorRole === 'semantic'
        ? 'Use a Flora semantic hue that matches the consistent meaning across products.'
        : colorRole === 'categorical'
          ? 'Use a differentiating Flora hue. Categorical color does not create universal meaning.'
          : 'Prefer neutral Flora treatment unless differentiation is needed for scanning.',
    why: 'No exact seeded match — classification used the semantic framework heuristics. Validate with product meaning before standardizing.',
  }

  return buildRecommendation(input, rule, applyContextModifiers(rule, input.context))
}

/**
 * Main entry: product context → meaning → family → color role → attention → Flora props.
 * Designed so a future NL layer can produce RecommendationInput (or a richer
 * interpretation object) and still call this deterministic path.
 */
export function recommend(input: RecommendationInput): EngineResult {
  const value = normalizeValue(input.value)
  const canonical = canonicalizeValue(input.value, input.field)
  if (!value) {
    return fallbackRecommendation({ ...input, value: 'Untitled' })
  }

  if (canonical === 'emergency' || value === 'emergency') {
    return buildEmergencyAmbiguity(input)
  }

  const rule = findSeedRule(input)
  if (!rule) {
    return fallbackRecommendation(input)
  }

  if (rule.ambiguous) {
    return buildEmergencyAmbiguity(input)
  }

  const modifiers = applyContextModifiers(rule, input.context)
  return buildRecommendation(input, rule, modifiers)
}

/** Resolve a clarification choice from an ambiguity result. */
export function chooseClarification(
  ambiguity: AmbiguityResult,
  optionId: string,
): Recommendation | undefined {
  return ambiguity.options.find((o) => o.id === optionId)?.recommendation
}

// Re-export helpers for tests / Framework section demos
export {
  getFloraTagProps,
  findSeedRule,
  applyContextModifiers,
  buildRecommendation,
  normalizeValue,
  canonicalizeValue,
}

export type { SeedRule }
