export type SelectValue = string | number | boolean
type Item = SelectValue | object
export type Options = readonly Item[] | Record<string, Item>

export interface SelectOption {
  label: string
  value: SelectValue
  raw: Item
  disabled: boolean
}

function isValue(value: unknown): value is SelectValue {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
}

export function normalizeOptions(options: Options, labelKey = 'label', valueKey = 'value') {
  const items: SelectOption[] = []
  const isArray = Array.isArray(options)
  const entries = Object.entries<Item>(options)

  for (const [key, raw] of entries) {
    const fields = typeof raw === 'object' && raw !== null ? raw as Record<string, unknown> : null
    const label = fields ? fields[labelKey] : raw
    const value = isArray ? (fields ? fields[valueKey] : raw) : key

    if (isValue(label) && isValue(value)) {
      items.push({ label: String(label), value, raw, disabled: fields?.disabled === true })
    }
  }

  if (import.meta.env.DEV && items.length < entries.length) {
    const keys = isArray ? `«${labelKey}» и «${valueKey}»` : `«${labelKey}»`
    console.warn(`[CustomSelect] Пропущено ${entries.length - items.length} из ${entries.length}. Проверьте ${keys}.`)
  }

  return items
}
