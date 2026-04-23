import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Button, Card, CardHeader, CardContent, CardFooter, Input, Badge, EmptyState } from '../components/ui'
import { formatDate, statusColor, statusLabel } from '../lib/utils'
import { canPerformAction } from '../lib/logic'
import { CheckCircle2, AlertTriangle, Shield, Building2, CreditCard } from 'lucide-react'

const CERT_OPTIONS = ['SOC 2 Type II', 'ISO 27001', 'GDPR Compliant', 'PCI DSS', 'ISO 9001', 'HIPAA']

export default function VendorOnboarding() {
  const { workflow, persona, updateVendor, submitVendor } = useApp()
  const { purchaseOrder, vendor } = workflow
  const [errors, setErrors] = useState({})

  const canManage = canPerformAction(persona, 'manageVendors') || canPerformAction(persona, 'viewAll')
  const isSubmitted = vendor?.status !== 'pending'

  if (!purchaseOrder || purchaseOrder.status === 'draft') {
    return (
      <EmptyState
        icon="🏢"
        title="Waiting for PO"
        description="Vendor onboarding begins after the purchase order is sent to the vendor."
      />
    )
  }

  function validate() {
    const e = {}
    if (!vendor.companyName?.trim()) e.companyName = 'Required'
    if (!vendor.contactName?.trim()) e.contactName = 'Required'
    if (!vendor.email?.trim()) e.email = 'Required'
    if (!vendor.taxId?.trim()) e.taxId = 'Required'
    if (!vendor.bankName?.trim()) e.bankName = 'Required'
    if (!vendor.accountNumber?.trim()) e.accountNumber = 'Required'
    return e
  }

  function handleSubmit() {
    if (!canManage) return
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length === 0) submitVendor()
  }

  function field(key, value) {
    updateVendor({ [key]: value })
    if (errors[key]) setErrors((prev) => { const n = { ...prev }; delete n[key]; return n })
  }

  function toggleCert(cert) {
    const certs = vendor.certifications || []
    field('certifications', certs.includes(cert) ? certs.filter((c) => c !== cert) : [...certs, cert])
  }

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Vendor Onboarding</h1>
        </div>
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg p-4">
          <CheckCircle2 size={20} className="text-green-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-green-900">{vendor.companyName} onboarding complete</p>
            <p className="text-xs text-green-700 mt-0.5">Vendor is approved and an invoice has been generated for matching.</p>
          </div>
        </div>
        <VendorSummary vendor={vendor} />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Vendor Onboarding</h1>
        <p className="text-sm text-gray-500 mt-1">Collect vendor details for the vendor registry before processing payment.</p>
      </div>

      {!canManage && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            Switch to <strong>AP Analyst</strong> persona to manage vendor registration.
          </p>
        </div>
      )}

      <Card data-wt="vendor-form">
        <CardHeader className="flex items-center gap-2">
          <Building2 size={16} className="text-gray-500" />
          <h2 className="font-semibold text-gray-900">Company Information</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Company Name"
              value={vendor.companyName || ''}
              onChange={(e) => field('companyName', e.target.value)}
              disabled={!canManage}
              error={errors.companyName}
            />
            <Input
              label="Tax ID / EIN"
              value={vendor.taxId || ''}
              onChange={(e) => field('taxId', e.target.value)}
              placeholder="XX-XXXXXXX"
              disabled={!canManage}
              error={errors.taxId}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Primary Contact"
              value={vendor.contactName || ''}
              onChange={(e) => field('contactName', e.target.value)}
              disabled={!canManage}
              error={errors.contactName}
            />
            <Input
              label="Contact Email"
              type="email"
              value={vendor.email || ''}
              onChange={(e) => field('email', e.target.value)}
              disabled={!canManage}
              error={errors.email}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Phone"
              value={vendor.phone || ''}
              onChange={(e) => field('phone', e.target.value)}
              disabled={!canManage}
            />
            <Input
              label="Business Address"
              value={vendor.address || ''}
              onChange={(e) => field('address', e.target.value)}
              disabled={!canManage}
            />
          </div>
        </CardContent>

        <CardHeader className="border-t flex items-center gap-2">
          <CreditCard size={16} className="text-gray-500" />
          <h2 className="font-semibold text-gray-900">Banking Details</h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800 flex items-center gap-2">
            <Shield size={12} className="flex-shrink-0" /> In a real system, banking details would be encrypted and handled by a PCI-compliant service.
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Bank Name"
              value={vendor.bankName || ''}
              onChange={(e) => field('bankName', e.target.value)}
              disabled={!canManage}
              error={errors.bankName}
            />
            <Input
              label="Account Number"
              value={vendor.accountNumber || ''}
              onChange={(e) => field('accountNumber', e.target.value)}
              placeholder="****"
              disabled={!canManage}
              error={errors.accountNumber}
            />
          </div>
          <Input
            label="Routing Number"
            value={vendor.routingNumber || ''}
            onChange={(e) => field('routingNumber', e.target.value)}
            placeholder="****"
            disabled={!canManage}
          />
        </CardContent>

        <CardHeader className="border-t flex items-center gap-2">
          <Shield size={16} className="text-gray-500" />
          <h2 className="font-semibold text-gray-900">Compliance & Certifications</h2>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-gray-500 mb-3">Select all applicable certifications held by this vendor.</p>
          <div className="flex flex-wrap gap-2">
            {CERT_OPTIONS.map((cert) => {
              const active = (vendor.certifications || []).includes(cert)
              return (
                <button
                  key={cert}
                  onClick={() => canManage && toggleCert(cert)}
                  disabled={!canManage}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? 'bg-indigo-700 border-indigo-700 text-white'
                      : 'bg-white border-gray-300 text-gray-700 hover:border-indigo-400 hover:text-indigo-700'
                  } disabled:cursor-not-allowed`}
                >
                  {active && '✓ '}{cert}
                </button>
              )
            })}
          </div>
        </CardContent>

        {canManage && (
          <CardFooter className="flex justify-end">
            <Button onClick={handleSubmit}>
              Complete Onboarding <CheckCircle2 size={14} />
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  )
}

function VendorSummary({ vendor }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">{vendor.companyName}</h2>
          <Badge variant="green">Approved</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <Detail label="Contact" value={vendor.contactName} />
          <Detail label="Email" value={vendor.email} />
          <Detail label="Tax ID" value={vendor.taxId} />
          <Detail label="Bank" value={vendor.bankName} />
          <Detail label="Certifications" value={(vendor.certifications || []).join(', ') || 'None'} span />
        </dl>
      </CardContent>
    </Card>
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
