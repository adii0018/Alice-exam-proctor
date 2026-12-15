/**
 * React Bits GradientText — Zero-CPU compositor-animated gradient text.
 */
export default function GradientText({
  children,
  colors = ['#F4F4F5', '#C084FC', '#A855F7', '#F4F4F5'],
  animationSpeed = 7,
  className = '',
  style,
}) {
  const gradient = `linear-gradient(110deg, ${colors.join(', ')})`
  return (
    <span
      className={`inline-block bg-clip-text text-transparent animate-gradient ${className}`}
      style={{
        backgroundImage: gradient,
        backgroundSize: '220% auto',
        animationDuration: `${animationSpeed}s`,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        ...style,
      }}
    >
      {children}
    </span>
  )
}
