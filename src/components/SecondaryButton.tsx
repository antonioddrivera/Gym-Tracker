interface SecondaryButtonProps {
  onClick: () => void
  children: React.ReactNode
}

export default function SecondaryButton({ onClick, children }: SecondaryButtonProps) {
  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        padding: '14px',
        background: 'transparent',
        color: 'var(--color-text-secondary)',
        border: '0.5px solid var(--color-border-tertiary)',
        borderRadius: '12px',
        fontSize: '16px',
        cursor: 'pointer'
      }}
    >
      {children}
    </button>
  )
}