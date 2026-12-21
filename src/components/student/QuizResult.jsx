import { useState } from 'react'
import { Download, Home } from 'lucide-react'
import { StudentBrandLogo } from './DashboardSidebar'

const PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)'/%3E%3C/svg%3E\")"

const QuizResult = ({ result, quiz, onBackToDashboard }) => {
  const {
    score,
    totalQuestions,
    correctAnswers,
    wrongAnswers,
    timeTaken,
    percentage,
    violations = [],
    proctoringDecision = 'CLEAN',
    submittedAt,
  } = result

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}')
    } catch {
      return {}
    }
  })()
  const studentName = user.name || user.username || user.full_name || 'Student'
  const studentEmail = user.email || user.gmail || '—'

  const [showViolations, setShowViolations] = useState(false)

  const hasAcademicScore =
    Number.isFinite(score) && score !== null && Number.isFinite(percentage) && percentage !== null
  const passed = hasAcademicScore ? percentage >= 60 : false
  const totalQ = Number(totalQuestions) || 0
  const correctNum = Number.isFinite(correctAnswers) ? correctAnswers : null
  const wrongNum = Number.isFinite(wrongAnswers) ? wrongAnswers : null
  const attemptedNum =
    correctNum !== null && wrongNum !== null ? correctNum + wrongNum : null
  const skippedNum =
    attemptedNum !== null ? Math.max(0, totalQ - attemptedNum) : null

  const totalViolations = violations.length
  const highSeverity = violations.filter((v) => String(v.severity).toLowerCase() === 'high').length
  const mediumSeverity = violations.filter((v) => String(v.severity).toLowerCase() === 'medium').length
  const lowSeverity = violations.filter((v) => String(v.severity).toLowerCase() === 'low').length

  const refRaw = String(quiz?._id || quiz?.id || 'ALICE01').replace(/[^a-zA-Z0-9]/g, '')
  const verificationId = `AEP-${(refRaw.slice(-6) || '000001').toUpperCase()}`

  const submittedAtFormatted = submittedAt
    ? new Date(submittedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

  return (
    <div
      className="min-h-screen bg-[#e9edf2] py-6 sm:py-10 px-3 sm:px-6 print:bg-white print:p-0"
    >
      {/* Top Action Strip (hidden on print) */}
      <div className="mx-auto mb-4 flex max-w-[820px] flex-wrap items-center justify-between gap-2 print:hidden">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm hover:bg-slate-50 transition-colors"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Back to Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-full bg-[#1e293b] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0f172a] transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Print / Save PDF</span>
        </button>
      </div>

      {/* Physical Ivory Paper Sheet */}
      <article
        className="relative mx-auto max-w-[820px] overflow-hidden rounded-[4px] border border-[#d6cfc0] bg-[#fcfaf2] text-[#1e293b] shadow-[0_24px_65px_-16px_rgba(0,0,0,0.42),0_2px_6px_rgba(0,0,0,0.08)] print:max-w-none print:border-0 print:shadow-none"
      >
        {/* Subtle Paper Grain Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045] mix-blend-multiply print:hidden"
          style={{ backgroundImage: PAPER_GRAIN, backgroundSize: '180px 180px' }}
        />

        {/* Subtle Ruled Paper Lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.22]"
          style={{
            backgroundImage: 'linear-gradient(to bottom, transparent 31px, rgba(148, 163, 184, 0.14) 32px)',
            backgroundSize: '100% 32px',
          }}
        />

        {/* Inner Double Archival Frame */}
        <div className="relative z-10 m-3 sm:m-5 border border-[#cfc7b4] p-5 sm:p-9">
          {/* 1. Official Letterhead */}
          <header className="relative flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#1e293b] pb-5">
            <div className="flex items-center gap-3">
              <StudentBrandLogo size={40} dark={false} />
              <div>
                <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#0f172a]">
                  Alice Exam Proctor
                </h1>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#475569]">
                  Statement of Marks &amp; Integrity
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right font-mono text-xs text-[#475569] space-y-0.5">
              <p>
                Record No: <strong className="text-[#0f172a]">{verificationId}</strong>
              </p>
              <p>Date: {submittedAtFormatted}</p>
            </div>
          </header>

          {/* 2. Candidate & Exam Particulars */}
          <section className="relative mt-6 grid grid-cols-1 sm:grid-cols-2 border border-[#d6cfc0] bg-[#faf7ec]/85 text-sm">
            <div className="border-b sm:border-r border-[#d6cfc0] p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#64748b]">
                Candidate Name
              </span>
              <span className="mt-0.5 block font-semibold text-[#0f172a]">{studentName}</span>
            </div>
            <div className="border-b border-[#d6cfc0] p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#64748b]">
                Candidate Email
              </span>
              <span className="mt-0.5 block font-medium text-[#334155] break-all">{studentEmail}</span>
            </div>
            <div className="border-b sm:border-b-0 sm:border-r border-[#d6cfc0] p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#64748b]">
                Examination Title
              </span>
              <span className="mt-0.5 block font-semibold text-[#0f172a]">
                {quiz?.title || result.quizTitle || 'Proctored Assessment'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 p-3.5">
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-wider text-[#64748b]">
                  Final Result
                </span>
                <span className="mt-0.5 block font-serif text-xl font-bold text-[#0f172a] tabular-nums">
                  {hasAcademicScore ? `${score} / ${totalQuestions} (${percentage}%)` : 'Pending'}
                </span>
              </div>
              <span
                className={`border-2 px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-widest ${
                  hasAcademicScore
                    ? passed
                      ? 'border-emerald-700 text-emerald-800 bg-emerald-50/70'
                      : 'border-rose-700 text-rose-800 bg-rose-50/70'
                    : 'border-slate-500 text-slate-700'
                }`}
              >
                {hasAcademicScore ? (passed ? 'PASSED' : 'FAILED') : 'PENDING'}
              </span>
            </div>
          </section>

          {/* 3. Score Ledger Table */}
          <section className="relative mt-6">
            <h2 className="mb-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#334155]">
              Assessment Summary
            </h2>
            <div className="overflow-x-auto border border-[#cfc7b4] bg-[#fcfaf2]">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#cfc7b4] bg-[#f3efe2] font-mono text-[11px] uppercase tracking-wider text-[#475569]">
                    <th className="py-2.5 px-4">Particulars</th>
                    <th className="py-2.5 px-4 text-right">Count / Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e3dccb] font-medium">
                  <tr>
                    <td className="py-2.5 px-4 text-[#334155]">Total Questions</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#0f172a]">{totalQ}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-[#334155]">Questions Attempted</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#0f172a]">
                      {attemptedNum !== null ? attemptedNum : '—'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-[#334155]">Correct Answers</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-emerald-800">
                      {correctNum !== null ? correctNum : '—'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-[#334155]">Wrong Answers</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-rose-700">
                      {wrongNum !== null ? wrongNum : '—'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-[#334155]">Skipped Questions</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#475569]">
                      {skippedNum !== null ? skippedNum : '—'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-[#334155]">Time Taken</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#0f172a]">
                      {timeTaken || '—'}
                    </td>
                  </tr>
                  <tr className="bg-[#f3efe2]/75 font-bold">
                    <td className="py-3 px-4 text-[#0f172a]">Score &amp; Percentage</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#0f172a]">
                      {hasAcademicScore ? `${score} / ${totalQuestions} (${percentage}%)` : 'Pending'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. Proctoring Record (Concise) */}
          <section className="relative mt-6 border border-[#cfc7b4] bg-[#faf7ec]/85 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#334155]">
                  Proctoring Record
                </h2>
                <p className="mt-1 text-xs text-[#475569]">
                  Status:{' '}
                  <strong className="text-[#0f172a]">
                    {String(proctoringDecision || 'CLEAN').toUpperCase()}
                  </strong>
                  {' · '}Violations: <strong className="font-mono">{totalViolations}</strong>
                  {totalViolations > 0 && (
                    <span className="font-mono text-[#64748b]">
                      {' '}
                      (High: {highSeverity}, Med: {mediumSeverity}, Low: {lowSeverity})
                    </span>
                  )}
                </p>
              </div>

              {totalViolations > 0 && (
                <button
                  type="button"
                  onClick={() => setShowViolations((v) => !v)}
                  className="font-mono text-xs font-semibold text-[#1d4ed8] underline print:hidden"
                >
                  {showViolations ? 'Hide Log' : 'View Log'}
                </button>
              )}
            </div>

            {showViolations && totalViolations > 0 && (
              <div className="mt-3 border-t border-[#d6cfc0] pt-3 space-y-1.5 text-xs">
                {violations.map((v, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 font-mono text-[#334155]">
                    <span>
                      {v.timestamp} — {String(v.type || '').replace(/_/g, ' ')}
                    </span>
                    <span className="uppercase font-semibold">{v.severity || 'low'}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 5. Official Inked Seal Footer */}
          <footer className="relative mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-[#cfc7b4] pt-4 text-[11px] text-[#64748b]">
            <div>
              <p className="font-mono">Alice Exam Proctor · Automated Assessment Transcript</p>
              <p className="font-mono">Ref: {verificationId}</p>
            </div>

            <div className="border-2 border-[#1e293b]/70 px-3 py-1.5 text-center font-mono">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0f172a]">
                Digitally Verified
              </p>
              <p className="text-[9px] text-[#475569]">Alice Proctor Engine</p>
            </div>
          </footer>
        </div>
      </article>
    </div>
  )
}

export default QuizResult
