import { useApp } from '../context/AppContext'
import { Modal } from './ui'
import { COMPARISON_DATA } from '../lib/mockData'
import { cn } from '../lib/utils'
import { X, Clock, TrendingDown, Eye, DollarSign, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function ComparisonMode() {
  const { comparisonMode, toggleComparison } = useApp()
  const { current, optimized } = COMPARISON_DATA

  return (
    <Modal open={comparisonMode} onClose={toggleComparison} title="Process Comparison" size="xl">
      <div className="p-6 overflow-auto max-h-[80vh]">
        <p className="text-sm text-gray-500 mb-6">
          See how VendorSim transforms your procurement process end to end.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-red-200 rounded-xl overflow-hidden">
            <div className="bg-red-50 px-4 py-3 flex items-center gap-2">
              <AlertCircle size={16} className="text-red-600" />
              <h3 className="font-semibold text-red-900">{current.title}</h3>
            </div>
            <div className="p-4 space-y-3">
              {current.steps.map((step, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-red-100 rounded-full flex items-center justify-center text-xs font-medium text-red-700">
                    {i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{step.label}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-amber-700 flex items-center gap-1">
                        <Clock size={10} /> {step.time}
                      </span>
                      <span className="text-xs text-red-600">{step.pain}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-red-100 bg-red-50/50 p-4 grid grid-cols-2 gap-3">
              <Metric icon={Clock} label="Cycle Time" value={current.totalTime} bad />
              <Metric icon={AlertCircle} label="Error Rate" value={current.errorRate} bad />
              <Metric icon={Eye} label="Visibility" value={current.visibility} bad />
              <Metric icon={DollarSign} label="Cost / PO" value={current.cost} bad />
            </div>
          </div>

          <div className="border border-green-200 rounded-xl overflow-hidden">
            <div className="bg-green-50 px-4 py-3 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-green-600" />
              <h3 className="font-semibold text-green-900">{optimized.title}</h3>
            </div>
            <div className="p-4 space-y-3">
              {optimized.steps.map((step, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center text-xs font-medium text-green-700">
                    {i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{step.label}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-green-700 flex items-center gap-1">
                        <Clock size={10} /> {step.time}
                      </span>
                      <span className="text-xs text-green-600">{step.win}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-green-100 bg-green-50/50 p-4 grid grid-cols-2 gap-3">
              <Metric icon={Clock} label="Cycle Time" value={optimized.totalTime} good />
              <Metric icon={CheckCircle2} label="Error Rate" value={optimized.errorRate} good />
              <Metric icon={Eye} label="Visibility" value={optimized.visibility} good />
              <Metric icon={DollarSign} label="Cost / PO" value={optimized.cost} good />
            </div>
          </div>
        </div>

        <div className="mt-6 bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-center">
          <p className="text-sm font-semibold text-indigo-900">
            78% faster cycle time · 92% fewer errors · 79% cost reduction per PO
          </p>
          <p className="text-xs text-indigo-600 mt-1">Based on industry benchmarks for mid-market procurement automation</p>
        </div>
      </div>
    </Modal>
  )
}

function Metric({ icon: Icon, label, value, good, bad }) {
  return (
    <div className={cn(
      'rounded-lg p-3',
      good && 'bg-green-50',
      bad && 'bg-red-50',
    )}>
      <div className="flex items-center gap-1.5 mb-1">
        <Icon size={12} className={good ? 'text-green-600' : 'text-red-500'} />
        <span className="text-xs text-gray-500 font-medium">{label}</span>
      </div>
      <p className={cn('text-xs font-semibold', good ? 'text-green-800' : 'text-red-800')}>{value}</p>
    </div>
  )
}
