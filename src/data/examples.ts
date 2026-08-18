import type { FloraHue, SemanticFamily } from '../engine/types'

export interface ExampleTag {
  value: string
  hue?: FloraHue
  isEmphasis?: boolean
  /** Flora default is pill. Use `false` for square (filters / secondary table attributes). */
  isPill?: boolean
  icon?: 'check' | 'warning' | 'error' | 'info' | 'severity-high' | null
}

export interface ExampleGroup {
  id: string
  product: string
  field: string
  semanticFamily: SemanticFamily
  tags: ExampleTag[]
}

/**
 * Structured Zendesk product examples for Explore.
 * Easy to extend during / after workshops.
 */
export const EXAMPLE_GROUPS: ExampleGroup[] = [
  {
    id: 'cm-type',
    product: 'Change Management',
    field: 'Type',
    semanticFamily: 'classification',
    tags: [
      { value: 'Standard', hue: 'green', isPill: false },
      { value: 'Normal', hue: 'blue', isPill: false },
      { value: 'Emergency', hue: 'red', isPill: false },
      { value: 'Minor', hue: 'lemon', isPill: false },
      { value: 'Operational', hue: 'purple', isPill: false },
    ],
  },
  {
    id: 'cm-risk',
    product: 'Change Management',
    field: 'Risk',
    semanticFamily: 'severity',
    tags: [
      { value: 'Low', hue: 'grey', icon: 'warning' },
      { value: 'Medium', hue: 'warningHue', icon: 'warning' },
      { value: 'High', hue: 'dangerHue', isEmphasis: true, icon: 'severity-high' },
    ],
  },
  {
    id: 'cm-status',
    product: 'Change Management',
    field: 'Status',
    semanticFamily: 'lifecycle',
    tags: [
      { value: 'Draft', hue: 'grey' },
      { value: 'Pending approval', hue: 'blue' },
      { value: 'Scheduled', hue: 'purple' },
      { value: 'Implemented', hue: 'lemon' },
      { value: 'Review', hue: 'teal' },
      { value: 'Closed', hue: 'green' },
      { value: 'Rolled back', hue: 'orange' },
      { value: 'Canceled', hue: 'pink' },
    ],
  },
  {
    id: 'knowledge-health',
    product: 'Knowledge',
    field: 'Health',
    semanticFamily: 'health',
    tags: [
      { value: 'Active', hue: 'successHue' },
      { value: 'Expired credentials', hue: 'warningHue', isEmphasis: true, icon: 'warning' },
      { value: 'Sync failed', hue: 'dangerHue', isEmphasis: true, icon: 'error' },
      { value: 'Initial sync', hue: 'primaryHue', icon: 'info' },
    ],
  },
  {
    id: 'saas-categories',
    product: 'SaaS Management',
    field: 'Categories',
    semanticFamily: 'classification',
    tags: [
      { value: 'Collaboration', hue: 'grey', isPill: false },
      { value: 'Design', hue: 'grey', isPill: false },
      { value: 'Prototype', hue: 'grey', isPill: false },
      { value: 'Messaging', hue: 'grey', isPill: false },
      { value: 'Video conference', hue: 'grey', isPill: false },
    ],
  },
  {
    id: 'saas-visibility',
    product: 'SaaS Management',
    field: 'Catalog visibility',
    semanticFamily: 'classification',
    tags: [
      { value: 'Visible', hue: 'green', isPill: false },
      { value: 'Not visible', hue: 'grey', isPill: false },
    ],
  },
  {
    id: 'playbook-status',
    product: 'Playbooks',
    field: 'Playbook status',
    semanticFamily: 'lifecycle',
    tags: [
      { value: 'Active', hue: 'successHue', isEmphasis: true },
      { value: 'Draft', hue: 'grey' },
      { value: 'Inactive', hue: 'grey' },
      { value: 'Archived', hue: 'grey' },
    ],
  },
  {
    id: 'config-status',
    product: 'Configuration',
    field: 'Configuration status',
    semanticFamily: 'health',
    tags: [
      { value: 'Completed', hue: 'successHue', icon: 'check' },
      { value: 'Action needed', hue: 'warningHue', icon: 'warning' },
    ],
  },
  {
    id: 'policy-version',
    product: 'Policies',
    field: 'Policy version',
    semanticFamily: 'lifecycle',
    tags: [
      { value: 'Active', hue: 'successHue', isEmphasis: true },
      { value: 'Default', hue: 'grey' },
    ],
  },
  {
    id: 'audit-log',
    product: 'Audit log',
    field: 'Event type',
    semanticFamily: 'classification',
    tags: [
      { value: 'CI/CD', hue: 'grey', isPill: false },
      { value: 'Edit', hue: 'grey', isPill: false },
      { value: 'Open', hue: 'grey', isPill: false },
      { value: 'Status change', hue: 'grey', isPill: false },
      { value: 'Created', hue: 'grey', isPill: false },
    ],
  },
  {
    id: 'po-status',
    product: 'Purchase Orders',
    field: 'Status',
    semanticFamily: 'lifecycle',
    tags: [
      { value: 'Draft', hue: 'grey', isPill: true },
      { value: 'Pending approval', hue: 'blue', isPill: true },
      { value: 'Approved', hue: 'green', isPill: true },
      { value: 'Ordered', hue: 'azure', isPill: true },
    ],
  },
  {
    id: 'itam-assets',
    product: 'ITAM assets',
    field: 'State',
    semanticFamily: 'lifecycle',
    tags: [
      { value: 'Available', hue: 'green' },
      { value: 'Unavailable', hue: 'grey' },
      { value: 'In use', hue: 'blue' },
      { value: 'Retired', hue: 'grey' },
    ],
  },
]

export interface QuickStartExample {
  id: string
  label: string
  product: string
  field: string
  value: string
  context: string
}

export const QUICK_STARTS: QuickStartExample[] = [
  {
    id: 'po-pending',
    label: 'Purchase order · Pending approval',
    product: 'Purchase Orders',
    field: 'Status',
    value: 'Pending approval',
    context:
      'The purchase order has been submitted and is waiting for a manager to approve it. Nothing has failed.',
  },
  {
    id: 'knowledge-sync',
    label: 'Knowledge source · Sync failed',
    product: 'Knowledge',
    field: 'Health',
    value: 'Sync failed',
    context: 'The knowledge source sync stopped with an error and needs intervention.',
  },
  {
    id: 'cm-high',
    label: 'Change request · High risk',
    product: 'Change Management',
    field: 'Risk',
    value: 'High',
    context: 'Risk assessment for a production change.',
  },
  {
    id: 'itam-available',
    label: 'IT asset · Available',
    product: 'ITAM',
    field: 'State',
    value: 'Available',
    context:
      'The laptop is in inventory and ready to be assigned. This is a lifecycle state, not a health check.',
  },
  {
    id: 'cm-emergency',
    label: 'Type · Emergency',
    product: 'Change Management',
    field: 'Type',
    value: 'Emergency',
    context: '',
  },
]
