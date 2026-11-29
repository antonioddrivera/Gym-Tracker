interface SegmentedControlProps<T extends string | number> {
  options: readonly T[]
  value: T
  onChange: (value: T) => void
  format?: (value: T) => string  // optional display formatter
  fullWidth?: boolean
}

export default function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  format,
  fullWidth = true
}: SegmentedControlProps<T>) {
  return (
    <div style={{
      display: 'flex',
      background: 'var(--color-background-secondary)',
      borderRadius: '8px',
      padding: '3px',
      gap: '2px',
      width: fullWidth ? '100%' : 'auto'
    }}>
      {options.map(option => {
        const active = option === value
        return (
          <button
            key={option}
            onClick={() => onChange(option)}
            style={{
              flex: 1,
              background: active ? 'var(--color-background-primary)' : 'transparent',
              border: active ? '0.5px solid var(--color-border-tertiary)' : 'none',
              borderRadius: '6px',
              padding: '8px 4px',
              fontSize: '13px',
              fontWeight: active ? '500' : '400',
              color: active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              whiteSpace: 'nowrap'
            }}
          >
            {format ? format(option) : option}
          </button>
        )
      })}
    </div>
  )
}