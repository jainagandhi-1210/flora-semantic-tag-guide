import type { FloraHue, SemanticFamily } from '../engine/types'
import { EXAMPLE_GROUPS, type ExampleGroup, type ExampleTag } from './examples'

export type IconOption = NonNullable<ExampleTag['icon']> | null

export interface EditableTag extends ExampleTag {
  id: string
}

export interface EditableGroup extends Omit<ExampleGroup, 'tags'> {
  tags: EditableTag[]
  /** True when designers added this group locally */
  contributed?: boolean
}

const STORAGE_KEY = 'flora-semantic-tags-explore-v7'

export const SHAPE_OPTIONS = [
  { value: 'pill', label: 'Pill (round)' },
  { value: 'square', label: 'Square' },
] as const

export type TagShape = (typeof SHAPE_OPTIONS)[number]['value']

export function shapeFromIsPill(isPill?: boolean): TagShape {
  return isPill === false ? 'square' : 'pill'
}

export function isPillFromShape(shape: TagShape): boolean {
  return shape === 'pill'
}

export const FLORA_HUE_OPTIONS: { value: FloraHue; label: string }[] = [
  { value: 'grey', label: 'Grey' },
  { value: 'blue', label: 'Blue' },
  { value: 'green', label: 'Green' },
  { value: 'azure', label: 'Azure' },
  { value: 'royal', label: 'Royal' },
  { value: 'purple', label: 'Purple' },
  { value: 'pink', label: 'Pink' },
  { value: 'orange', label: 'Orange' },
  { value: 'crimson', label: 'Crimson' },
  { value: 'kale', label: 'Kale' },
  { value: 'lemon', label: 'Lemon' },
  { value: 'successHue', label: 'Success' },
  { value: 'warningHue', label: 'Warning' },
  { value: 'dangerHue', label: 'Danger' },
  { value: 'primaryHue', label: 'Primary / info' },
]

export const FAMILY_OPTIONS: { value: SemanticFamily; label: string }[] = [
  { value: 'classification', label: 'Classification' },
  { value: 'lifecycle', label: 'Lifecycle' },
  { value: 'health', label: 'Health / outcome' },
  { value: 'severity', label: 'Severity / risk' },
]

/** Seeded AI Agents area — designers can extend this. */
export const AI_AGENTS_SEED: ExampleGroup = {
  id: 'ai-agents-status',
  product: 'AI Agents',
  field: 'Status',
  semanticFamily: 'lifecycle',
  tags: [
    { value: 'Draft', hue: 'grey' },
    { value: 'In review', hue: 'blue' },
    { value: 'Published', hue: 'green' },
    { value: 'Paused', hue: 'orange' },
  ],
}

/** Designer-added areas (including the AI Agents starter) can be removed. */
export function isRemovableGroup(group: Pick<EditableGroup, 'id' | 'product' | 'contributed'>): boolean {
  if (group.contributed) return true
  if (group.id === AI_AGENTS_SEED.id || group.id.startsWith('contrib-')) return true
  if (group.product === AI_AGENTS_SEED.product) return true
  return false
}

export function isRemovableProduct(groups: EditableGroup[]): boolean {
  return groups.length > 0 && groups.every(isRemovableGroup)
}

function normalizeGroups(groups: EditableGroup[]): EditableGroup[] {
  return groups.map((group) => {
    const contributed = isRemovableGroup(group) ? true : Boolean(group.contributed)
    const fieldIsPill = group.tags[0]?.isPill !== false
    return {
      ...group,
      contributed,
      tags: group.tags.map((tag) => ({ ...tag, isPill: fieldIsPill })),
    }
  })
}

function withTagIds(groups: ExampleGroup[], contributed = false): EditableGroup[] {
  return groups.map((group) => ({
    ...group,
    contributed,
    tags: group.tags.map((tag, index) => ({
      ...tag,
      id: `${group.id}-tag-${index}-${slug(tag.value)}`,
    })),
  }))
}

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function createDefaultGroups(): EditableGroup[] {
  return [
    ...withTagIds(EXAMPLE_GROUPS, false),
    ...withTagIds([AI_AGENTS_SEED], true),
  ]
}

export function loadExploreGroups(): EditableGroup[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultGroups()
    const parsed = JSON.parse(raw) as EditableGroup[]
    if (!Array.isArray(parsed) || parsed.length === 0) return createDefaultGroups()
    return normalizeGroups(parsed)
  } catch {
    return createDefaultGroups()
  }
}

export function saveExploreGroups(groups: EditableGroup[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(groups))
}

export function resetExploreGroups(): EditableGroup[] {
  localStorage.removeItem(STORAGE_KEY)
  return createDefaultGroups()
}

export function createTagId(groupId: string, value: string) {
  return `${groupId}-tag-${Date.now()}-${slug(value || 'tag')}`
}

export function createGroupId(product: string, field: string) {
  return `contrib-${slug(product)}-${slug(field)}-${Date.now()}`
}

export function exportExploreJson(groups: EditableGroup[]) {
  return JSON.stringify(groups, null, 2)
}
