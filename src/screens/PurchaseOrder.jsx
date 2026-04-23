import { useApp } from '../context/AppContext'
import { Button, Card, CardHeader, CardContent, CardFooter, Badge, EmptyState } from '../components/ui'
import { formatCurrency, formatDate, statusColor, statusLabel } from '../lib/utils'
import { canPerformAction } from '../lib/logic'
import { Send, CheckCircle2, AlertTriangle, FileText } from 'lucide-react'

export default function PurchaseOrder() {
  const { workflow, company, persona, sendPO } = useApp()
  const { requisition, approval, purchaseOrder } = workflow

  const canSend = canPerformAction(persona, 'sendPO')
  const approvedL1 = approval?.level1?.status === 'approved'
  const approvedL2 = !approval?.level2?.required || approval?.level2?.status === 'approved'
  const fullyApproved = approvedL1 && approvedL2

  if (!purchaseOrder) {
    return (
      <EmptyState
        icon="📄"
        title="No purchase order yet"
        description={
          fullyApproved
            ? 'Purchase order generation in progress.'
            : 'A PO is generated automatically after the requisition is fully approved.'
        }
      />
    )
  }

  const lineItems = [
    {
      description: requisition.itemDescription,
      quantity: requisition.quantity,
      unitPrice: requisition.unitPrice,
      amount: requisition.totalAmount,
    },
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Purchase Order</h1>
        <p className="text-sm text-gray-500 mt-1">Review and send the purchase order to the vendor.</p>
      </div>

      {!canSend && purchaseOrder.status === 'draft' && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            Switch to <strong>AP Analyst</strong> persona to send this purchase order.
          </p>
        </div>
      )}

      {purchaseOrder.status !== 'draft' && (
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg p-4">
          <CheckCircle2 size={20} className="text-green-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-green-900">PO sent to {requisition.vendor}</p>
            <p className="text-xs text-green-700 mt-0.5">Sent on {formatDate(purchaseOrder.sentAt)}. Awaiting vendor acknowledgment.</p>
          </div>
        </div>
      )}

      <Card data-wt="po-card">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-bold text-lg text-gray-900">{purchaseOrder.poNumber}</h2>
              <p className="text-sm text-gray-500 mt-0.5">Purchase Order</p>
            </div>
            <Badge variant={statusColor(purchaseOrder.status)}>{statusLabel(purchaseOrder.status)}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">Bill To</p>
              <p className="font-semibold text-gray-900">{company.name}</p>
              <p className="text-gray-600">Accounts Payable</p>
              <p className="text-gray-600">{company.apEmail}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">Vendor</p>
              <p className="font-semibold text-gray-900">{requisition.vendor}</p>
              <p className="text-gray-600">{requisition.vendorEmail}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-sm bg-gray-50 rounded-lg p-4">
            <div>
              <p className="text-xs text-gray-500 mb-0.5">PO Date</p>
              <p className="font-medium text-gray-900">{formatDate(new Date().toISOString())}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Delivery By</p>
              <p className="font-medium text-gray-900">{formatDate(purchaseOrder.deliveryDate)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Payment Terms</p>
              <p className="font-medium text-gray-900">{purchaseOrder.terms}</p>
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">Line Items</p>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-2 text-xs font-medium text-gray-500">Description</th>
                    <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">Qty</th>
                    <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">Unit Price</th>
                    <th className="text-right px-4 py-2 text-xs font-medium text-gray-500">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.map((item, i) => (
                    <tr key={i} className="border-b border-gray-100 last:border-0">
                      <td className="px-4 py-3 text-gray-900">{item.description}</td>
                      <td className="px-4 py-3 text-right text-gray-700">{item.quantity}</td>
                      <td className="px-4 py-3 text-right text-gray-700">{formatCurrency(item.unitPrice)}</td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900">{formatCurrency(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50 border-t border-gray-200">
                  <tr>
                    <td colSpan={3} className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Total</td>
                    <td className="px-4 py-3 text-right text-base font-bold text-gray-900">
                      {formatCurrency(requisition.totalAmount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="text-sm bg-indigo-50 border border-indigo-100 rounded-lg p-3">
            <p className="text-xs font-medium text-indigo-700 mb-1">Approval Trail</p>
            <p className="text-indigo-800">
              Approved by {company.l1Approver}
              {approval?.level2?.required && ` and ${company.l2Approver}`}
            </p>
            <p className="text-xs text-indigo-600 mt-0.5">Based on requisition {requisition.id}</p>
          </div>
        </CardContent>

        {purchaseOrder.status === 'draft' && (
          <CardFooter className="flex items-center justify-between">
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <FileText size={12} />
              Sending notifies the vendor via email
            </p>
            <Button onClick={sendPO} disabled={!canSend}>
              <Send size={14} /> Send to Vendor
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  )
}
