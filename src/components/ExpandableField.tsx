import { ChevronDown } from 'lucide-react'

interface ExpandableFieldProps {
  label: string
  value: string        // current choice, shown while collapsed
  expanded: boolean
  onToggle: () => void
  children: React.ReactNode  // editor, shown only while expanded
}

export default function ExpandableField({
  label,
  value,
  expanded,
  onToggle,
  children
}: ExpandableFieldProps) {
  return (
    <div style={{
      background: 'var(--color-background-secondary)',
      border: '0.5px solid var(--color-border-tertiary)',
      borderRadius: '10px',
      overflow: 'hidden'
    }}>
      <button
        onClick={onToggle}
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          padding: '14px',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left'
        }}
      >
        <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
          {label}
        </span>
        <span style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '15px',
          color: 'var(--color-text-primary)'
        }}>
          {value}
          <ChevronDown
            size={16}
            style={{
              color: 'var(--color-text-tertiary)',
              transform: expanded ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.15s ease'
            }}
          />
        </span>
      </button>
      {expanded && (
        <div style={{ padding: '0 14px 14px' }}>
          {children}
        </div>
      )}
    </div>
  )
}
