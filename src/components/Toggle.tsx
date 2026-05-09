interface ToggleProps {
  value: boolean
  onChange: (value: boolean) => void
  label: string
  isLast?: boolean  // removes bottom border on last item in a list
}

export default function Toggle({ value, onChange, label, isLast = false }: ToggleProps) {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '14px 0',
      borderBottom: isLast ? 'none' : '0.5px solid var(--color-border-tertiary)'
    }}>
      <span style={{
        fontSize: '15px',
        color: 'var(--color-text-primary)'
      }}>
        {label}
      </span>
      <div
        onClick={() => onChange(!value)}
        style={{
          width: '44px',
          height: '26px',
          borderRadius: '13px',
          background: value ? 'var(--color-text-primary)' : 'var(--color-background-secondary)',
          border: '0.5px solid var(--color-border-tertiary)',
          cursor: 'pointer',
          position: 'relative',
          transition: 'background 0.2s ease',
          flexShrink: 0
        }}
      >
        <div style={{
          position: 'absolute',
          top: '3px',
          left: value ? '21px' : '3px',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: value ? 'var(--color-background-primary)' : 'var(--color-text-secondary)',
          transition: 'left 0.2s ease'
        }} />
      </div>
    </div>
  )
}