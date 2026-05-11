interface ConfirmModalProps {
  message: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmModal({
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel
}: ConfirmModalProps) {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.5)',
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px'
    }}>
      <div style={{
        background: 'var(--color-background-primary)',
        borderRadius: '16px',
        padding: '24px',
        width: '100%',
        maxWidth: '320px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        <p style={{
          fontSize: '16px',
          color: 'var(--color-text-primary)',
          margin: 0,
          textAlign: 'center',
          lineHeight: '1.5'
        }}>
          {message}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            onClick={onConfirm}
            style={{
              width: '100%',
              padding: '14px',
              background: '#f44336',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            {confirmLabel}
          </button>
          <button
            onClick={onCancel}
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
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  )
}