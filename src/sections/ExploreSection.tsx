import { useCallback, useEffect, useMemo, useState, type DragEvent } from 'react'
import {
  Button,
  Field,
  Input,
} from '@zendesk-ui/react-components'
import { SEMANTIC_FAMILY_LABELS } from '../engine/types'
import type { FloraHue, SemanticFamily } from '../engine/types'
import { AppSelect } from '../components/AppSelect'
import { FloraTagView, TagRow } from '../components/FloraTagView'
import {
  FAMILY_OPTIONS,
  FLORA_HUE_OPTIONS,
  SHAPE_OPTIONS,
  createGroupId,
  createTagId,
  exportExploreJson,
  isPillFromShape,
  isRemovableGroup,
  isRemovableProduct,
  loadExploreGroups,
  resetExploreGroups,
  saveExploreGroups,
  shapeFromIsPill,
  type EditableGroup,
  type EditableTag,
  type TagShape,
} from '../data/contributeStore'

type TagDragState = {
  groupId: string
  activeId: string
  insertIndex: number
}

export function ExploreSection() {
  const [groups, setGroups] = useState<EditableGroup[]>(() => loadExploreGroups())
  const [editing, setEditing] = useState(false)
  const [dragState, setDragState] = useState<TagDragState | null>(null)

  useEffect(() => {
    saveExploreGroups(groups)
  }, [groups])

  const products = useMemo(() => [...new Set(groups.map((g) => g.product))], [groups])

  const updateGroups = useCallback((updater: (prev: EditableGroup[]) => EditableGroup[]) => {
    setGroups((prev) => updater(prev))
  }, [])

  function reorderTagToIndex(groupId: string, fromId: string, insertIndex: number) {
    updateGroups((prev) =>
      prev.map((group) => {
        if (group.id !== groupId) return group
        const fromIndex = group.tags.findIndex((t) => t.id === fromId)
        if (fromIndex < 0) return group
        const next = [...group.tags]
        const [moved] = next.splice(fromIndex, 1)
        if (!moved) return group
        const adjusted = insertIndex > fromIndex ? insertIndex - 1 : insertIndex
        const clamped = Math.max(0, Math.min(adjusted, next.length))
        if (clamped === fromIndex) return group
        next.splice(clamped, 0, moved)
        return { ...group, tags: next }
      }),
    )
  }

  function addTag(groupId: string, tag: Omit<EditableTag, 'id'>) {
    updateGroups((prev) =>
      prev.map((group) => {
        if (group.id !== groupId) return group
        return {
          ...group,
          tags: [...group.tags, { ...tag, id: createTagId(groupId, tag.value) }],
        }
      }),
    )
  }

  function removeTag(groupId: string, tagId: string) {
    updateGroups((prev) =>
      prev.map((group) =>
        group.id !== groupId
          ? group
          : { ...group, tags: group.tags.filter((t) => t.id !== tagId) },
      ),
    )
  }

  function setGroupShape(groupId: string, shape: TagShape) {
    const isPill = isPillFromShape(shape)
    updateGroups((prev) =>
      prev.map((group) =>
        group.id !== groupId
          ? group
          : { ...group, tags: group.tags.map((tag) => ({ ...tag, isPill })) },
      ),
    )
  }

  function removeProductArea(product: string) {
    if (
      !window.confirm(
        `Remove “${product}” and all of its values from Explore on this browser?`,
      )
    ) {
      return
    }
    updateGroups((prev) => prev.filter((group) => group.product !== product))
  }

  function removeGroup(groupId: string) {
    const target = groups.find((g) => g.id === groupId)
    if (!target || !isRemovableGroup(target)) return
    if (
      !window.confirm(
        `Remove “${target.product} · ${target.field}” from Explore on this browser?`,
      )
    ) {
      return
    }
    updateGroups((prev) => prev.filter((group) => group.id !== groupId))
  }

  function addProductArea(input: {
    product: string
    field: string
    family: SemanticFamily
    tags: { value: string; hue: FloraHue; isEmphasis?: boolean }[]
    shape: TagShape
  }) {
    const id = createGroupId(input.product, input.field)
    const isPill = isPillFromShape(input.shape)
    const group: EditableGroup = {
      id,
      product: input.product.trim(),
      field: input.field.trim(),
      semanticFamily: input.family,
      contributed: true,
      tags: input.tags.map((tag) => ({
        id: createTagId(id, tag.value),
        value: tag.value.trim(),
        hue: tag.hue,
        isEmphasis: tag.isEmphasis,
        isPill,
      })),
    }
    updateGroups((prev) => [...prev, group])
  }

  function addFieldToProduct(input: {
    product: string
    field: string
    family: SemanticFamily
    tags: { value: string; hue: FloraHue; isEmphasis?: boolean }[]
    shape: TagShape
  }) {
    const id = createGroupId(input.product, input.field)
    const isPill = isPillFromShape(input.shape)
    const group: EditableGroup = {
      id,
      product: input.product,
      field: input.field.trim(),
      semanticFamily: input.family,
      contributed: true,
      tags: input.tags.map((tag) => ({
        id: createTagId(id, tag.value),
        value: tag.value.trim(),
        hue: tag.hue,
        isEmphasis: tag.isEmphasis,
        isPill,
      })),
    }
    updateGroups((prev) => [...prev, group])
  }

  function handleReset() {
    if (
      !window.confirm(
        'Reset Explore to the seeded Zendesk examples? Local additions and reordering will be cleared on this browser.',
      )
    ) {
      return
    }
    setGroups(resetExploreGroups())
  }

  async function handleExport() {
    const text = exportExploreJson(groups)
    try {
      await navigator.clipboard.writeText(text)
      window.alert('Copied your Explore data as JSON. You can paste it into a doc or ticket to share.')
    } catch {
      window.prompt('Copy this JSON to share your contributions:', text)
    }
  }

  return (
    <section id="explore" className="section" aria-labelledby="explore-title">
      <p className="section-kicker">Explore</p>
      <h1 id="explore-title">Examples from Zendesk products</h1>
      <p className="lede">
        See colors and shapes used today — pill for primary status, square for secondary attributes.
        Rearrange lifecycle order and add values from your product area. Changes stay in this
        browser so workshop contributions are easy to try.
      </p>

      <div className="contribute-bar">
        <p>
          <strong>Contribute</strong> — add values or fields to any product, reorder, or add a new
          area.
        </p>
        <div className="contribute-actions">
          <button
            type="button"
            className={`text-btn ${editing ? 'is-active' : ''}`}
            onClick={() => setEditing((v) => !v)}
            aria-pressed={editing}
          >
            {editing ? 'Editing on' : 'Editing off'}
          </button>
          <button type="button" className="text-btn" onClick={handleExport}>
            Copy JSON
          </button>
          <button type="button" className="text-btn" onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>

      <nav className="explore-jump" aria-label="Jump to a product">
        {products.map((product) => (
          <a key={product} href={`#explore-${slug(product)}`}>
            {product}
            {groups.filter((g) => g.product === product).every(isRemovableGroup) ? (
              <span className="jump-badge">new</span>
            ) : null}
          </a>
        ))}
      </nav>

      {products.map((product) => {
        const productGroups = groups.filter((g) => g.product === product)
        const canRemove = isRemovableProduct(productGroups)
        return (
          <div
            key={product}
            id={`explore-${slug(product)}`}
            className="explore-product"
            tabIndex={-1}
          >
            <div className="explore-product-header">
              <div className="explore-product-title">
                <h2>{product}</h2>
                {canRemove ? <span className="contrib-badge">Designer added</span> : null}
              </div>
              {canRemove ? (
                <button
                  type="button"
                  className="text-btn text-btn-danger"
                  onClick={() => removeProductArea(product)}
                >
                  Remove section
                </button>
              ) : null}
            </div>

            {productGroups.map((group) => (
              <EditableGroupCard
                key={group.id}
                group={group}
                editing={editing}
                dragState={dragState}
                onDragStateChange={setDragState}
                onReorder={reorderTagToIndex}
                onAddTag={addTag}
                onRemoveTag={removeTag}
                onRemoveGroup={removeGroup}
                onSetShape={setGroupShape}
              />
            ))}

            {editing ? (
              <AddFieldToProductForm product={product} onAdd={addFieldToProduct} />
            ) : null}
          </div>
        )
      })}

      {editing ? <AddProductForm onAdd={addProductArea} /> : null}
    </section>
  )
}


function EditableGroupCard({
  group,
  editing,
  dragState,
  onDragStateChange,
  onReorder,
  onAddTag,
  onRemoveTag,
  onRemoveGroup,
  onSetShape,
}: {
  group: EditableGroup
  editing: boolean
  dragState: TagDragState | null
  onDragStateChange: (state: TagDragState | null) => void
  onReorder: (groupId: string, fromId: string, insertIndex: number) => void
  onAddTag: (groupId: string, tag: Omit<EditableTag, 'id'>) => void
  onRemoveTag: (groupId: string, tagId: string) => void
  onRemoveGroup: (groupId: string) => void
  onSetShape: (groupId: string, shape: TagShape) => void
}) {
  const fieldShape = shapeFromIsPill(group.tags[0]?.isPill)
  const fieldIsPill = isPillFromShape(fieldShape)
  const [draftValue, setDraftValue] = useState('')
  const [draftHue, setDraftHue] = useState<FloraHue>('blue')
  const [draftEmphasis, setDraftEmphasis] = useState(false)
  const [addingStatus, setAddingStatus] = useState(false)
  const activeDrag = dragState?.groupId === group.id ? dragState : null

  function updateInsertIndex(tagId: string, clientX: number, element: HTMLElement) {
    if (!activeDrag || activeDrag.activeId === tagId) return
    const index = group.tags.findIndex((t) => t.id === tagId)
    if (index < 0) return
    const rect = element.getBoundingClientRect()
    const before = clientX < rect.left + rect.width / 2
    let insertIndex = before ? index : index + 1
    const fromIndex = group.tags.findIndex((t) => t.id === activeDrag.activeId)
    // Same slot as current position — no move.
    if (fromIndex >= 0 && (insertIndex === fromIndex || insertIndex === fromIndex + 1)) {
      insertIndex = -1
    }
    if (insertIndex === activeDrag.insertIndex) return
    onDragStateChange({ ...activeDrag, insertIndex })
  }

  function handleListDragOver(event: DragEvent<HTMLDivElement>) {
    if (!editing || !activeDrag) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }

  function handleListDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    if (!activeDrag || activeDrag.insertIndex < 0) {
      onDragStateChange(null)
      return
    }
    const { activeId, insertIndex } = activeDrag
    onDragStateChange(null)
    onReorder(group.id, activeId, insertIndex)
  }

  function handleListDragLeave(event: DragEvent<HTMLDivElement>) {
    if (!activeDrag) return
    const next = event.relatedTarget as Node | null
    if (next && event.currentTarget.contains(next)) return
    onDragStateChange({ ...activeDrag, insertIndex: -1 })
  }

  return (
    <article className="explore-group">
      <header className="explore-header">
        <h3>{group.field}</h3>
        <span className="family-pill">{SEMANTIC_FAMILY_LABELS[group.semanticFamily]}</span>
        {editing && isRemovableGroup(group) ? (
          <button
            type="button"
            className="text-btn text-btn-danger explore-remove-field"
            onClick={() => onRemoveGroup(group.id)}
          >
            Remove field
          </button>
        ) : null}
      </header>

      {editing ? (
        <div className="shape-field-control">
          <span className="eyebrow">Field shape</span>
          <div className="shape-toggle" role="group" aria-label={`Shape for ${group.field}`}>
            {SHAPE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`shape-toggle-btn ${fieldShape === option.value ? 'is-active' : ''}`}
                aria-pressed={fieldShape === option.value}
                aria-label={option.value === 'pill' ? 'Pill shape' : 'Square shape'}
                onClick={() => onSetShape(group.id, option.value)}
              >
                <FloraTagView
                  label={option.value === 'pill' ? 'Pill' : 'Square'}
                  hue="grey"
                  isPill={option.value === 'pill'}
                  size="medium"
                />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div
        className={`tag-row editable-tags ${editing ? 'is-editing' : ''} ${activeDrag ? 'is-dragging-active' : ''}`}
        role="list"
        aria-label={`${group.field} tags`}
        onDragOver={handleListDragOver}
        onDrop={handleListDrop}
        onDragLeave={handleListDragLeave}
      >
        {group.tags.map((tag, index) => (
          <div key={tag.id} className="editable-tag-slot">
            {activeDrag && activeDrag.insertIndex === index ? (
              <div className="drop-indicator" aria-hidden="true">
                <span className="drop-indicator-line" />
              </div>
            ) : null}
            <div
              role="listitem"
              className={[
                'editable-tag',
                activeDrag?.activeId === tag.id ? 'is-dragging' : '',
                activeDrag &&
                activeDrag.insertIndex === index &&
                activeDrag.activeId !== tag.id
                  ? 'is-near-drop'
                  : '',
              ]
                .filter(Boolean)
                .join(' ')}
              draggable={editing}
              onDragStart={(event) => {
                if (!editing) return
                event.dataTransfer.effectAllowed = 'move'
                event.dataTransfer.setData('text/tag-id', tag.id)
                event.dataTransfer.setData('text/group-id', group.id)
                const ghost = event.currentTarget.cloneNode(true) as HTMLElement
                ghost.classList.add('drag-ghost')
                ghost.style.position = 'absolute'
                ghost.style.top = '-9999px'
                ghost.style.left = '-9999px'
                document.body.appendChild(ghost)
                event.dataTransfer.setDragImage(ghost, 24, 18)
                window.requestAnimationFrame(() => ghost.remove())
                onDragStateChange({
                  groupId: group.id,
                  activeId: tag.id,
                  insertIndex: -1,
                })
              }}
              onDragOver={(event) => {
                if (!editing || !activeDrag) return
                event.preventDefault()
                event.stopPropagation()
                updateInsertIndex(tag.id, event.clientX, event.currentTarget)
              }}
              onDrop={(event) => {
                event.preventDefault()
                event.stopPropagation()
                if (!activeDrag || activeDrag.insertIndex < 0) {
                  onDragStateChange(null)
                  return
                }
                const { activeId, insertIndex } = activeDrag
                onDragStateChange(null)
                onReorder(group.id, activeId, insertIndex)
              }}
              onDragEnd={() => onDragStateChange(null)}
            >
              {editing ? (
                <span className="drag-handle" aria-hidden="true" title="Drag to reorder">
                  ⋮⋮
                </span>
              ) : null}
              <FloraTagView
                label={tag.value}
                hue={tag.hue}
                isEmphasis={tag.isEmphasis}
                isPill={fieldIsPill}
                icon={tag.icon ?? null}
                size="medium"
              />
              {editing ? (
                <button
                  type="button"
                  className="tag-remove"
                  aria-label={`Remove ${tag.value}`}
                  onMouseDown={(event) => event.stopPropagation()}
                  onClick={() => onRemoveTag(group.id, tag.id)}
                >
                  ×
                </button>
              ) : null}
            </div>
          </div>
        ))}
        {activeDrag && activeDrag.insertIndex === group.tags.length ? (
          <div className="drop-indicator drop-indicator-end" aria-hidden="true">
            <span className="drop-indicator-line" />
          </div>
        ) : null}
      </div>

      {editing ? (
        addingStatus ? (
          <form
            className="add-tag-form"
            onSubmit={(event) => {
              event.preventDefault()
              if (!draftValue.trim()) return
              onAddTag(group.id, {
                value: draftValue.trim(),
                hue: draftHue,
                isEmphasis: draftEmphasis,
                isPill: fieldIsPill,
              })
              // Keep form open and cleared so another value can be added immediately.
              setDraftValue('')
              setDraftEmphasis(false)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault()
                setAddingStatus(false)
                setDraftValue('')
                setDraftEmphasis(false)
              }
            }}
          >
            <Field>
              <Field.Label>Add</Field.Label>
              <Input
                isCompact
                value={draftValue}
                onChange={(e) => setDraftValue(e.target.value)}
                placeholder="e.g. Partially received"
                autoFocus
              />
            </Field>
            <Field>
              <Field.Label>Flora hue</Field.Label>
              <AppSelect
                isCompact
                value={draftHue}
                onChange={(next) => setDraftHue(next as FloraHue)}
                options={FLORA_HUE_OPTIONS}
                aria-label="Flora hue"
              />
            </Field>
            <label className="emphasis-check">
              <input
                type="checkbox"
                checked={draftEmphasis}
                onChange={(e) => setDraftEmphasis(e.target.checked)}
              />
              High emphasis
            </label>
            <div className="add-tag-actions">
              <Button type="submit" size="small">
                Add
              </Button>
              <button
                type="button"
                className="add-tag-cancel"
                onClick={() => {
                  setAddingStatus(false)
                  setDraftValue('')
                  setDraftEmphasis(false)
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button type="button" className="text-btn add-inline-btn" onClick={() => setAddingStatus(true)}>
            + Add
          </button>
        )
      ) : null}
    </article>
  )
}

function AddFieldToProductForm({
  product,
  onAdd,
}: {
  product: string
  onAdd: (input: {
    product: string
    field: string
    family: SemanticFamily
    tags: { value: string; hue: FloraHue; isEmphasis?: boolean }[]
    shape: TagShape
  }) => void
}) {
  const [open, setOpen] = useState(false)
  const [field, setField] = useState('')
  const [family, setFamily] = useState<SemanticFamily>('lifecycle')
  const [statuses, setStatuses] = useState<
    { value: string; hue: FloraHue; isEmphasis?: boolean }[]
  >([])
  const [draftValue, setDraftValue] = useState('')
  const [hue, setHue] = useState<FloraHue>('blue')
  const [draftEmphasis, setDraftEmphasis] = useState(false)
  const [shape, setShape] = useState<TagShape>('pill')

  function resetForm() {
    setField('')
    setFamily('lifecycle')
    setStatuses([])
    setDraftValue('')
    setHue('blue')
    setDraftEmphasis(false)
    setShape('pill')
    setOpen(false)
  }

  function queueStatus() {
    if (!draftValue.trim()) return
    setStatuses((prev) => [
      ...prev,
      { value: draftValue.trim(), hue, isEmphasis: draftEmphasis || undefined },
    ])
    setDraftValue('')
    setDraftEmphasis(false)
  }

  if (!open) {
    return (
      <button type="button" className="text-btn add-inline-btn" onClick={() => setOpen(true)}>
        + Add field to {product}
      </button>
    )
  }

  return (
    <form
      className="add-field-form"
      onSubmit={(event) => {
        event.preventDefault()
        const pending = draftValue.trim()
          ? [...statuses, { value: draftValue.trim(), hue, isEmphasis: draftEmphasis || undefined }]
          : statuses
        if (!field.trim() || pending.length === 0) return
        onAdd({ product, field, family, tags: pending, shape })
        resetForm()
      }}
    >
      <p className="add-field-title">Add a field to {product}</p>
      <div className="add-product-grid">
        <Field>
          <Field.Label>Field</Field.Label>
          <Input
            value={field}
            onChange={(e) => setField(e.target.value)}
            placeholder="e.g. Priority"
            autoFocus
          />
        </Field>
        <Field>
          <Field.Label>Semantic family</Field.Label>
          <AppSelect
            value={family}
            onChange={(next) => setFamily(next as SemanticFamily)}
            options={FAMILY_OPTIONS}
            aria-label="Semantic family"
          />
        </Field>
      </div>

      <div className="shape-field-control add-product-shape">
        <span className="eyebrow">Field shape</span>
        <div className="shape-toggle" role="group" aria-label="Field shape">
          {SHAPE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`shape-toggle-btn ${shape === option.value ? 'is-active' : ''}`}
              aria-pressed={shape === option.value}
              aria-label={option.value === 'pill' ? 'Pill shape' : 'Square shape'}
              onClick={() => setShape(option.value)}
            >
              <FloraTagView
                label={option.value === 'pill' ? 'Pill' : 'Square'}
                hue="grey"
                isPill={option.value === 'pill'}
                size="medium"
              />
            </button>
          ))}
        </div>
      </div>

      <div className="multi-status-builder">
        <span className="eyebrow">Values</span>
        {statuses.length > 0 ? (
          <TagRow>
            {statuses.map((status, index) => (
              <span key={`${status.value}-${index}`} className="draft-status">
                <FloraTagView
                  label={status.value}
                  hue={status.hue}
                  isEmphasis={status.isEmphasis}
                  isPill={isPillFromShape(shape)}
                />
                <button
                  type="button"
                  className="tag-remove"
                  aria-label={`Remove ${status.value}`}
                  onClick={() => setStatuses((prev) => prev.filter((_, i) => i !== index))}
                >
                  ×
                </button>
              </span>
            ))}
          </TagRow>
        ) : null}

        <div className="add-tag-form is-nested">
          <Field>
            <Field.Label>Add</Field.Label>
            <Input
              isCompact
              value={draftValue}
              onChange={(e) => setDraftValue(e.target.value)}
              placeholder="e.g. High"
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  queueStatus()
                }
              }}
            />
          </Field>
          <Field>
            <Field.Label>Flora hue</Field.Label>
            <AppSelect
              isCompact
              value={hue}
              onChange={(next) => setHue(next as FloraHue)}
              options={FLORA_HUE_OPTIONS}
              aria-label="Flora hue"
            />
          </Field>
          <label className="emphasis-check">
            <input
              type="checkbox"
              checked={draftEmphasis}
              onChange={(e) => setDraftEmphasis(e.target.checked)}
            />
            High emphasis
          </label>
          <div className="add-tag-actions">
            <Button type="button" size="small" onClick={queueStatus} disabled={!draftValue.trim()}>
              Add
            </Button>
          </div>
        </div>
      </div>

      <div className="add-tag-actions">
        <Button type="submit" isPrimary disabled={!field.trim() || (statuses.length === 0 && !draftValue.trim())}>
          Add field
        </Button>
        <Button type="button" onClick={resetForm}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

function AddProductForm({
  onAdd,
}: {
  onAdd: (input: {
    product: string
    field: string
    family: SemanticFamily
    tags: { value: string; hue: FloraHue; isEmphasis?: boolean }[]
    shape: TagShape
  }) => void
}) {
  const [open, setOpen] = useState(false)
  const [product, setProduct] = useState('AI Agents')
  const [field, setField] = useState('Status')
  const [family, setFamily] = useState<SemanticFamily>('lifecycle')
  const [statuses, setStatuses] = useState<
    { value: string; hue: FloraHue; isEmphasis?: boolean }[]
  >([])
  const [draftValue, setDraftValue] = useState('')
  const [hue, setHue] = useState<FloraHue>('blue')
  const [draftEmphasis, setDraftEmphasis] = useState(false)
  const [shape, setShape] = useState<TagShape>('pill')

  function resetForm() {
    setProduct('AI Agents')
    setField('Status')
    setFamily('lifecycle')
    setStatuses([])
    setDraftValue('')
    setHue('blue')
    setDraftEmphasis(false)
    setShape('pill')
    setOpen(false)
  }

  function queueStatus() {
    if (!draftValue.trim()) return
    setStatuses((prev) => [
      ...prev,
      { value: draftValue.trim(), hue, isEmphasis: draftEmphasis || undefined },
    ])
    setDraftValue('')
    setDraftEmphasis(false)
  }

  if (!open) {
    return (
      <button type="button" className="text-btn add-product-trigger" onClick={() => setOpen(true)}>
        + Add product area
      </button>
    )
  }

  return (
    <form
      className="add-product-form"
      onSubmit={(event) => {
        event.preventDefault()
        const pending = draftValue.trim()
          ? [...statuses, { value: draftValue.trim(), hue, isEmphasis: draftEmphasis || undefined }]
          : statuses
        if (!product.trim() || !field.trim() || pending.length === 0) return
        onAdd({ product, field, family, tags: pending, shape })
        const productName = product.trim()
        resetForm()
        window.requestAnimationFrame(() => {
          document.getElementById(`explore-${slug(productName)}`)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          })
        })
      }}
    >
      <div className="add-product-intro">
        <h2>Add a product area</h2>
        <p>
          Start a new section for areas like AI Agents or Employee Service. Field shape applies to
          every value in that field.
        </p>
      </div>

      <div className="add-product-grid">
        <Field>
          <Field.Label>Product or area</Field.Label>
          <Input value={product} onChange={(e) => setProduct(e.target.value)} />
        </Field>
        <Field>
          <Field.Label>Field</Field.Label>
          <Input value={field} onChange={(e) => setField(e.target.value)} placeholder="Status" />
        </Field>
        <Field>
          <Field.Label>Semantic family</Field.Label>
          <AppSelect
            value={family}
            onChange={(next) => setFamily(next as SemanticFamily)}
            options={FAMILY_OPTIONS}
            aria-label="Semantic family"
          />
        </Field>
      </div>

      <div className="shape-field-control add-product-shape">
        <span className="eyebrow">Field shape</span>
        <div className="shape-toggle" role="group" aria-label="Field shape">
          {SHAPE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`shape-toggle-btn ${shape === option.value ? 'is-active' : ''}`}
              aria-pressed={shape === option.value}
              aria-label={option.value === 'pill' ? 'Pill shape' : 'Square shape'}
              onClick={() => setShape(option.value)}
            >
              <FloraTagView
                label={option.value === 'pill' ? 'Pill' : 'Square'}
                hue="grey"
                isPill={option.value === 'pill'}
                size="medium"
              />
            </button>
          ))}
        </div>
      </div>

      <div className="multi-status-builder">
        <span className="eyebrow">Values</span>
        {statuses.length > 0 ? (
          <TagRow>
            {statuses.map((status, index) => (
              <span key={`${status.value}-${index}`} className="draft-status">
                <FloraTagView
                  label={status.value}
                  hue={status.hue}
                  isEmphasis={status.isEmphasis}
                  isPill={isPillFromShape(shape)}
                />
                <button
                  type="button"
                  className="tag-remove"
                  aria-label={`Remove ${status.value}`}
                  onClick={() => setStatuses((prev) => prev.filter((_, i) => i !== index))}
                >
                  ×
                </button>
              </span>
            ))}
          </TagRow>
        ) : null}

        <div className="add-tag-form is-nested">
          <Field>
            <Field.Label>Add</Field.Label>
            <Input
              isCompact
              value={draftValue}
              onChange={(e) => setDraftValue(e.target.value)}
              placeholder="e.g. Needs review"
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  queueStatus()
                }
              }}
            />
          </Field>
          <Field>
            <Field.Label>Flora hue</Field.Label>
            <AppSelect
              isCompact
              value={hue}
              onChange={(next) => setHue(next as FloraHue)}
              options={FLORA_HUE_OPTIONS}
              aria-label="Flora hue"
            />
          </Field>
          <label className="emphasis-check">
            <input
              type="checkbox"
              checked={draftEmphasis}
              onChange={(e) => setDraftEmphasis(e.target.checked)}
            />
            High emphasis
          </label>
          <div className="add-tag-actions">
            <Button type="button" size="small" onClick={queueStatus} disabled={!draftValue.trim()}>
              Add
            </Button>
          </div>
        </div>
      </div>

      <div className="add-tag-actions">
        <Button
          type="submit"
          isPrimary
          disabled={!product.trim() || !field.trim() || (statuses.length === 0 && !draftValue.trim())}
        >
          Add product area
        </Button>
        <Button type="button" onClick={resetForm}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

function slug(value: string) {
  return value.toLowerCase().replace(/\s+/g, '-')
}
