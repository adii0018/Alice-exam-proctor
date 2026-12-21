import { GraduationCap, Monitor, CheckCircle2 } from 'lucide-react'
import GlareHover from '../reactbits/official/GlareHover'

export const ROLE_OPTIONS = [
  {
    val: 'student',
    label: 'Student',
    subtitle: 'Join proctored exams, check syllabus & view results',
    icon: GraduationCap,
  },
  {
    val: 'teacher',
    label: 'Teacher',
    subtitle: 'Create exams, monitor live sessions & grade students',
    icon: Monitor,
  },
]

export function getDashboardPathForRole(role) {
  const normalized = (role || '').trim().toLowerCase()
  if (normalized === 'admin') return '/admin'
  if (normalized === 'teacher') return '/teacher'
  return '/student'
}

export default function RoleSelector({
  value,
  onChange,
  error = '',
  label = 'Choose your profession',
  detailed = false,
}) {
  return (
    <div>
      {label && (
        <label className="mb-1.5 block text-xs font-medium text-zinc-300">
          {label} <span className="text-red-400">*</span>
        </label>
      )}
      <div className={detailed ? 'grid grid-cols-1 gap-2.5' : 'grid grid-cols-2 gap-2'}>
        {ROLE_OPTIONS.map((r) => {
          const Icon = r.icon
          const active = value === r.val
          return (
            <GlareHover
              key={r.val}
              width="100%"
              height="auto"
              background={active ? 'rgba(150, 200, 255, 0.12)' : 'rgba(255, 255, 255, 0.03)'}
              borderRadius="12px"
              borderColor={
                active
                  ? 'rgba(150, 200, 255, 0.65)'
                  : error
                  ? 'rgba(239, 68, 68, 0.45)'
                  : 'rgba(255, 255, 255, 0.09)'
              }
              glareColor="#ffffff"
              glareOpacity={0.14}
              variant="sheen"
              className="w-full transition-colors"
            >
              <button
                type="button"
                onClick={() => onChange(r.val)}
                aria-pressed={active}
                className={`flex w-full items-center cursor-pointer bg-transparent border-0 text-left ${
                  detailed ? 'justify-between gap-3 px-4 py-3' : 'justify-center gap-1.5 py-2.5 px-2'
                } ${active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                <div className={`flex items-center ${detailed ? 'gap-3 min-w-0' : 'gap-1.5'}`}>
                  <div
                    className={
                      detailed
                        ? `flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                            active
                              ? 'border-[#96c8ff]/50 bg-[#96c8ff]/15 text-[#96c8ff]'
                              : 'border-white/10 bg-white/[0.04] text-zinc-300'
                          }`
                        : 'flex items-center'
                    }
                  >
                    <Icon className={detailed ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
                  </div>
                  <div className="min-w-0">
                    <div className={detailed ? 'text-sm font-semibold text-white' : 'text-xs font-medium'}>
                      {r.label}
                    </div>
                    {detailed && (
                      <div className="mt-0.5 text-xs text-zinc-400 leading-snug">{r.subtitle}</div>
                    )}
                  </div>
                </div>
                {detailed && (
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 transition-opacity ${
                      active ? 'text-[#96c8ff] opacity-100' : 'text-zinc-600 opacity-30'
                    }`}
                  />
                )}
              </button>
            </GlareHover>
          )
        })}
      </div>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  )
}
