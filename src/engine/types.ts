/**
 * Shared types for the semantic tag recommendation engine.
 *
 * V1 is deterministic. A future NL interpretation layer can produce the same
 * InputShape / Interpretation before these functions run — AI should classify
 * meaning, never invent Flora visual treatments.
 */

export type SemanticFamily =
  | 'classification'
  | 'lifecycle'
  | 'health'
  | 'severity'

export type ColorRole = 'semantic' | 'categorical' | 'neutral'

export type SemanticMeaning =
  | 'positive'
  | 'warning'
  | 'negative'
  | 'informational'
  | 'neutral'
  | null

export type AttentionLevel = 'low' | 'medium' | 'high'

export type Emphasis = 'low' | 'medium' | 'high'

export type IconGuidance = 'recommended' | 'not-needed'

/** Valid Flora Tag hue values used by this prototype. */
export type FloraHue =
  | 'grey'
  | 'blue'
  | 'green'
  | 'red'
  | 'yellow'
  | 'orange'
  | 'purple'
  | 'teal'
  | 'mint'
  | 'lemon'
  | 'pink'
  | 'azure'
  | 'royal'
  | 'kale'
  | 'lime'
  | 'fuschia'
  | 'crimson'
  | 'successHue'
  | 'warningHue'
  | 'dangerHue'
  | 'primaryHue'
  | 'neutralHue'

export type IconKind = 'check' | 'warning' | 'error' | 'info' | 'severity-high' | null

export interface FloraTagProps {
  label: string
  hue?: FloraHue
  isEmphasis: boolean
  size: 'small' | 'medium' | 'large'
  icon: IconKind
}

export interface RecommendationInput {
  product: string
  field: string
  value: string
  context?: string
}

export interface ReasoningStep {
  question: string
  answer: string
}

export interface ClarificationOption {
  id: string
  label: string
  description: string
  recommendation: Recommendation
}

export interface AmbiguityResult {
  kind: 'ambiguity'
  title: string
  explanation: string
  clarifyingQuestion: string
  options: ClarificationOption[]
}

export interface Recommendation {
  kind: 'recommendation'
  input: RecommendationInput
  semanticFamily: SemanticFamily
  semanticMeaning: SemanticMeaning
  colorRole: ColorRole
  attentionLevel: AttentionLevel
  emphasis: Emphasis
  iconGuidance: IconGuidance
  floraTag: FloraTagProps
  interpretation: string
  treatmentSummary: string
  colorLogic: string
  why: string
  reasoningPath: ReasoningStep[]
}

export type EngineResult = Recommendation | AmbiguityResult

export const SEMANTIC_FAMILY_LABELS: Record<SemanticFamily, string> = {
  classification: 'Classification / metadata',
  lifecycle: 'Lifecycle / workflow',
  health: 'Health / outcome',
  severity: 'Severity / risk',
}

export const COLOR_ROLE_LABELS: Record<ColorRole, string> = {
  semantic: 'Semantic',
  categorical: 'Categorical / differentiating',
  neutral: 'Neutral',
}

export const FAMILY_QUESTIONS: Record<SemanticFamily, string> = {
  classification: 'What is this?',
  lifecycle: 'Where is this in a process or lifecycle?',
  health: 'Is this working, successful, blocked, or requiring intervention?',
  severity: 'How serious is this?',
}
