import type { AmbiguityResult, Recommendation } from '../engine/types'
import { FloraTagView } from './FloraTagView'
import { RecommendationPanel } from './RecommendationPanel'

interface Props {
  ambiguity: AmbiguityResult
  chosenId?: string
  chosen?: Recommendation
  onChoose: (optionId: string) => void
}

export function AmbiguityClarifier({ ambiguity, chosenId, chosen, onChoose }: Props) {
  return (
    <div className="ambiguity-panel" aria-live="polite">
      <p className="eyebrow">A little clarification would help</p>
      <h3>{ambiguity.clarifyingQuestion}</h3>
      <p className="lede">{ambiguity.explanation}</p>

      <div className="ambiguity-options" role="group" aria-label="Possible meanings">
        {ambiguity.options.map((option, index) => (
          <button
            key={option.id}
            type="button"
            className={`ambiguity-option ${chosenId === option.id ? 'is-selected' : ''}`}
            onClick={() => onChoose(option.id)}
            aria-pressed={chosenId === option.id}
          >
            <span className="option-letter" aria-hidden="true">
              {index === 0 ? 'A' : 'B'}
            </span>
            <span className="option-body">
              <strong>{option.label}</strong>
              <span className="option-desc">{option.description}</span>
              <span className="option-preview">
                <FloraTagView {...option.recommendation.floraTag} />
              </span>
            </span>
          </button>
        ))}
      </div>

      {chosen ? <RecommendationPanel recommendation={chosen} /> : null}
    </div>
  )
}
