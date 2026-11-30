interface ScreenProps {
  children: React.ReactNode
  gap?: number  // optional gap between children, defaults to 24
  fitScreen?: boolean  // lock to the screen height so the page never scrolls; a child with minHeight 0 scrolls instead
}

export default function Screen({ children, gap = 24, fitScreen = false }: ScreenProps) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      ...(fitScreen ? { height: '100dvh', overflow: 'hidden' } : { minHeight: '100dvh' }),
      padding: '24px',
      boxSizing: 'border-box',
      gap: `${gap}px`
    }}>
      {children}
    </div>
  )
}