import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Button, Card, CardHeader, CardContent, CardFooter, Input, Textarea, Badge } from '../components/ui'
import { formatCurrency } from '../lib/utils'
import { canPerformAction, requiresSecondApproval } from '../lib/logic'
import { AlertTriangle, ArrowRight, Info } from 'lucide-react'

export default function Requisition() {
  const { workflow, company, persona, updateRequisition, submitRequisition } = useApp()
  const { requisition } = workflow
  const [errors, setErrors] = useState({})

  const canSubmit = canPerformAction(persona, 'submitRequisition')
  const total = (Number(requisition.quantity) || 0) * (Number(requisition.unitPrice) || 0)
  const needsL2 = requiresSecondApproval(total, company.approvalThreshold)
  const isSubmitted = requisition.status !== 'draft'

  function validate() {
    const e = {}
    if (!requisition.itemDescription?.trim()) e.itemDescription = 'Required'
    if (!requisition.quantity || requisition.quantity < 1) e.quantity = 'Must be at least 1'
    if (!requisition.unitPrice || requisition.unitPrice <= 0) e.unitPrice = 'Must be greater than 0'
    if (!requisition.vendor?.trim()) e.vendor = 'Required'
    if (!requisition.justification?.trim()) e.justification = 'Required'
    if (!requisition.requester?.trim()) e.requester = 'Required'
    return e
  }

  function handleSubmit() {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length === 0) submitRequisition()
  }

  function field(key, value) {
    updateRequisition({ [key]: value })
    if (errors[key]) setErrors((prev) => { const n = { ...prev }; delete n[key]; return n })
  }

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <SubmittedView requisition={requisition} total={total} company={company} />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">New Purchase Requisition</h1>
        <p className="text-sm text-gray-500 mt-1">Submit a request to purchase goods or services from an external vendor.</p>
      </div>

      {!canSubmit && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            Switch to <strong>Requester</strong> persona to submit a requisition.
          </p>
        </div>
      )}

      <Card data-wt="req-form">
        <CardHeader>
          <h2 className="font-semibold text-gray-900">Request Details</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            id="itemDescription"
            label="Item / Service Description"
            value={requisition.itemDescription || ''}
            onChange={(e) => field('itemDescription', e.target.value)}
            placeholder="e.g. Enterprise Design Software Licenses"
            disabled={!canSubmit}
            error={errors.itemDescription}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="quantity"
              label="Quantity"
              type="number"
              min="1"
              value={requisition.quantity || ''}
              onChange={(e) => field('quantity', e.target.value)}
              placeholder="1"
              disabled={!canSubmit}
              error={errors.quantity}
            />
            <Input
              id="unitPrice"
              label="Unit Price (USD)"
              type="number"
              min="0.01"
              step="0.01"
              value={requisition.unitPrice || ''}
              onChange={(e) => field('unitPrice', e.target.value)}
              placeholder="0.00"
              disabled={!canSubmit}
              error={errors.unitPrice}
            />
          </div>

          {total > 0 && (
            <div className={`rounded-lg p-3 flex items-center justify-between ${needsL2 ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50 border border-gray-200'}`}>
              <div>
                <span className="text-sm font-semibold text-gray-900">Total: {formatCurrency(total)}</span>
                {needsL2 && (
                  <p className="text-xs text-amber-700 mt-0.5 flex items-center gap-1">
                    <AlertTriangle size={11} /> Exceeds {formatCurrency(company.approvalThreshold)} threshold — requires 2-level approval
                  </p>
                )}
              </div>
              <Badge variant={needsL2 ? 'amber' : 'gray'}>
                {needsL2 ? '2-Level Approval' : '1-Level Approval'}
              </Badge>
            </div>
          )}

          <Input
            id="vendor"
            label="Preferred Vendor"
            value={requisition.vendor || ''}
            onChange={(e) => field('vendor', e.target.value)}
            placeholder="e.g. Creative Tools Inc."
            disabled={!canSubmit}
            error={errors.vendor}
          />
          <Input
            id="vendorEmail"
            label="Vendor Contact Email"
            type="email"
            value={requisition.vendorEmail || ''}
            onChange={(e) => field('vendorEmail', e.target.value)}
            placeholder="orders@vendor.com"
            disabled={!canSubmit}
          />
          <Textarea
            id="justification"
            label="Business Justification"
            rows={3}
            value={requisition.justification || ''}
            onChange={(e) => field('justification', e.target.value)}
            placeholder="Explain why this purchase is necessary..."
            disabled={!canSubmit}
            error={errors.justification}
          />
        </CardContent>

        <CardHeader className="border-t border-b-0">
          <h2 className="font-semibold text-gray-900">Requester Info</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="requester"
              label="Your Name"
              value={requisition.requester || ''}
              onChange={(e) => field('requester', e.target.value)}
              placeholder="Full name"
              disabled={!canSubmit}
              error={errors.requester}
            />
            <Input
              id="requesterEmail"
              label="Your Email"
              type="email"
              value={requisition.requesterEmail || ''}
              onChange={(e) => field('requesterEmail', e.target.value)}
              placeholder="you@company.com"
              disabled={!canSubmit}
            />
          </div>
        </CardContent>

        <CardFooter className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Info size={12} />
            Approval routed automatically based on company policy
          </div>
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
            data-wt="req-submit"
          >
            Submit for Approval <ArrowRight size={14} />
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

function SubmittedView({ requisition, total, company }) {
  const needsL2 = requiresSecondApproval(total, company.approvalThreshold)
  return (
    <>
      <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold text-blue-900">Requisition {requisition.id} submitted</p>
          <p className="text-xs text-blue-700 mt-0.5">
            Routed to {company.l1Approver} for {needsL2 ? '2-level' : '1-level'} approval
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Requisition Summary</h2>
            <Badge variant="blue">Submitted</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <Detail label="Requisition ID" value={requisition.id} />
            <Detail label="Total Amount" value={<span className="font-semibold">{formatCurrency(total)}</span>} />
            <Detail label="Item" value={requisition.itemDescription} span />
            <Detail label="Vendor" value={requisition.vendor} />
            <Detail label="Quantity" value={requisition.quantity} />
            <Detail label="Unit Price" value={formatCurrency(requisition.unitPrice)} />
            <Detail label="Requester" value={requisition.requester} />
            <Detail label="Approval Path" value={needsL2 ? '2-Level (threshold exceeded)' : '1-Level'} />
            <Detail label="Justification" value={requisition.justification} span />
          </dl>
        </CardContent>
        <CardFooter>
          <p className="text-xs text-gray-500">Switch to <strong>Approver</strong> persona and go to the Approval step to review this request.</p>
        </CardFooter>
      </Card>
    </>
  )
}

function Detail({ label, value, span }) {
  return (
    <div className={span ? 'col-span-2' : ''}>
      <dt className="text-xs text-gray-500 mb-0.5">{label}</dt>
      <dd className="text-gray-900">{value || '—'}</dd>
    </div>
  )
}
