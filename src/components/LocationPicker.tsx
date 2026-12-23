// a location field: type a new location or tap one used before (tap the chosen one again to clear it)
export default function LocationPicker({ value, onChange, knownLocations }: {
  value: string
  onChange: (value: string) => void
  knownLocations: string[]
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
      <input
        type="text"
        aria-label="Location"
        placeholder="Location (optional)"
        value={value}
        maxLength={50}
        onChange={e => onChange(e.target.value)}
        style={{
          width: '100%',
          padding: '12px 14px',
          fontSize: '15px',
          background: 'var(--color-background-primary)',
          border: '1px solid var(--color-border-tertiary)',
          borderRadius: '10px',
          color: 'var(--color-text-primary)',
          boxSizing: 'border-box',
          outline: 'none'
        }}
      />
      {knownLocations.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {knownLocations.map(l => (
            <button
              key={l}
              type="button"
              onClick={() => onChange(l === value ? '' : l)}
              style={{
                fontSize: '13px',
                padding: '6px 10px',
                borderRadius: '999px',
                cursor: 'pointer',
                border: '1px solid var(--color-border-tertiary)',
                background: l === value ? 'var(--color-text-primary)' : 'var(--color-background-secondary)',
                color: l === value ? 'var(--color-text-on-primary)' : 'var(--color-text-secondary)'
              }}
            >
              {l}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
