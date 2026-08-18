import type { Recommendation } from '../engine/types'
import { FloraTagView } from './FloraTagView'
import { SEMANTIC_FAMILY_LABELS, COLOR_ROLE_LABELS } from '../engine/types'

export function ReasoningPath({ recommendation }: { recommendation: Recommendation }) {
  const steps = recommendation.reasoningPath.filter(
    (step) => step.question !== 'Recommended Flora treatment',
  )

  return (
    <ol className="reasoning-path" aria-label="How this recommendation was reached">
      {steps.map((step, index) => (
        <li key={step.question} className="reasoning-step">
          <div className="reasoning-card">
            <p className="reasoning-q">{step.question}</p>
            <p className="reasoning-a">{step.answer}</p>
          </div>
          {index < steps.length - 1 ? (
            <div className="reasoning-arrow" aria-hidden="true">
              ↓
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  )
}

export function RecommendationPanel({ recommendation }: { recommendation: Recommendation }) {
  const emphasis =
    recommendation.emphasis.charAt(0).toUpperCase() + recommendation.emphasis.slice(1)

  return (
    <div className="result-panel" aria-live="polite">
      <div className="result-hero">
        <p className="eyebrow">Suggested Flora tag</p>
        <FloraTagView {...recommendation.floraTag} />
        <p className="result-treatment">{recommendation.treatmentSummary}</p>
      </div>

      <ul className="result-meta">
        <li>
          <span>Family</span>
          {SEMANTIC_FAMILY_LABELS[recommendation.semanticFamily]}
        </li>
        <li>
          <span>Color role</span>
          {COLOR_ROLE_LABELS[recommendation.colorRole]}
        </li>
        <li>
          <span>Emphasis</span>
          {emphasis}
        </li>
        <li>
          <span>Icon</span>
          {recommendation.iconGuidance === 'recommended' ? 'Helpful' : 'Not needed'}
        </li>
      </ul>

      <p className="result-why">{recommendation.why}</p>

      <details className="result-reasoning">
        <summary>See the reasoning</summary>
        <ReasoningPath recommendation={recommendation} />
      </details>
    </div>
  )
}
