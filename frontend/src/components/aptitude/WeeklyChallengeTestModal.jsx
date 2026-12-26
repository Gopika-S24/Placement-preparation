import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Send,
  X,
} from 'lucide-react'
import {
  formatChallengeWeekRange,
  formatClockSeconds,
  saveWeeklyChallengeProgress,
} from '../../services/weeklyChallengeService'

const OPTION_KEYS = ['A', 'B', 'C', 'D']

function difficultyBadge(diff) {
  if (diff === 'Easy') {
    return 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]'
  }
  if (diff === 'Medium') {
    return 'border-[#3B82F6]/35 bg-[#2563EB]/15 text-[#60A5FA]'
  }
  return 'border-violet-400/35 bg-violet-500/15 text-violet-300'
}

export function WeeklyChallengeTestModal({
  session,
  isSubmitting = false,
  submitError = '',
  onSubmit,
  onClose,
}) {
  const { challenge, attempt, questions } = session
  const [currentIdx, setCurrentIdx] = useState(0)

  const [answersMap, setAnswersMap] = useState(() => {
    const initial = {}
    for (const q of questions) {
      initial[q.question_id] = {
        selected_option: q.selected_option || null,
        marked_for_review: Boolean(q.marked_for_review),
      }
    }
    return initial
  })

  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    Math.max(0, Number(attempt?.remaining_seconds ?? challenge.time_limit_minutes * 60)),
  )
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [syncNotice, setSyncNotice] = useState('')

  const deadlineEpochRef = useRef(
    Date.now() +
      Math.max(0, Number(attempt?.remaining_seconds ?? challenge.time_limit_minutes * 60)) *
        1000,
  )
  const answersRef = useRef(answersMap)
  answersRef.current = answersMap
  const autoSubmittedRef = useRef(false)
  const pendingSaveTimerRef = useRef(null)

  const buildAnswersPayload = useCallback(
    (mapSnapshot) =>
      questions.map((q) => {
        const entry = mapSnapshot[q.question_id] || {}
        return {
          question_id: q.question_id,
          selected_option: entry.selected_option || null,
          marked_for_review: Boolean(entry.marked_for_review),
        }
      }),
    [questions],
  )

  const persistDraftNow = useCallback(
    async (nextMap) => {
      try {
        await saveWeeklyChallengeProgress(
          attempt.attempt_id,
          buildAnswersPayload(nextMap),
        )
        setSyncNotice('Saved')
      } catch {
        setSyncNotice('Offline retry pending')
      }
    },
    [attempt.attempt_id, buildAnswersPayload],
  )

  const scheduleDraftSave = useCallback(
    (nextMap) => {
      if (pendingSaveTimerRef.current) {
        clearTimeout(pendingSaveTimerRef.current)
      }
      pendingSaveTimerRef.current = setTimeout(() => {
        persistDraftNow(nextMap)
      }, 300)
    },
    [persistDraftNow],
  )

  useEffect(() => {
    return () => {
      if (pendingSaveTimerRef.current) {
        clearTimeout(pendingSaveTimerRef.current)
      }
    }
  }, [])

  // Countdown timer anchored to wall-clock deadline + automatic submission on 00:00
  useEffect(() => {
    const tick = () => {
      const secsLeft = Math.max(
        0,
        Math.ceil((deadlineEpochRef.current - Date.now()) / 1000),
      )
      setRemainingSeconds(secsLeft)
      if (secsLeft <= 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true
        setConfirmOpen(false)
        onSubmit({
          attempt_id: attempt.attempt_id,
          answers: buildAnswersPayload(answersRef.current),
          timed_out: true,
        })
      }
    }

    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [attempt.attempt_id, buildAnswersPayload, onSubmit])

  const counts = useMemo(() => {
    let answered = 0
    let marked = 0
    for (const q of questions) {
      const entry = answersMap[q.question_id]
      if (entry?.selected_option) answered += 1
      if (entry?.marked_for_review) marked += 1
    }
    return {
      answered,
      unanswered: questions.length - answered,
      marked,
    }
  }, [answersMap, questions])

  const currentQuestion = questions[currentIdx]
  const currentAnswer = currentQuestion
    ? answersMap[currentQuestion.question_id] || {
        selected_option: null,
        marked_for_review: false,
      }
    : { selected_option: null, marked_for_review: false }

  const updateQuestionAnswer = (questionId, patch) => {
    setAnswersMap((prev) => {
      const current = prev[questionId] || {
        selected_option: null,
        marked_for_review: false,
      }
      const nextMap = {
        ...prev,
        [questionId]: { ...current, ...patch },
      }
      scheduleDraftSave(nextMap)
      return nextMap
    })
  }

  const handleRequestSubmit = () => {
    if (isSubmitting || autoSubmittedRef.current) return
    setConfirmOpen(true)
  }

  const handleConfirmSubmit = () => {
    if (isSubmitting || autoSubmittedRef.current) return
    autoSubmittedRef.current = true
    setConfirmOpen(false)
    if (pendingSaveTimerRef.current) {
      clearTimeout(pendingSaveTimerRef.current)
    }
    onSubmit({
      attempt_id: attempt.attempt_id,
      answers: buildAnswersPayload(answersRef.current),
      timed_out: false,
    })
  }

  const timerColorClass =
    remainingSeconds <= 60
      ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
      : remainingSeconds <= 300
        ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
        : 'border-[#14B8A6]/35 bg-[#14B8A6]/10 text-[#14B8A6]'

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#070A10] text-slate-100"
      role="dialog"
      aria-modal="true"
      aria-labelledby="weekly-test-runner-title"
    >
      {/* Top Runner Header */}
      <header className="border-b border-white/[0.08] bg-[#0B101C] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#60A5FA]">
              {challenge.week_key} ·{' '}
              {formatChallengeWeekRange(
                challenge.week_start_date,
                challenge.week_end_date,
              )}
            </p>
            <h2
              id="weekly-test-runner-title"
              className="truncate text-sm font-semibold text-white sm:text-base"
            >
              Weekly Aptitude Challenge
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {syncNotice && (
              <span className="hidden font-mono text-[10px] text-slate-400 sm:inline">
                {syncNotice}
              </span>
            )}

            <div
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs font-semibold tabular-nums ${timerColorClass}`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{formatClockSeconds(remainingSeconds)}</span>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleRequestSubmit}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#14B8A6] px-3.5 py-1.5 text-xs font-semibold text-[#061014] transition-colors hover:bg-[#2DD4BF] disabled:opacity-60 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{isSubmitting ? 'Submitting...' : 'Submit Test'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                persistDraftNow(answersRef.current)
                onClose()
              }}
              aria-label="Exit test runner and keep progress"
              title="Exit and resume later before timer ends"
              className="rounded-md border border-white/[0.12] bg-[#080C15] p-1.5 text-slate-400 hover:border-white/25 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {submitError && (
        <div
          role="alert"
          className="mx-auto mt-3 flex w-full max-w-7xl items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-12">
          {/* Question Display & Options */}
          <div className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 sm:p-6 lg:col-span-8">
            {currentQuestion && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-white/[0.1] bg-[#080C15] px-2.5 py-1 font-mono text-xs font-semibold text-white tabular-nums">
                      Question {currentQuestion.question_order} of{' '}
                      {questions.length}
                    </span>
                    <span className="rounded-md border border-[#3B82F6]/30 bg-[#2563EB]/10 px-2.5 py-1 font-mono text-[11px] text-[#60A5FA]">
                      {currentQuestion.category}
                    </span>
                    <span
                      className={`rounded-md border px-2.5 py-1 font-mono text-[11px] ${difficultyBadge(currentQuestion.difficulty)}`}
                    >
                      {currentQuestion.difficulty}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-slate-400">
                    {currentQuestion.marks} marks
                  </span>
                </div>

                <div className="mt-5">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-100 sm:text-base">
                    {currentQuestion.question_text}
                  </p>
                </div>

                <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer options">
                  {OPTION_KEYS.map((key) => {
                    const isSelected = currentAnswer.selected_option === key
                    return (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() =>
                          updateQuestionAnswer(currentQuestion.question_id, {
                            selected_option: key,
                          })
                        }
                        className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#3B82F6] bg-[#2563EB]/15 text-white'
                            : 'border-white/[0.09] bg-[#080C15] text-slate-300 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold ${
                            isSelected
                              ? 'border-[#60A5FA] bg-[#2563EB] text-white'
                              : 'border-white/[0.14] bg-[#0B101C] text-slate-400'
                          }`}
                        >
                          {key}
                        </span>
                        <span className="leading-relaxed">
                          {currentQuestion.options?.[key]}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {/* Navigation & Review Controls */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuestionAnswer(currentQuestion.question_id, {
                          marked_for_review: !currentAnswer.marked_for_review,
                        })
                      }
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        currentAnswer.marked_for_review
                          ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                          : 'border-white/[0.12] bg-[#080C15] text-slate-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>
                        {currentAnswer.marked_for_review
                          ? 'Marked for Review'
                          : 'Mark for Review'}
                      </span>
                    </button>

                    {currentAnswer.selected_option && (
                      <button
                        type="button"
                        onClick={() =>
                          updateQuestionAnswer(currentQuestion.question_id, {
                            selected_option: null,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
                      >
                        <Eraser className="h-3.5 w-3.5" />
                        <span>Clear Selection</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentIdx <= 0}
                      onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                      className="inline-flex items-center gap-1 rounded-md border border-white/[0.12] bg-[#080C15] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Previous</span>
                    </button>

                    {currentIdx < questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentIdx((i) =>
                            Math.min(questions.length - 1, i + 1),
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-md bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#3B82F6] cursor-pointer"
                      >
                        <span>Next</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleRequestSubmit}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#14B8A6] px-3.5 py-1.5 text-xs font-semibold text-[#061014] hover:bg-[#2DD4BF] disabled:opacity-60 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Finish &amp; Submit</span>
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Question Navigation Palette */}
          <aside className="rounded-2xl border border-white/[0.09] bg-[#0B101C] p-5 lg:col-span-4">
            <h3 className="text-sm font-semibold text-white">
              Question Palette
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Jump directly to any question. Your answers are preserved as you
              navigate.
            </p>

            {/* Status Summary */}
            <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-[11px] tabular-nums">
              <div className="rounded-lg border border-[#14B8A6]/30 bg-[#14B8A6]/10 p-2.5 text-center">
                <div className="text-base font-semibold text-[#14B8A6]">
                  {counts.answered}
                </div>
                <div className="text-[10px] text-slate-300">Answered</div>
              </div>
              <div className="rounded-lg border border-white/[0.1] bg-[#080C15] p-2.5 text-center">
                <div className="text-base font-semibold text-slate-200">
                  {counts.unanswered}
                </div>
                <div className="text-[10px] text-slate-400">Unanswered</div>
              </div>
              <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-2.5 text-center">
                <div className="text-base font-semibold text-amber-300">
                  {counts.marked}
                </div>
                <div className="text-[10px] text-slate-300">Review</div>
              </div>
            </div>

            {/* Number Grid */}
            <div className="mt-5 grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const entry = answersMap[q.question_id]
                const isAnswered = Boolean(entry?.selected_option)
                const isMarked = Boolean(entry?.marked_for_review)
                const isCurrent = idx === currentIdx

                let tileStyle =
                  'border-white/[0.12] bg-[#080C15] text-slate-300 hover:border-white/30'
                if (isMarked) {
                  tileStyle =
                    'border-amber-400/50 bg-amber-400/15 text-amber-200'
                } else if (isAnswered) {
                  tileStyle =
                    'border-[#14B8A6]/50 bg-[#14B8A6]/20 text-[#14B8A6]'
                }

                return (
                  <button
                    key={q.question_id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    aria-label={`Question ${q.question_order}${isAnswered ? ', answered' : ', unanswered'}${isMarked ? ', marked for review' : ''}`}
                    className={`flex h-10 items-center justify-center rounded-lg border font-mono text-xs font-semibold tabular-nums transition-all cursor-pointer ${tileStyle} ${
                      isCurrent ? 'ring-2 ring-[#3B82F6] ring-offset-2 ring-offset-[#0B101C]' : ''
                    }`}
                  >
                    {q.question_order}
                  </button>
                )
              })}
            </div>

            <div className="mt-5 space-y-1.5 border-t border-white/[0.07] pt-4 text-[11px] text-slate-400">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#14B8A6]" />
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" />
                <span>Marked for Review</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-xs border border-white/25 bg-[#080C15]" />
                <span>Unanswered</span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Submission Confirmation Dialog */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-weekly-submit-title"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#0B101C] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                  counts.unanswered > 0
                    ? 'border-amber-400/35 bg-amber-400/15 text-amber-300'
                    : 'border-[#14B8A6]/35 bg-[#14B8A6]/15 text-[#14B8A6]'
                }`}
              >
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <h3
                  id="confirm-weekly-submit-title"
                  className="text-base font-semibold text-white"
                >
                  {counts.unanswered > 0
                    ? 'Submit Incomplete Test?'
                    : 'Submit Weekly Challenge?'}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {counts.unanswered > 0
                    ? `You have answered ${counts.answered} of ${questions.length} questions (${counts.unanswered} unanswered${counts.marked > 0 ? `, ${counts.marked} marked for review` : ''}). Once submitted, you cannot modify your answers.`
                    : `All ${questions.length} questions are answered${counts.marked > 0 ? ` (${counts.marked} marked for review)` : ''}. Submit now to evaluate your score and review solutions.`}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-white/[0.12] px-4 py-2 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white cursor-pointer"
              >
                Continue Test
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmSubmit}
                className="rounded-lg bg-[#14B8A6] px-4 py-2 text-xs font-semibold text-[#061014] hover:bg-[#2DD4BF] disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? 'Submitting...' : 'Confirm Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
