interface SectionHeaderProps {
  children: React.ReactNode
}

export default function SectionHeader({ children }: SectionHeaderProps) {
  return (
    <p style={{
      fontSize: '11px',
      color: 'var(--color-text-tertiary)',
      textTransform: 'uppercase',
      letterSpacing: '0.08em',
      margin: '0 0 4px'
    }}>
      {children}
    </p>
  )
}