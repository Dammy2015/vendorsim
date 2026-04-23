import { useApp } from '../context/AppContext'
import { cn } from '../lib/utils'
import { User, CheckSquare, Calculator } from 'lucide-react'

const PERSONAS = [
  { id: 'requester', label: 'Requester', icon: User, description: 'Submit purchase requests' },
  { id: 'approver', label: 'Approver', icon: CheckSquare, description: 'Review and approve requests' },
  { id: 'ap_analyst', label: 'AP Analyst', icon: Calculator, description: 'Process POs and invoices' },
]

export default function PersonaSwitcher() {
  const { persona, setPersona } = useApp()

  return (
    <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
      {PERSONAS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => setPersona(id)}
          title={label}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all',
            persona === id
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          )}
        >
          <Icon size={14} />
          <span className="hidden md:block">{label}</span>
        </button>
      ))}
    </div>
  )
}
