interface ScreenProps {
  children: React.ReactNode
  gap?: number  // optional gap between children, defaults to 24
}

export default function Screen({ children, gap = 24 }: ScreenProps) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100dvh',
      padding: '24px',
      boxSizing: 'border-box',
      gap: `${gap}px`
    }}>
      {children}
    </div>
  )
}