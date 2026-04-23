import { useEffect, useState, useCallback } from 'react'
import { useApp } from '../context/AppContext'
import { WALKTHROUGH_STEPS } from '../lib/mockData'
import { cn } from '../lib/utils'
import { trackEvent, Events } from '../lib/analytics'

export default function WalkthroughOverlay() {
  const { walkthroughMode, walkthroughIndex, setWalkthroughIndex, toggleWalkthrough, currentStep, goToStep } = useApp()
  const [tooltipPos, setTooltipPos] = useState({ top: '50%', left: '50%' })
  const [targetRect, setTargetRect] = useState(null)

  const currentWT = WALKTHROUGH_STEPS[walkthroughIndex]

  const positionTooltip = useCallback(() => {
    if (!currentWT) return
    const el = document.querySelector(currentWT.targetSelector)
    if (!el) {
      setTargetRect(null)
      return
    }
    const rect = el.getBoundingClientRect()
    setTargetRect(rect)

    const pos = currentWT.position
    const gap = 16
    let top, left

    if (pos === 'right') {
      top = rect.top + rect.height / 2
      left = rect.right + gap
    } else if (pos === 'left') {
      top = rect.top + rect.height / 2
      left = rect.left - gap
    } else if (pos === 'bottom') {
      top = rect.bottom + gap
      left = rect.left + rect.width / 2
    } else {
      top = rect.top - gap
      left = rect.left + rect.width / 2
    }

    setTooltipPos({ top: `${top}px`, left: `${left}px` })
  }, [currentWT])

  useEffect(() => {
    if (!walkthroughMode) return
    if (currentWT && currentWT.screen !== currentStep) {
      goToStep(currentWT.screen)
    }
    setTimeout(positionTooltip, 150)
    window.addEventListener('resize', positionTooltip)
    return () => window.removeEventListener('resize', positionTooltip)
  }, [walkthroughMode, walkthroughIndex, currentStep])

  if (!walkthroughMode || !currentWT) return null

  const isLast = walkthroughIndex === WALKTHROUGH_STEPS.length - 1

  function handleNext() {
    if (isLast) {
      toggleWalkthrough()
      trackEvent(Events.WALKTHROUGH_COMPLETED)
    } else {
      setWalkthroughIndex(walkthroughIndex + 1)
    }
  }

  function handlePrev() {
    if (walkthroughIndex > 0) setWalkthroughIndex(walkthroughIndex - 1)
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/50 pointer-events-none" />

      {targetRect && (
        <div
          className="fixed z-41 rounded-lg ring-2 ring-indigo-400 ring-offset-2 pointer-events-none"
          style={{
            top: targetRect.top - 4,
            left: targetRect.left - 4,
            width: targetRect.width + 8,
            height: targetRect.height + 8,
            boxShadow: '0 0 0 9999px rgba(0,0,0,0.5)',
          }}
        />
      )}

      <div
        className="fixed z-50 w-72 bg-white rounded-xl shadow-2xl border border-indigo-100 p-4"
        style={{
          top: tooltipPos.top,
          left: tooltipPos.left,
          transform: 'translate(-50%, -50%)',
          maxWidth: 'calc(100vw - 32px)',
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-indigo-700 uppercase tracking-wide">
            Step {walkthroughIndex + 1} of {WALKTHROUGH_STEPS.length}
          </span>
          <button
            onClick={toggleWalkthrough}
            className="text-gray-400 hover:text-gray-600 text-sm"
          >
            Skip tour
          </button>
        </div>

        <h3 className="font-semibold text-gray-900 mb-1">{currentWT.title}</h3>
        <p className="text-sm text-gray-600 mb-4">{currentWT.content}</p>

        <div className="flex items-center gap-2">
          <div className="flex gap-1 flex-1">
            {WALKTHROUGH_STEPS.map((_, i) => (
              <div
                key={i}
                className={cn(
                  'h-1.5 rounded-full flex-1 transition-colors',
                  i <= walkthroughIndex ? 'bg-indigo-600' : 'bg-gray-200'
                )}
              />
            ))}
          </div>
          <div className="flex gap-2 flex-shrink-0">
            {walkthroughIndex > 0 && (
              <button
                onClick={handlePrev}
                className="text-sm text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded border border-gray-200 hover:bg-gray-50"
              >
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              className="text-sm bg-indigo-700 text-white px-3 py-1.5 rounded hover:bg-indigo-800"
            >
              {isLast ? 'Finish' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
