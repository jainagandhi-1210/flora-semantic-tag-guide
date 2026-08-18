import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { Tag } from '@zendesk-ui/react-components'
import type { FloraTagProps, IconKind } from '../engine/types'

/** 12px icons fit Flora medium tags without expanding height. */
import checkCircleFill from '@zendeskgarden/svg-icons/src/12/check-circle-fill.svg?raw'
import alertWarningFill from '@zendeskgarden/svg-icons/src/12/alert-warning-fill.svg?raw'
import alertErrorFill from '@zendeskgarden/svg-icons/src/12/alert-error-fill.svg?raw'
import infoFill from '@zendeskgarden/svg-icons/src/12/info-fill.svg?raw'

const ICON_SVG: Record<Exclude<IconKind, null>, string> = {
  check: checkCircleFill,
  warning: alertWarningFill,
  error: alertErrorFill,
  info: infoFill,
  /** Use fill (not stroke) so High matches Sync failed / Action needed. */
  'severity-high': alertWarningFill,
}

type TagSize = NonNullable<FloraTagProps['size']>

/**
 * Garden sizeStyles already use the same fontSize/height for pill and square at a
 * given size — only border-radius (and small-pill padding) branch on isPill.
 * Pin the shared box here so shape cannot drift type or padding.
 */
const SIZE_BOX: Record<
  TagSize,
  Pick<CSSProperties, 'fontSize' | 'lineHeight' | 'height' | 'paddingLeft' | 'paddingRight'>
> = {
  small: {
    fontSize: 10,
    lineHeight: '16px',
    height: 16,
    paddingLeft: 6,
    paddingRight: 6,
  },
  medium: {
    fontSize: 12,
    lineHeight: '20px',
    height: 20,
    paddingLeft: 8,
    paddingRight: 8,
  },
  large: {
    fontSize: 12,
    lineHeight: '32px',
    height: 32,
    paddingLeft: 12,
    paddingRight: 12,
  },
}

/**
 * Garden Tag styles `& > * { width: 100%; overflow: hidden }` for ellipsis.
 * Keep icon + label in ONE child, override width/overflow so icons aren’t clipped.
 */
const CONTENT_STYLE: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  width: 'max-content',
  maxWidth: '100%',
  minWidth: 0,
  overflow: 'visible',
  textAlign: 'start',
  color: 'inherit',
  fontSize: 'inherit',
  lineHeight: 'inherit',
  fontWeight: 'inherit',
}

const LABEL_STYLE: CSSProperties = {
  fontSize: 'inherit',
  lineHeight: 'inherit',
  fontWeight: 'inherit',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  minWidth: 0,
}

const ICON_STYLE: CSSProperties = {
  display: 'block',
  width: 12,
  height: 12,
  flexShrink: 0,
  lineHeight: 0,
}

function TagIcon({ kind }: { kind: Exclude<IconKind, null> }) {
  // Strip intrinsic width/height so CSS alone controls size inside the tag.
  const svg = ICON_SVG[kind]
    .replace(/\s(width|height)="[^"]*"/g, '')
    .replace('<svg ', '<svg width="12" height="12" ')

  return (
    <span aria-hidden style={ICON_STYLE} className="tag-icon" dangerouslySetInnerHTML={{ __html: svg }} />
  )
}

/** Renders an actual Flora Tag from engine props. */
export function FloraTagView({
  label,
  hue,
  isEmphasis = false,
  isPill = true,
  size = 'medium',
  icon = null,
  style,
  className,
  ...rest
}: Partial<FloraTagProps> & {
  label: string
  isPill?: boolean
  style?: CSSProperties
} & HTMLAttributes<HTMLDivElement>) {
  const tagSize: TagSize = size ?? 'medium'
  const box = SIZE_BOX[tagSize]
  const shapeClass = isPill ? 'flora-tag--pill' : 'flora-tag--square'
  const sizeClass = `flora-tag--${tagSize}`

  return (
    <Tag
      hue={hue}
      isEmphasis={isEmphasis}
      isPill={isPill}
      size={tagSize}
      className={['flora-tag', sizeClass, shapeClass, className].filter(Boolean).join(' ')}
      style={{
        width: 'fit-content',
        maxWidth: '100%',
        boxSizing: 'border-box',
        // Shared across pill + square — shape must not change type metrics.
        fontSize: box.fontSize,
        lineHeight: box.lineHeight,
        height: box.height,
        paddingTop: 0,
        paddingBottom: 0,
        paddingLeft: box.paddingLeft,
        paddingRight: box.paddingRight,
        // Only intentional shape difference.
        borderRadius: isPill ? 100 : 4,
        ...style,
      }}
      {...rest}
    >
      <span style={CONTENT_STYLE}>
        {icon ? <TagIcon kind={icon} /> : null}
        <span className="tag-label" style={LABEL_STYLE}>
          {label}
        </span>
      </span>
    </Tag>
  )
}

export function TagRow({ children }: { children: ReactNode }) {
  return <div className="tag-row">{children}</div>
}
