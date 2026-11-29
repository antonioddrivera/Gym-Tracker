interface PrimaryButtonProps {
  onClick?: () => void
  type?: 'button' | 'submit'
  children: React.ReactNode
  disabled?: boolean
  color?: string
}

export default function PrimaryButton({
  onClick,
  type = 'button',
  children,
  disabled = false,
  color
}: PrimaryButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        width: '100%',
        padding: '14px',
        background: color ?? 'var(--color-text-primary)',
        color: 'var(--color-background-primary)',
        border: 'none',
        borderRadius: '12px',
        fontSize: '16px',
        fontWeight: '500',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'background 0.2s ease'
      }}
    >
      {children}
    </button>
  )
}