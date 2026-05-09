import { ChevronLeft } from 'lucide-react'

interface PageHeaderProps {
  title: string
  onBack: () => void
  rightAction?: React.ReactNode  // optional button on the right side
}

export default function PageHeader({ title, onBack, rightAction }: PageHeaderProps) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      paddingTop: '8px',
      position: 'relative'
    }}>
      <button
        onClick={onBack}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '4px',
          display: 'flex',
          alignItems: 'center',
          color: 'var(--color-text-primary)'
        }}
      >
        <ChevronLeft size={24} />
      </button>

      <h1 style={{
        fontSize: '18px',
        fontWeight: '500',
        margin: '0',
        position: 'absolute',
        left: '50%',
        transform: 'translateX(-50%)',
        color: 'var(--color-text-primary)',
        whiteSpace: 'nowrap'
      }}>
        {title}
      </h1>

      {rightAction && (
        <div style={{ position: 'absolute', right: 0 }}>
          {rightAction}
        </div>
      )}
      
    </div>
    
  )
}