import { useApp } from '../context/AppContext'
import PersonaSwitcher from './PersonaSwitcher'
import CompanyConfig from './CompanyConfig'
import NotificationPanel from './NotificationPanel'
import WorkflowProgress from './WorkflowProgress'
import WalkthroughOverlay from './WalkthroughOverlay'
import ComparisonMode from './ComparisonMode'
import { exportToPDF } from '../lib/pdfExport'
import { cn } from '../lib/utils'
import { BookOpen, BarChart2, Download, RotateCcw } from 'lucide-react'

export default function Layout({ children }) {
  const {
    company, walkthroughMode, toggleWalkthrough,
    comparisonMode, toggleComparison, reset,
  } = useApp()

  async function handleExport() {
    await exportToPDF('main-content', `${company.name.replace(/\s+/g, '-').toLowerCase()}-s2p-workflow.pdf`)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14 gap-3">
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-indigo-700 rounded-md flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <span className="font-bold text-gray-900 text-sm tracking-tight">VendorSim</span>
            </div>
            <div className="hidden sm:block w-px h-5 bg-gray-200" />
            <CompanyConfig />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            <PersonaSwitcher />
            <div className="w-px h-5 bg-gray-200 hidden sm:block" />
            <button
              onClick={toggleWalkthrough}
              title="Guided walkthrough"
              className={cn(
                'p-2 rounded-md text-sm transition-colors flex items-center gap-1.5',
                walkthroughMode
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              )}
            >
              <BookOpen size={16} />
              <span className="hidden lg:block text-xs font-medium">Tour</span>
            </button>
            <button
              onClick={toggleComparison}
              title="Compare processes"
              className={cn(
                'p-2 rounded-md text-sm transition-colors flex items-center gap-1.5',
                comparisonMode
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              )}
            >
              <BarChart2 size={16} />
              <span className="hidden lg:block text-xs font-medium">Compare</span>
            </button>
            <NotificationPanel />
            <button
              onClick={handleExport}
              title="Export to PDF"
              className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            >
              <Download size={16} />
            </button>
            <button
              onClick={() => { if (window.confirm('Reset workflow to start over?')) reset() }}
              title="Reset workflow"
              className="p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      </header>

      <WorkflowProgress />

      <main id="main-content" className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {children}
      </main>

      <footer className="border-t border-gray-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <p className="text-xs text-gray-400">VendorSim — S2P Procurement Simulator · No real data stored</p>
          <p className="text-xs text-gray-400">React · Tailwind · Vercel</p>
        </div>
      </footer>

      <WalkthroughOverlay />
      <ComparisonMode />
    </div>
  )
}
