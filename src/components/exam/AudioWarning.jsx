import { motion, AnimatePresence } from 'framer-motion';
import { Mic, AlertTriangle } from 'lucide-react';

/**
 * Calm warning banner for audio / voice detection
 * Styled identical to MultiFaceWarning — amber card sliding in from top
 */
const AudioWarning = ({ isVisible, severity = 'medium', message }) => {
  // Choose icon and colours based on severity
  const isHigh = severity === 'high';

  const defaultMessage = isHigh
    ? 'Loud voice detected! Your exam is flagged for review.'
    : 'Voice detected in background. Please stay silent during the exam.';

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="audio-warning"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-20 left-1/2 transform -translate-x-1/2 z-[90]"
        >
          <div
            className={`border backdrop-blur-2xl rounded-2xl shadow-2xl px-6 py-4 max-w-md ${
              isHigh
                ? 'bg-white/95 dark:bg-[#180d12]/95 border-red-300/80 dark:border-red-500/40 dark:[&_h3]:text-red-200 dark:[&_p]:text-red-200/85 dark:[&_svg]:text-red-400 dark:[&_.rounded-full]:bg-red-500/15'
                : 'bg-white/95 dark:bg-[#141118]/95 border-amber-300/80 dark:border-amber-500/40 dark:[&_h3]:text-amber-200 dark:[&_p]:text-amber-200/85 dark:[&_svg]:text-amber-400 dark:[&_.rounded-full]:bg-amber-500/15'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    isHigh ? 'bg-red-100' : 'bg-amber-100'
                  }`}
                >
                  <Mic
                    className={`w-5 h-5 ${
                      isHigh ? 'text-red-600' : 'text-amber-600'
                    }`}
                  />
                </div>
              </div>
              <div className="flex-1">
                <h3
                  className={`text-sm font-semibold mb-1 ${
                    isHigh ? 'text-red-900' : 'text-amber-900'
                  }`}
                >
                  {isHigh ? 'Voice Detected — High Alert' : 'Voice Detected'}
                </h3>
                <p
                  className={`text-sm ${
                    isHigh ? 'text-red-700' : 'text-amber-700'
                  }`}
                >
                  {message || defaultMessage}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AudioWarning;
