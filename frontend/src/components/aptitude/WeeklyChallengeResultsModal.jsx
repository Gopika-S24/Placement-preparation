import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ExternalLink,
  MinusCircle,
  X,
  XCircle,
} from 'lucide-react'
import {
  formatChallengeWeekRange,
  formatDurationLabel,
} from '../../services/weeklyChallengeService'

export function WeeklyChallengeResultsModal({ results, onClose }) {
  const [reviewFilter, setReviewFilter] = useState('ALL')

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  if (!results) return null

  const {
    challenge,
    attempt,
    performance_summary: summary,
    category_breakdown: categoryBreakdown = [],
    difficulty_breakdown: difficultyBreakdown = [],
    answer_review: answerReview = [],
  } = results

  const filteredQuestions = answerReview.filter((q) => {
    if (reviewFilter === 'CORRECT') return q.is_correct
    if (reviewFilter === 'INCORRECT') return Boolean(q.selected_option) && !q.is_correct
    if (reviewFilter === 'UNATTEMPTED') return !q.selected_option
    return true
  })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="weekly-results-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/[0.12] bg-[#0B101C] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
                {challenge?.week_key} ·{' '}
                {formatChallengeWeekRange(
                  challenge?.week_start_date,
                  challenge?.week_end_date,
                )}
              </p>
              <h2
                id="weekly-results-title"
                className="text-lg font-semibold text-white sm:text-xl"
              >
                Weekly Challenge Results &amp; Answer Review
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close results modal"
            className="rounded-lg border border-white/[0.08] bg-white/[0.03] p-1.5 text-slate-400 hover:border-white/20 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Total Score
            </p>
            <p className="mt-1.5 text-xl font-semibold text-[#14B8A6] tabular-nums">
              {attempt.score} / {attempt.max_score}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Accuracy
            </p>
            <p className="mt-1.5 text-xl font-semibold text-[#60A5FA] tabular-nums">
              {attempt.accuracy_percentage}%
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Correct
            </p>
            <p className="mt-1.5 text-xl font-semibold text-[#14B8A6] tabular-nums">
              {attempt.correct_answers}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Incorrect
            </p>
            <p className="mt-1.5 text-xl font-semibold text-rose-400 tabular-nums">
              {attempt.incorrect_answers}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Unattempted
            </p>
            <p className="mt-1.5 text-xl font-semibold text-slate-300 tabular-nums">
              {attempt.unattempted_questions}
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Time Taken
            </p>
            <p className="mt-1.5 text-xl font-semibold text-white tabular-nums">
              {formatDurationLabel(attempt.time_taken_seconds)}
            </p>
          </div>
        </div>

        {/* Strong & Weak Categories Summary */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[#14B8A6]/30 bg-[#14B8A6]/[0.06] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#14B8A6]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Strong Categories (≥ 70% Accuracy)</span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {summary?.strong_categories?.length > 0 ? (
                summary.strong_categories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-md border border-[#14B8A6]/35 bg-[#080C15] px-2.5 py-1 font-mono text-[11px] text-[#14B8A6]"
                  >
                    {cat}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400">
                  Keep practicing to raise categories above 70% accuracy.
                </span>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-amber-400/30 bg-amber-400/[0.06] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <AlertTriangle className="h-4 w-4" />
              <span>Areas Needing Focus (&lt; 70% Accuracy)</span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {summary?.weak_categories?.length > 0 ? (
                summary.weak_categories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-md border border-amber-400/35 bg-[#080C15] px-2.5 py-1 font-mono text-[11px] text-amber-200"
                  >
                    {cat}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-300">
                  All evaluated categories scored at or above 70%.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Category-wise & Difficulty-wise Performance */}
        <div className="mt-5 grid gap-5 lg:grid-cols-12">
          <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4 lg:col-span-7">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#60A5FA]">
              Category-wise Performance
            </h3>
            <div className="mt-3 space-y-3">
              {categoryBreakdown.map((cat) => (
                <div key={cat.category} className="text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-white">{cat.category}</span>
                    <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                      {cat.correct}/{cat.total} correct · {cat.score}/
                      {cat.max_score} pts ({cat.accuracy_percentage}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#14B8A6]"
                      style={{ width: `${cat.accuracy_percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4 lg:col-span-5">
            <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#14B8A6]">
              Difficulty-wise Performance
            </h3>
            <div className="mt-3 space-y-3">
              {difficultyBreakdown.map((d) => (
                <div
                  key={d.difficulty}
                  className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-[#0B101C] px-3 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-white">
                      {d.difficulty}
                    </span>
                    <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                      {d.correct} correct · {d.incorrect} incorrect ·{' '}
                      {d.unattempted} skipped
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#14B8A6] tabular-nums">
                    {d.accuracy_percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Question-by-Question Review Answers */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
            <h3 className="text-sm font-semibold text-white">
              Review Answers &amp; Explanations ({filteredQuestions.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: 'ALL', label: `All (${answerReview.length})` },
                { key: 'INCORRECT', label: `Incorrect (${attempt.incorrect_answers})` },
                { key: 'CORRECT', label: `Correct (${attempt.correct_answers})` },
                { key: 'UNATTEMPTED', label: `Skipped (${attempt.unattempted_questions})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setReviewFilter(tab.key)}
                  className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                    reviewFilter === tab.key
                      ? 'border-[#3B82F6] bg-[#2563EB]/20 text-white'
                      : 'border-white/[0.1] bg-[#080C15] text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {filteredQuestions.map((q) => {
              const isSkipped = !q.selected_option
              return (
                <div
                  key={q.question_id}
                  className="rounded-xl border border-white/[0.08] bg-[#080C15] p-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-white">
                        Q{q.question_order}.
                      </span>
                      <span className="rounded border border-white/[0.1] bg-[#0B101C] px-2 py-0.5 font-mono text-[10px] text-[#60A5FA]">
                        {q.category}
                      </span>
                      <span className="rounded border border-white/[0.1] bg-[#0B101C] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                        {q.difficulty}
                      </span>
                    </div>

                    {q.is_correct ? (
                      <span className="inline-flex items-center gap-1 rounded border border-[#14B8A6]/35 bg-[#14B8A6]/15 px-2 py-0.5 font-mono text-[10px] text-[#14B8A6]">
                        <CheckCircle2 className="h-3 w-3" />+{q.marks_awarded} pts
                      </span>
                    ) : isSkipped ? (
                      <span className="inline-flex items-center gap-1 rounded border border-white/[0.12] bg-[#0B101C] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                        <MinusCircle className="h-3 w-3" />
                        Unattempted (0 pts)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded border border-rose-500/35 bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] text-rose-300">
                        <XCircle className="h-3 w-3" />
                        Incorrect (0 pts)
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-100">
                    {q.question_text}
                  </p>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {['A', 'B', 'C', 'D'].map((optKey) => {
                      const isCorrectOpt = q.correct_option === optKey
                      const isStudentChoice = q.selected_option === optKey
                      let optClass =
                        'border-white/[0.08] bg-[#0B101C] text-slate-300'
                      if (isCorrectOpt) {
                        optClass =
                          'border-[#14B8A6]/50 bg-[#14B8A6]/15 text-[#14B8A6]'
                      } else if (isStudentChoice && !q.is_correct) {
                        optClass =
                          'border-rose-500/50 bg-rose-500/15 text-rose-200'
                      }
                      return (
                        <div
                          key={optKey}
                          className={`rounded-lg border px-3 py-2 text-xs ${optClass}`}
                        >
                          <span className="mr-1.5 font-mono font-semibold">
                            {optKey}.
                          </span>
                          <span>{q.options?.[optKey]}</span>
                          {isCorrectOpt && (
                            <span className="ml-2 font-mono text-[10px] uppercase">
                              (Correct)
                            </span>
                          )}
                          {isStudentChoice && !isCorrectOpt && (
                            <span className="ml-2 font-mono text-[10px] uppercase">
                              (Your Pick)
                            </span>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  <div className="mt-3 rounded-lg border border-white/[0.07] bg-[#0B101C] px-3.5 py-2.5 text-xs leading-relaxed text-slate-300">
                    <span className="font-semibold text-[#60A5FA]">
                      Explanation:{' '}
                    </span>
                    <span>{q.explanation}</span>
                    {q.source_url && (
                      <a
                        href={q.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] text-[#14B8A6] hover:underline"
                      >
                        <span>Concept reference ({q.source_name})</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
