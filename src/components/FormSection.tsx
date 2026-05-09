interface FormSectionProps {
  label: string
  children: React.ReactNode
}

export default function FormSection({ label, children }: FormSectionProps) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    }}>
      <label style={{
        fontSize: '13px',
        color: 'var(--color-text-secondary)',
        marginBottom: '6px',
        display: 'block'
      }}>
        {label}
      </label>
      {children}
    </div>
  )
}