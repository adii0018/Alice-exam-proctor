import { useEffect, useRef } from 'react'
import { Toaster, toast, resolveValue, useToasterStore } from 'react-hot-toast'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertCircle, Info, Loader2, X } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'
import soundManager from '../../utils/soundEffects'

const TYPE_STYLES = {
  success: {
    icon: CheckCircle2,
    badge: 'bg-[#30d158]/20 text-[#30d158]',
  },
  error: {
    icon: AlertCircle,
    badge: 'bg-[#ff453a]/20 text-[#ff6961]',
  },
  loading: {
    icon: Loader2,
    badge: 'bg-[#0a84ff]/20 text-[#64d2ff]',
  },
  blank: {
    icon: Info,
    badge: 'bg-[#0a84ff]/20 text-[#64d2ff]',
  },
}

const ToastSoundTrigger = ({ t }) => {
  const playedRef = useRef(false)
  useEffect(() => {
    if (playedRef.current || !t.visible || t.type === 'loading') return
    playedRef.current = true
    if (t.type === 'success') soundManager.playSuccess()
    else if (t.type === 'error') soundManager.playError()
    else soundManager.playNotification()
  }, [t.type, t.visible])
  return null
}

export default function IOSToaster() {
  const { darkMode } = useTheme()
  const { toasts } = useToasterStore()

  // Newest toast is always index 0 in react-hot-toast; remove older ones so nothing stacks/shifts downward
  const activeToast = toasts.find((item) => item.visible && !item.dismissed) || toasts[0] || null
  const activeToastId = activeToast?.id

  useEffect(() => {
    if (toasts.length <= 1 || !activeToastId) return
    toasts.forEach((item) => {
      if (item.id !== activeToastId) {
        toast.remove(item.id)
      }
    })
  }, [activeToastId, toasts])

  return (
    <Toaster
      position="top-center"
      gutter={0}
      containerStyle={{ top: 84, zIndex: 99999 }}
      toastOptions={{
        duration: 2600,
        error: { duration: 3200 },
      }}
    >
      {(t) => {
        if (activeToastId && t.id !== activeToastId) return null

        const cfg = TYPE_STYLES[t.type] || TYPE_STYLES.blank
        const Icon = cfg.icon
        const message = resolveValue(t.message, t)

        return (
          <>
            <ToastSoundTrigger t={t} />
            <AnimatePresence mode="wait">
              {t.visible && (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: -12, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                  className={`pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-full border py-2 pl-2.5 pr-3.5 shadow-2xl backdrop-blur-2xl ${
                    darkMode
                      ? 'border-white/[0.14] bg-[#111622]/90 text-zinc-100 shadow-[0_14px_40px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.1)]'
                      : 'border-black/[0.08] bg-white/90 text-slate-900 shadow-[0_14px_36px_rgba(15,23,42,0.14)]'
                  }`}
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${cfg.badge}`}>
                    <Icon className={`h-4 w-4 ${t.type === 'loading' ? 'animate-spin' : ''}`} />
                  </span>

                  <span className="text-xs sm:text-[13px] font-medium leading-snug">{message}</span>

                  {t.type !== 'loading' && (
                    <button
                      type="button"
                      onClick={() => toast.dismiss(t.id)}
                      aria-label="Dismiss notification"
                      className={`ml-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer ${
                        darkMode
                          ? 'text-zinc-400 hover:bg-white/10 hover:text-white'
                          : 'text-slate-400 hover:bg-black/[0.06] hover:text-slate-700'
                      }`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )
      }}
    </Toaster>
  )
}
