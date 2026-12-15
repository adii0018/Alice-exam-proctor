/**
 * React Bits ShinyText — Specular metallic sheen sweep across quiet editorial labels.
 */
export default function ShinyText({
  text,
  disabled = false,
  speed = 4,
  className = '',
}) {
  return (
    <span
      className={`inline-block bg-clip-text text-transparent ${
        disabled ? '' : 'animate-reactbits-shine'
      } ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(120deg, rgba(161,161,170,0.85) 35%, rgba(255,255,255,0.98) 50%, rgba(161,161,170,0.85) 65%)',
        backgroundSize: '220% 100%',
        animationDuration: `${speed}s`,
      }}
    >
      {text}
    </span>
  )
}
