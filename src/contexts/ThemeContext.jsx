import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import { flushSync } from 'react-dom'

const ThemeContext = createContext()

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}

const getOriginCoords = (eventOrOrigin) => {
  const native = eventOrOrigin?.nativeEvent || eventOrOrigin
  if (
    native &&
    typeof native.clientX === 'number' &&
    typeof native.clientY === 'number' &&
    (native.clientX !== 0 || native.clientY !== 0)
  ) {
    return { x: native.clientX, y: native.clientY }
  }

  const target = eventOrOrigin?.currentTarget
  if (target && typeof target.getBoundingClientRect === 'function') {
    const rect = target.getBoundingClientRect()
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    }
  }

  return {
    x: typeof window !== 'undefined' ? window.innerWidth - 96 : 0,
    y: 44,
  }
}

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    if (saved !== null) {
      return JSON.parse(saved)
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  const darkModeRef = useRef(darkMode)
  darkModeRef.current = darkMode
  const fallbackTimerRef = useRef(null)

  const syncDomTheme = useCallback((nextDark) => {
    localStorage.setItem('darkMode', JSON.stringify(nextDark))
    document.documentElement.classList.toggle('dark', nextDark)
  }, [])

  useEffect(() => {
    syncDomTheme(darkMode)
  }, [darkMode, syncDomTheme])

  const toggleDarkMode = useCallback(
    (eventOrOrigin) => {
      const nextDark = !darkModeRef.current
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (reduced) {
        syncDomTheme(nextDark)
        setDarkMode(nextDark)
        return
      }

      if (typeof document.startViewTransition === 'function') {
        const { x, y } = getOriginCoords(eventOrOrigin)
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        )

        const root = document.documentElement
        root.classList.add('theme-view-transition')

        const transition = document.startViewTransition(() => {
          syncDomTheme(nextDark)
          flushSync(() => {
            setDarkMode(nextDark)
          })
        })

        transition.ready
          .then(() => {
            root.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 680,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'both',
                pseudoElement: '::view-transition-new(root)',
              }
            )
          })
          .catch(() => {})

        transition.finished
          .catch(() => {})
          .finally(() => {
            root.classList.remove('theme-view-transition')
          })
        return
      }

      // Smooth CSS transition fallback when View Transitions API is unavailable
      const root = document.documentElement
      root.classList.add('theme-transitioning')
      clearTimeout(fallbackTimerRef.current)
      syncDomTheme(nextDark)
      setDarkMode(nextDark)
      fallbackTimerRef.current = setTimeout(() => {
        root.classList.remove('theme-transitioning')
      }, 480)
    },
    [syncDomTheme]
  )

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  )
}
