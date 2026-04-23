import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Modal, Input, Button } from './ui'
import { formatCurrency } from '../lib/utils'

export default function CompanyConfig() {
  const { company, companyConfigOpen, setCompanyConfigOpen, updateCompany } = useApp()
  const [form, setForm] = useState({ ...company })

  function handleOpen() {
    setForm({ ...company })
    setCompanyConfigOpen(true)
  }

  function handleSave() {
    updateCompany({
      name: form.name.trim() || company.name,
      approvalThreshold: Number(form.approvalThreshold) || company.approvalThreshold,
      poPrefix: form.poPrefix.trim().toUpperCase() || company.poPrefix,
    })
    setCompanyConfigOpen(false)
  }

  return (
    <>
      <button
        onClick={handleOpen}
        className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 px-2 py-1.5 rounded hover:bg-gray-100 transition-colors"
        title="Company settings"
      >
        <span className="hidden sm:block font-medium truncate max-w-[160px]">{company.name}</span>
        <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      <Modal open={companyConfigOpen} onClose={() => setCompanyConfigOpen(false)} title="Company Profile">
        <div className="p-6 space-y-5">
          <Input
            id="company-name"
            label="Company Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Acme Corporation"
          />
          <div>
            <Input
              id="approval-threshold"
              label="Approval Threshold (USD)"
              type="number"
              min="0"
              step="500"
              value={form.approvalThreshold}
              onChange={(e) => setForm({ ...form, approvalThreshold: e.target.value })}
            />
            <p className="mt-1 text-xs text-gray-500">
              Requisitions above {formatCurrency(form.approvalThreshold || 0)} require second-level approval.
            </p>
          </div>
          <div>
            <Input
              id="po-prefix"
              label="PO Number Prefix"
              value={form.poPrefix}
              onChange={(e) => setForm({ ...form, poPrefix: e.target.value })}
              placeholder="PO"
              maxLength={6}
            />
            <p className="mt-1 text-xs text-gray-500">
              Generated POs will look like: {form.poPrefix || 'PO'}-{new Date().getFullYear()}-043
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setCompanyConfigOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
