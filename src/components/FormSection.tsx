interface FormSectionProps {
  label: string
  htmlFor?: string  // id of the field this labels, so password managers and screen readers can tell fields apart
  children: React.ReactNode
}

export default function FormSection({ label, htmlFor, children }: FormSectionProps) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    }}>
      <label htmlFor={htmlFor} style={{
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