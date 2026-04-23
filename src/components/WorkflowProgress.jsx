import { useApp } from '../context/AppContext'
import { cn } from '../lib/utils'
import { Check } from 'lucide-react'

export default function WorkflowProgress() {
  const { steps, currentStep, completedSteps, goToStep } = useApp()

  return (
    <nav aria-label="Workflow progress" className="bg-white border-b border-gray-200 px-4 sm:px-6">
      <ol className="flex items-center gap-0 overflow-x-auto py-3">
        {steps.map((step, index) => {
          const isCompleted = completedSteps.includes(index)
          const isCurrent = currentStep === index
          const isClickable = isCompleted || index <= Math.max(...completedSteps, currentStep)

          return (
            <li key={step} className="flex items-center flex-shrink-0">
              <button
                onClick={() => isClickable && goToStep(index)}
                disabled={!isClickable}
                className={cn(
                  'flex items-center gap-2 text-sm font-medium px-2 py-1 rounded transition-colors',
                  isCurrent && 'text-indigo-700',
                  isCompleted && !isCurrent && 'text-green-700 cursor-pointer hover:text-green-800',
                  !isCurrent && !isCompleted && 'text-gray-400 cursor-not-allowed'
                )}
              >
                <span
                  className={cn(
                    'flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border-2',
                    isCurrent && 'bg-indigo-700 border-indigo-700 text-white',
                    isCompleted && !isCurrent && 'bg-green-600 border-green-600 text-white',
                    !isCurrent && !isCompleted && 'bg-white border-gray-300 text-gray-400'
                  )}
                >
                  {isCompleted && !isCurrent ? <Check size={14} /> : index + 1}
                </span>
                <span className="hidden sm:block whitespace-nowrap">{step}</span>
              </button>
              {index < steps.length - 1 && (
                <div className={cn('w-8 h-0.5 mx-1 flex-shrink-0', isCompleted ? 'bg-green-400' : 'bg-gray-200')} />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
