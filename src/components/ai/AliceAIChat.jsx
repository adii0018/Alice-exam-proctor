import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Bot, RotateCcw, Send, Sparkles, User, X } from 'lucide-react'
import api from '../../utils/api'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'

const TEACHER_PROMPTS = [
  'Draft 5 MCQ questions on Python basics',
  'How does AI proctoring detect tab switches?',
  'Best exam duration & integrity settings',
]

const STUDENT_PROMPTS = [
  'How do I join an exam using an access code?',
  'What triggers a proctoring violation?',
  'Tips to prepare my camera & mic before exam',
]

export default function AliceAIChat({ onClose }) {
  const { user } = useAuth()
  const { darkMode } = useTheme()

  const loggedInName = user?.name?.trim() || ''
  const [guestName, setGuestName] = useState(() => localStorage.getItem('aliceUserName') || '')
  const activeName = loggedInName || guestName
  const [nameInput, setNameInput] = useState('')

  const initialGreeting = (name) => ({
    role: 'assistant',
    content: name
      ? `Hi ${name.split(' ')[0]}! I'm Alice, your AI proctoring assistant. Ask me anything about exams, questions, or proctoring rules.`
      : "Hi! I'm Alice, your AI proctoring assistant. How can I help you today?",
  })

  const [messages, setMessages] = useState(() => [initialGreeting(activeName)])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleNameSubmit = (e) => {
    e.preventDefault()
    const trimmed = nameInput.trim()
    if (!trimmed) return
    localStorage.setItem('aliceUserName', trimmed)
    setGuestName(trimmed)
    setMessages([initialGreeting(trimmed)])
  }

  const sendMessage = async (textToSend) => {
    const clean = (textToSend ?? input).trim()
    if (!clean || loading) return

    const nextHistory = [...messages, { role: 'user', content: clean }]
    setMessages(nextHistory)
    if (!textToSend) setInput('')
    setLoading(true)

    try {
      const response = await api.post('/ai/chat/', {
        message: clean,
        history: messages,
      })
      const reply = response.data?.response || 'I received an empty response. Please try again.'
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
    } catch (err) {
      const backendMsg = err?.response?.data?.response || err?.response?.data?.error
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: backendMsg || 'Unable to reach Alice AI right now. Please try again in a moment.',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setMessages([initialGreeting(activeName)])
  }

  const quickPrompts = user?.role === 'teacher' ? TEACHER_PROMPTS : STUDENT_PROMPTS

  const shellClass = `fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[390px] overflow-hidden rounded-[24px] border backdrop-blur-2xl ${
    darkMode
      ? 'border-white/[0.14] bg-[#101014]/94 text-zinc-100 shadow-[0_24px_64px_rgba(0,0,0,0.82),inset_0_1px_0_0_rgba(255,255,255,0.14)]'
      : 'border-black/[0.08] bg-white/94 text-slate-900 shadow-[0_22px_56px_rgba(15,23,42,0.18),inset_0_1px_0_0_rgba(255,255,255,0.95)]'
  }`

  if (!activeName) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className={shellClass}
      >
        <div
          className={`flex items-center justify-between px-4 py-3.5 border-b ${
            darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50/80'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/18 text-emerald-400">
              <Bot className="w-4 h-4" />
            </span>
            <div>
              <p className="text-sm font-semibold leading-tight">Alice AI</p>
              <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                Proctoring Assistant
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Alice AI"
            className={`p-1.5 rounded-full transition-colors ${
              darkMode ? 'text-zinc-400 hover:bg-white/[0.08] hover:text-white' : 'text-slate-500 hover:bg-slate-200/70'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleNameSubmit} className="p-5 space-y-4">
          <p className={`text-xs leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
            Enter your name so Alice AI can personalize your session.
          </p>
          <div className="relative">
            <User className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Your name..."
              autoFocus
              className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-sm outline-none ${
                darkMode
                  ? 'border-white/[0.12] bg-white/[0.05] text-white placeholder:text-zinc-500 focus:border-emerald-400/50'
                  : 'border-black/[0.08] bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500'
              }`}
            />
          </div>
          <button
            type="submit"
            disabled={!nameInput.trim()}
            className="w-full rounded-full bg-gradient-to-b from-[#34d399] to-[#059669] py-2.5 text-xs font-semibold text-slate-950 shadow-[0_6px_18px_rgba(16,185,129,0.3)] hover:brightness-105 disabled:opacity-50"
          >
            Start Chat
          </button>
        </form>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`${shellClass} flex flex-col h-[500px] max-h-[calc(100vh-7rem)]`}
    >
      {/* Header */}
      <div
        className={`flex items-center justify-between px-4 py-3.5 border-b ${
          darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50/80'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400/25 to-teal-500/20 text-emerald-400 border border-emerald-400/25">
            <Bot className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold leading-tight">Alice AI</p>
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <p className={`truncate text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              Assisting {activeName.split(' ')[0]}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleClear}
            title="Reset conversation"
            className={`p-1.5 rounded-full transition-colors ${
              darkMode ? 'text-zinc-400 hover:bg-white/[0.08] hover:text-white' : 'text-slate-500 hover:bg-slate-200/70'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Alice AI"
            className={`p-1.5 rounded-full transition-colors ${
              darkMode ? 'text-zinc-400 hover:bg-white/[0.08] hover:text-white' : 'text-slate-500 hover:bg-slate-200/70'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3">
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user'
          return (
            <div key={idx} className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
              {!isUser && (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? 'rounded-br-sm bg-gradient-to-b from-[#0a84ff] to-[#0066cc] text-white shadow-sm'
                    : darkMode
                    ? 'rounded-bl-sm border border-white/[0.08] bg-white/[0.06] text-zinc-100'
                    : 'rounded-bl-sm border border-black/[0.06] bg-slate-100 text-slate-800'
                }`}
              >
                {msg.content}
              </div>
            </div>
          )
        })}

        {messages.length === 1 && !loading && (
          <div className="pt-1 space-y-1.5">
            <p className={`text-[11px] font-medium px-1 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
              Suggested prompts
            </p>
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className={`rounded-full border px-3 py-1.5 text-[11.5px] font-medium text-left transition-colors ${
                    darkMode
                      ? 'border-white/[0.1] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.1] hover:text-white'
                      : 'border-black/[0.07] bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="flex items-end gap-2 justify-start">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <div
              className={`rounded-2xl rounded-bl-sm border px-4 py-3 flex items-center gap-1.5 ${
                darkMode ? 'border-white/[0.08] bg-white/[0.06]' : 'border-black/[0.06] bg-slate-100'
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce" />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.15s]" />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.3s]" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          sendMessage()
        }}
        className={`flex items-center gap-2 px-3 py-3 border-t ${
          darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50/80'
        }`}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Alice anything..."
          disabled={loading}
          className={`flex-1 rounded-full border px-4 py-2 text-[13px] outline-none ${
            darkMode
              ? 'border-white/[0.1] bg-white/[0.06] text-white placeholder:text-zinc-500 focus:border-emerald-400/50'
              : 'border-black/[0.08] bg-white text-slate-900 placeholder:text-slate-400 focus:border-emerald-500'
          }`}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#34d399] to-[#059669] text-slate-950 shadow-sm hover:brightness-105 disabled:opacity-40 transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </motion.div>
  )
}
