import { motion } from 'framer-motion'
import { FiZap, FiShield, FiEye, FiCpu } from 'react-icons/fi'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'

const TeacherWelcomeCard = ({ stats = null }) => {
  const { user } = useAuth()
  const { darkMode } = useTheme()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  const safeStats = stats || {}
  const totalExams = Number(safeStats.totalExams || 0)
  const activeExams = Number(safeStats.activeExams || 0)
  const totalStudents = Number(safeStats.totalStudents || 0)

  if (darkMode) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          position: 'relative', overflow: 'hidden', borderRadius: '16px',
          backgroundColor: '#161b22', border: '1px solid #30363d',
          padding: '32px 40px', color: '#e6edf3',
        }}
      >
        <div style={{
          position: 'absolute', top: 0, right: 0, width: '300px', height: '300px',
          background: 'radial-gradient(circle, rgba(46,160,67,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="flex items-start justify-between gap-6">
            <div className="flex-1">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  padding: '6px 14px', marginBottom: '16px', borderRadius: '9999px',
                  backgroundColor: 'rgba(46,160,67,0.1)', border: '1px solid rgba(46,160,67,0.3)',
                }}
              >
                <div className="relative">
                  <FiCpu style={{ width: 14, height: 14, color: '#3fb950' }} />
                  <span className="absolute -top-1 -right-1 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
                  </span>
                </div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#3fb950' }}>Alice AI Proctoring Active</span>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
                style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '12px', lineHeight: 1.2, color: '#e6edf3' }}
              >
                {greeting}, <br />
                <span style={{ color: '#3fb950' }}>{user?.name || 'Teacher'}</span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
                style={{ fontSize: '1rem', color: '#8b949e', maxWidth: '500px', lineHeight: 1.6 }}
              >
                Your exams are protected by Alice AI. Monitor your students and keep everything on track!
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, type: 'spring' }} className="hidden lg:flex items-center justify-center p-2"
            >
              <div style={{ position: 'relative', width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <style>{`
                  .uib-track-loader {
                    --uib-size: 100px;
                    --uib-color: #3fb950;
                    --uib-speed: 1.4s;
                    --uib-bg-opacity: 0.15;
                    height: var(--uib-size);
                    width: var(--uib-size);
                    transform-origin: center;
                    overflow: visible;
                  }
                  .uib-car {
                    fill: none;
                    stroke: var(--uib-color);
                    stroke-dasharray: 15, 85;
                    stroke-dashoffset: 0;
                    stroke-linecap: round;
                    animation: uib-travel var(--uib-speed) linear infinite;
                    will-change: stroke-dasharray, stroke-dashoffset;
                    transition: stroke 0.5s ease;
                    filter: drop-shadow(0 0 6px rgba(63, 185, 80, 0.6));
                  }
                  .uib-track {
                    stroke: var(--uib-color);
                    opacity: var(--uib-bg-opacity);
                    transition: stroke 0.5s ease;
                  }
                  @keyframes uib-travel {
                    0% { stroke-dashoffset: 0; }
                    100% { stroke-dashoffset: -100; }
                  }
                `}</style>
                <svg preserveAspectRatio="xMidYMid meet" viewBox="0 0 40 40" className="uib-track-loader">
                  <path d="M29.760000000000005 18.72 c0 7.28 -3.9200000000000004 13.600000000000001 -9.840000000000002 16.96 c -2.8800000000000003 1.6800000000000002 -6.24 2.64 -9.840000000000002 2.64 c -3.6 0 -6.88 -0.96 -9.76 -2.64 c0 -7.28 3.9200000000000004 -13.52 9.840000000000002 -16.96 c2.8800000000000003 -1.6800000000000002 6.24 -2.64 9.76 -2.64 S26.880000000000003 17.040000000000003 29.760000000000005 18.72 c5.84 3.3600000000000003 9.76 9.68 9.840000000000002 16.96 c -2.8800000000000003 1.6800000000000002 -6.24 2.64 -9.76 2.64 c -3.6 0 -6.88 -0.96 -9.840000000000002 -2.64 c -5.84 -3.3600000000000003 -9.76 -9.68 -9.76 -16.96 c0 -7.28 3.9200000000000004 -13.600000000000001 9.76 -16.96 C25.84 5.120000000000001 29.760000000000005 11.440000000000001 29.760000000000005 18.72z" pathLength={100} strokeWidth={3.5} fill="none" className="uib-track" />
                  <path d="M29.760000000000005 18.72 c0 7.28 -3.9200000000000004 13.600000000000001 -9.840000000000002 16.96 c -2.8800000000000003 1.6800000000000002 -6.24 2.64 -9.840000000000002 2.64 c -3.6 0 -6.88 -0.96 -9.76 -2.64 c0 -7.28 3.9200000000000004 -13.52 9.840000000000002 -16.96 c2.8800000000000003 -1.6800000000000002 6.24 -2.64 9.76 -2.64 S26.880000000000003 17.040000000000003 29.760000000000005 18.72 c5.84 3.3600000000000003 9.76 9.68 9.840000000000002 16.96 c -2.8800000000000003 1.6800000000000002 -6.24 2.64 -9.76 2.64 c -3.6 0 -6.88 -0.96 -9.840000000000002 -2.64 c -5.84 -3.3600000000000003 -9.76 -9.68 -9.76 -16.96 c0 -7.28 3.9200000000000004 -13.600000000000001 9.76 -16.96 C25.84 5.120000000000001 29.760000000000005 11.440000000000001 29.760000000000005 18.72z" pathLength={100} strokeWidth={3.5} fill="none" className="uib-car" />
                </svg>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            style={{ marginTop: '28px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}
          >
            {[
              { label: 'Total Exams', value: String(totalExams) },
              { label: 'Active Exams', value: String(activeExams) },
              { label: 'Students', value: String(totalStudents) },
            ].map(({ label, value }) => (
              <div key={label} style={{ padding: '16px', borderRadius: '12px', backgroundColor: 'rgba(46,160,67,0.06)', border: '1px solid rgba(46,160,67,0.2)' }}>
                <p style={{ fontSize: '12px', color: '#8b949e', marginBottom: '4px' }}>{label}</p>
                <p style={{ fontSize: '1.75rem', fontWeight: 700, color: '#e6edf3' }}>{value}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>
    )
  }

  // Light mode
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 p-8 md:p-10 text-white shadow-2xl"
    >
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-300 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-300 rounded-full blur-3xl" />
      </div>
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)', backgroundSize: '50px 50px' }} />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 mb-4 rounded-full bg-white/20 backdrop-blur-md border border-white/30"
            >
              <div className="relative">
                <FiCpu className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-300"></span>
                </span>
              </div>
              <span className="text-sm font-semibold">Alice AI Proctoring Active</span>
            </motion.div>

            <motion.h2 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
              className="text-4xl md:text-5xl font-bold mb-3 leading-tight"
            >
              {greeting}, <br />
              <span className="bg-gradient-to-r from-emerald-100 to-teal-100 bg-clip-text text-transparent">
                {user?.name || 'Teacher'}
              </span>
            </motion.h2>

            <motion.p initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
              className="text-lg md:text-xl opacity-95 max-w-2xl leading-relaxed"
            >
              Your exams are protected by Alice AI. Monitor your students and keep everything on track!
            </motion.p>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring' }} className="hidden lg:flex items-center justify-center p-2"
          >
            <div style={{ position: 'relative', width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg preserveAspectRatio="xMidYMid meet" viewBox="0 0 40 40" className="uib-track-loader" style={{ filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.4))' }}>
                <path d="M29.760000000000005 18.72 c0 7.28 -3.9200000000000004 13.600000000000001 -9.840000000000002 16.96 c -2.8800000000000003 1.6800000000000002 -6.24 2.64 -9.840000000000002 2.64 c -3.6 0 -6.88 -0.96 -9.76 -2.64 c0 -7.28 3.9200000000000004 -13.52 9.840000000000002 -16.96 c2.8800000000000003 -1.6800000000000002 6.24 -2.64 9.76 -2.64 S26.880000000000003 17.040000000000003 29.760000000000005 18.72 c5.84 3.3600000000000003 9.76 9.68 9.840000000000002 16.96 c -2.8800000000000003 1.6800000000000002 -6.24 2.64 -9.76 2.64 c -3.6 0 -6.88 -0.96 -9.840000000000002 -2.64 c -5.84 -3.3600000000000003 -9.76 -9.68 -9.76 -16.96 c0 -7.28 3.9200000000000004 -13.600000000000001 9.76 -16.96 C25.84 5.120000000000001 29.760000000000005 11.440000000000001 29.760000000000005 18.72z" pathLength={100} strokeWidth={3.5} fill="none" stroke="white" opacity="0.3" />
                <path d="M29.760000000000005 18.72 c0 7.28 -3.9200000000000004 13.600000000000001 -9.840000000000002 16.96 c -2.8800000000000003 1.6800000000000002 -6.24 2.64 -9.840000000000002 2.64 c -3.6 0 -6.88 -0.96 -9.76 -2.64 c0 -7.28 3.9200000000000004 -13.52 9.840000000000002 -16.96 c2.8800000000000003 -1.6800000000000002 6.24 -2.64 9.76 -2.64 S26.880000000000003 17.040000000000003 29.760000000000005 18.72 c5.84 3.3600000000000003 9.76 9.68 9.840000000000002 16.96 c -2.8800000000000003 1.6800000000000002 -6.24 2.64 -9.76 2.64 c -3.6 0 -6.88 -0.96 -9.840000000000002 -2.64 c -5.84 -3.3600000000000003 -9.76 -9.68 -9.76 -16.96 c0 -7.28 3.9200000000000004 -13.600000000000001 9.76 -16.96 C25.84 5.120000000000001 29.760000000000005 11.440000000000001 29.760000000000005 18.72z" pathLength={100} strokeWidth={3.5} fill="none" stroke="white" strokeDasharray="15, 85" strokeLinecap="round" style={{ animation: 'uib-travel 1.4s linear infinite' }} />
              </svg>
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="mt-8 grid grid-cols-3 gap-4"
        >
          {[
            { label: 'Total Exams', value: String(totalExams) },
            { label: 'Active Exams', value: String(activeExams) },
            { label: 'Students', value: String(totalStudents) },
          ].map(({ label, value }) => (
            <div key={label} className="relative group">
              <div className="relative px-4 py-4 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 hover:bg-white/30 transition-all">
                <p className="text-sm opacity-90 mb-1">{label}</p>
                <p className="text-3xl font-bold">{value}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  )
}

export default TeacherWelcomeCard
