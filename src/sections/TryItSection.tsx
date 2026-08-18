import { useMemo, useState } from 'react'
import {
  Button,
  Field,
  Input,
  Textarea,
} from '@zendesk-ui/react-components'
import { QUICK_STARTS } from '../data/examples'
import { chooseClarification, recommend } from '../engine/recommend'
import type { AmbiguityResult, Recommendation, RecommendationInput } from '../engine/types'
import { AmbiguityClarifier } from '../components/AmbiguityClarifier'
import { AppSelect } from '../components/AppSelect'
import { RecommendationPanel } from '../components/RecommendationPanel'

const PRODUCTS = [
  'Change Management',
  'ITAM',
  'Purchase Orders',
  'Knowledge',
  'SaaS Management',
  'Other',
]

const FIELDS = ['Status', 'Risk', 'Type', 'Health', 'Catalog visibility', 'Categories', 'State']

export function TryItSection() {
  const [product, setProduct] = useState('Purchase Orders')
  const [field, setField] = useState('Status')
  const [value, setValue] = useState('Pending approval')
  const [context, setContext] = useState(
    'The purchase order has been submitted and is waiting for a manager to approve it. Nothing has failed.',
  )
  const [submitted, setSubmitted] = useState<RecommendationInput | null>({
    product: 'Purchase Orders',
    field: 'Status',
    value: 'Pending approval',
    context:
      'The purchase order has been submitted and is waiting for a manager to approve it. Nothing has failed.',
  })
  const [clarificationId, setClarificationId] = useState<string | undefined>()

  const result = useMemo(() => (submitted ? recommend(submitted) : null), [submitted])

  const chosen: Recommendation | undefined =
    result?.kind === 'ambiguity' && clarificationId
      ? chooseClarification(result, clarificationId)
      : undefined

  function run(input: RecommendationInput) {
    setSubmitted(input)
    setClarificationId(undefined)
  }

  function onRecommend() {
    run({ product, field, value, context })
  }

  function applyQuickStart(id: string) {
    const example = QUICK_STARTS.find((q) => q.id === id)
    if (!example) return
    setProduct(example.product)
    setField(example.field)
    setValue(example.value)
    setContext(example.context)
    run({
      product: example.product,
      field: example.field,
      value: example.value,
      context: example.context,
    })
  }

  return (
    <section id="try-it" className="section try-section" aria-labelledby="try-title">
      <p className="section-kicker">Try it</p>
      <h1 id="try-title">Describe what you need to represent</h1>
      <p className="lede">
        Share a little product context, and we will suggest a Flora tag with a clear explanation.
        You can start from an example below, or enter your own.
      </p>

      <div className="quick-starts" role="group" aria-label="Example use cases">
        {QUICK_STARTS.map((example) => (
          <button
            key={example.id}
            type="button"
            className="quick-chip"
            onClick={() => applyQuickStart(example.id)}
          >
            {example.label}
          </button>
        ))}
      </div>

      <form
        className="try-form"
        onSubmit={(event) => {
          event.preventDefault()
          onRecommend()
        }}
      >
        <div className="form-grid">
          <Field>
            <Field.Label>Product or area</Field.Label>
            <AppSelect
              value={product}
              onChange={setProduct}
              options={PRODUCTS}
              aria-label="Product or area"
            />
          </Field>

          <Field>
            <Field.Label>Field or concept</Field.Label>
            <AppSelect
              value={field}
              onChange={setField}
              options={FIELDS}
              aria-label="Field or concept"
            />
          </Field>

          <div className="span-2">
            <Field>
              <Field.Label>Tag value</Field.Label>
              <Input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="For example, Pending approval"
              />
            </Field>
          </div>

          <div className="span-2">
            <Field>
              <Field.Label>Context (optional)</Field.Label>
              <Textarea
                minRows={3}
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="A short note about what this means in the product. For example: waiting for approval, nothing has failed."
              />
            </Field>
          </div>
        </div>

        <Button type="submit" isPrimary>
          Suggest a Flora tag
        </Button>
      </form>

      {result?.kind === 'recommendation' ? (
        <RecommendationPanel recommendation={result} />
      ) : null}

      {result?.kind === 'ambiguity' ? (
        <AmbiguityClarifier
          ambiguity={result as AmbiguityResult}
          chosenId={clarificationId}
          chosen={chosen}
          onChoose={setClarificationId}
        />
      ) : null}
    </section>
  )
}
