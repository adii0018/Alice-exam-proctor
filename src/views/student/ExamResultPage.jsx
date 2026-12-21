import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import QuizResult from '../../components/student/QuizResult';
import FullPageLoader from '../../components/loaders/FullPageLoader';

const ExamResultPage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => { fetchResult(); }, [examId]);

  // Block browser back navigation to the exam page after submission
  useEffect(() => {
    // Push a duplicate entry so back button stays on result page
    window.history.pushState(null, '', window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, '', window.location.href);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const fetchResult = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const studentId = user._id || user.id;

      // ── Step 1: Check localStorage first (freshly submitted result) ─────
      const stored = localStorage.getItem(`exam_result_${examId}`);
      const hasLocalResult = !!stored;

      if (hasLocalResult) {
        const storedResult = JSON.parse(stored);
        setResult(storedResult);
        setQuiz({ _id: examId, title: storedResult.quizTitle || 'Exam Result', questions: [] });
        setLoading(false); // ✅ Show immediately — don't wait for API
      }

      // ── Step 2: Fetch quiz details from API (for enrichment / fresh load) ─
      let quizData = null;
      try {
        const quizRes = await fetch(
          `${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/quizzes/${examId}/`,
          { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } }
        );
        // Accept 200 and also silently ignore 403 (inactive quiz — student already submitted)
        if (quizRes.ok) {
          quizData = await quizRes.json();
          // Update quiz title if available
          setQuiz(prev => ({ ...prev, ...quizData, title: quizData.title || prev?.title }));
        } else if (quizRes.status !== 403) {
          // Only throw for non-403 errors (403 means quiz is inactive — result still valid)
          throw new Error(`Quiz fetch failed: ${quizRes.status}`);
        }
      } catch (fetchErr) {
        // Quiz API failed — localStorage result still shown if available
        if (!hasLocalResult) throw fetchErr;
      }

      // If quiz API failed AND no localStorage result, show error
      if (!quizData && !hasLocalResult) {
        throw new Error('Failed to fetch quiz details');
      }

      // ── Step 3: Find this student's submission in API response ───────────
      const submission =
        quizData?.my_submission ||
        (quizData
          ? (quizData.submissions || []).find(
              (s) =>
                s.student_id === studentId ||
                s.studentId === studentId ||
                s.student?._id === studentId
            )
          : null);

      // Fetch backend violations (used whether submission comes from API or localStorage)
      let backendViolations = [];
      try {
        const violationsRes = await fetch(
          `${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/violations/?quiz_id=${examId}&student_id=${studentId}`,
          { headers: { 'Authorization': `Bearer ${token}` } }
        );
        if (violationsRes.ok) {
          const violationsData = await violationsRes.json();
          backendViolations = (violationsData.violations || []).map((v) => ({
            type: v.violation_type,
            timestamp: new Date(v.timestamp).toLocaleTimeString(),
            severity: v.severity,
          }));
        }
      } catch { /* violations fetch failed */ }

      if (submission) {
        const totalQuestions = quizData.questions?.length || submission.totalQuestions || submission.total_questions || 0;
        const submittedAnswers = submission.answers || {};
        let correctCount = 0;
        let attemptedCount = 0;

        if (Array.isArray(quizData.questions) && quizData.questions.length > 0) {
          for (const q of quizData.questions) {
            const qId = String(q._id || q.id || '');
            const submitted = submittedAnswers[qId];
            if (submitted !== undefined && submitted !== null && String(submitted).trim() !== '') {
              attemptedCount += 1;
              const correct = q.correctAnswer;
              const submittedNum = Number(submitted);
              const correctNum = Number(correct);
              const isIndexMatch = Number.isFinite(submittedNum) && Number.isFinite(correctNum) && submittedNum === correctNum;
              const isTextMatch = typeof submitted === 'string' && submitted === correct;
              if (qId && (isIndexMatch || isTextMatch)) correctCount += 1;
            }
          }
        }

        const submissionScore = Number.isFinite(Number(submission.score)) ? Number(submission.score) : null;
        const score = Number.isFinite(Number(submission.correctAnswers))
          ? Number(submission.correctAnswers)
          : Number.isFinite(Number(submission.correct_answers))
          ? Number(submission.correct_answers)
          : correctCount;
        const wrongAnswers = Number.isFinite(Number(submission.wrongAnswers))
          ? Number(submission.wrongAnswers)
          : Number.isFinite(Number(submission.wrong_answers))
          ? Number(submission.wrong_answers)
          : Math.max(0, attemptedCount - score);
        const percentage = Number.isFinite(Number(submission.percentage))
          ? Number(submission.percentage)
          : (submissionScore !== null
            ? Math.round(submissionScore)
            : (totalQuestions ? Math.round((score / totalQuestions) * 100) : 0));
        const timeSpentSeconds = Number(submission.timeSpent ?? submission.time_spent ?? 0);
        const timeTaken = timeSpentSeconds > 0
          ? `${Math.floor(timeSpentSeconds / 60)}:${String(timeSpentSeconds % 60).padStart(2, '0')}`
          : '0:00';
        const report = submission.proctoringReport || submission.proctoring_report || {};

        setResult({
          score,
          totalQuestions,
          correctAnswers: score,
          wrongAnswers,
          timeTaken,
          percentage,
          violations: backendViolations,
          proctoringScore: report.score ?? 0,
          proctoringDecision: report.decision ?? 'CLEAN',
          quizTitle: quizData.title,
          submittedAt: submission.submittedAt || submission.submitted_at || submission.created_at || null,
        });
        setLoading(false);
        return;
      }

      // ── CRITICAL FIX: If localStorage has real scores, DO NOT overwrite! ─
      // Only merge violations (prefer localStorage violations as they're richer)
      if (hasLocalResult) {
        const storedResult = JSON.parse(stored);
        const mergedViolations = storedResult.violations?.length
          ? storedResult.violations
          : backendViolations;
        setResult({
          ...storedResult,
          violations: mergedViolations,
          quizTitle: quizData?.title || storedResult.quizTitle,
        });
        setLoading(false);
        return;
      }

      // ── Step 5: Absolute last resort — show violations-only result ───────
      setResult({
        score: null, totalQuestions: quizData?.questions?.length || 0,
        correctAnswers: null, wrongAnswers: null,
        timeTaken: 'N/A', percentage: null,
        violations: backendViolations,
        quizTitle: quizData?.title,
      });
      setLoading(false);

    } catch (err) {
      // If localStorage result is already shown, silently ignore API errors
      const stored = localStorage.getItem(`exam_result_${examId}`);
      if (stored) {
        setLoading(false);
        return;
      }
      setError(err.message);
      setLoading(false);
    }
  };

  const handleBackToDashboard = () => {
    localStorage.removeItem(`exam_result_${examId}`);
    navigate('/student');
  };

  if (loading) return <FullPageLoader message="Loading your results..." />;

  if (error) {
    return (
      <div className="min-h-screen bg-[#e9edf2] text-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-xl border border-[#d6cfc0] bg-[#fcfaf2] p-8 text-center shadow-lg">
          <h2 className="text-xl font-bold mb-2 text-slate-900">Failed to Load Results</h2>
          <p className="text-sm mb-6 text-slate-600">{error}</p>
          <button
            onClick={handleBackToDashboard}
            className="w-full py-2.5 px-4 bg-[#1e293b] text-white rounded-full text-sm font-semibold hover:bg-[#0f172a] transition-colors cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!result || !quiz) {
    return (
      <div className="min-h-screen bg-[#e9edf2] text-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-xl border border-[#d6cfc0] bg-[#fcfaf2] p-8 text-center shadow-lg">
          <h2 className="text-xl font-bold mb-2 text-slate-900">No Results Found</h2>
          <p className="text-sm mb-6 text-slate-600">We couldn&apos;t find results for this exam.</p>
          <button
            onClick={handleBackToDashboard}
            className="w-full py-2.5 px-4 bg-[#1e293b] text-white rounded-full text-sm font-semibold hover:bg-[#0f172a] transition-colors cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return <QuizResult result={result} quiz={quiz} onBackToDashboard={handleBackToDashboard} />;
};

export default ExamResultPage;
