import { Combobox, ComboboxField, Option } from '@zendesk-ui/react-components'

export type AppSelectOption = {
  value: string
  label: string
}

type AppSelectProps = {
  value: string
  onChange: (value: string) => void
  options: readonly AppSelectOption[] | readonly string[]
  'aria-label'?: string
  isCompact?: boolean
}

function normalizeOptions(
  options: AppSelectProps['options'],
): AppSelectOption[] {
  return options.map((option) =>
    typeof option === 'string' ? { value: option, label: option } : option,
  )
}

/**
 * Select-only Combobox that opens its listbox below the trigger.
 * Prefer this over native Flora `Select`, whose OS menu aligns to the
 * selected option and overlaps the focused field.
 *
 * Combobox must sit in Garden dropdowns `ComboboxField` (not forms `Field`).
 */
export function AppSelect({
  value,
  onChange,
  options,
  isCompact,
  'aria-label': ariaLabel,
}: AppSelectProps) {
  const items = normalizeOptions(options)

  return (
    <ComboboxField>
      <Combobox
        isEditable={false}
        isCompact={isCompact}
        selectionValue={value}
        listboxAriaLabel={ariaLabel}
        inputProps={{ 'aria-label': ariaLabel }}
        onChange={({ selectionValue }) => {
          if (typeof selectionValue === 'string') onChange(selectionValue)
        }}
      >
        {items.map((item) => (
          <Option key={item.value} value={item.value} label={item.label} />
        ))}
      </Combobox>
    </ComboboxField>
  )
}
