import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Button, Card, CardHeader, CardContent, CardFooter, Badge, EmptyState } from '../components/ui'
import { formatCurrency, formatDate, statusColor, statusLabel } from '../lib/utils'
import { canPerformAction, performInvoiceMatch, getOverallMatchStatus } from '../lib/logic'
import { CheckCircle2, XCircle, AlertTriangle, Edit3, RefreshCw, Trophy } from 'lucide-react'

export default function InvoiceMatch() {
  const { workflow, company, persona, processInvoiceMatch, updateInvoiceItem } = useApp()
  const { invoice, purchaseOrder, requisition, vendor } = workflow
  const [editingIndex, setEditingIndex] = useState(null)
  const [editValues, setEditValues] = useState({})

  const canProcess = canPerformAction(persona, 'matchInvoice')

  if (!invoice) {
    return (
      <EmptyState
        icon="🧾"
        title="No invoice yet"
        description="Complete vendor onboarding to generate a mock invoice for 3-way matching."
      />
    )
  }

  const poItems = requisition
    ? [{ description: requisition.itemDescription, quantity: requisition.quantity, unitPrice: requisition.unitPrice }]
    : []

  function handleRunMatch() {
    const matched = performInvoiceMatch(poItems, invoice.lineItems)
    processInvoiceMatch(matched)
  }

  function startEdit(index, item) {
    setEditingIndex(index)
    setEditValues({ quantity: item.quantity, unitPrice: item.unitPrice })
  }

  function saveEdit(index) {
    updateInvoiceItem(index, 'quantity', Number(editValues.quantity))
    updateInvoiceItem(index, 'unitPrice', Number(editValues.unitPrice))
    setEditingIndex(null)
  }

  const isProcessed = invoice.matchStatus !== null
  const matchedItems = invoice.lineItems || []

  const statusIcon = {
    full_match: <Trophy size={20} className="text-green-600" />,
    partial_match: <AlertTriangle size={20} className="text-amber-500" />,
    missing_items: <XCircle size={20} className="text-red-500" />,
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Invoice Match</h1>
        <p className="text-sm text-gray-500 mt-1">3-way match: Purchase Order vs. Goods Receipt vs. Vendor Invoice.</p>
      </div>

      {!canProcess && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            Switch to <strong>AP Analyst</strong> persona to process invoice matching.
          </p>
        </div>
      )}

      {isProcessed && (
        <div className={`flex items-center gap-3 rounded-lg p-4 border ${
          invoice.matchStatus === 'full_match'
            ? 'bg-green-50 border-green-200'
            : 'bg-amber-50 border-amber-200'
        }`}>
          {statusIcon[invoice.matchStatus] || <CheckCircle2 size={20} />}
          <div>
            <p className={`text-sm font-semibold ${invoice.matchStatus === 'full_match' ? 'text-green-900' : 'text-amber-900'}`}>
              {invoice.matchStatus === 'full_match'
                ? 'Full 3-way match — approved for payment'
                : 'Match discrepancies found — manual review required'}
            </p>
            <p className={`text-xs mt-0.5 ${invoice.matchStatus === 'full_match' ? 'text-green-700' : 'text-amber-700'}`}>
              Invoice {invoice.invoiceNumber} · Due {formatDate(invoice.dueDate)}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard title="Purchase Order" icon="📄" value={purchaseOrder?.poNumber} sub="Approved" color="indigo" />
        <SummaryCard title="Goods Receipt" icon="📦" value="GR-AUTO" sub="Auto-generated" color="blue" />
        <SummaryCard title="Vendor Invoice" icon="🧾" value={invoice.invoiceNumber} sub={`Due ${formatDate(invoice.dueDate)}`} color="purple" />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Invoice Line Items</h2>
            {isProcessed && (
              <Badge variant={statusColor(invoice.matchStatus)}>{statusLabel(invoice.matchStatus)}</Badge>
            )}
          </div>
          {canProcess && !isProcessed && (
            <p className="text-xs text-gray-500 mt-1">
              You can edit invoice quantities or prices to simulate a discrepancy, then run the match.
            </p>
          )}
        </CardHeader>
        <CardContent className="p-0">
          <div data-wt="invoice-table" className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Description</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">PO Qty</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">Inv Qty</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">PO Price</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">Inv Price</th>
                  <th className="text-center px-4 py-3 text-xs font-medium text-gray-500">Status</th>
                  {canProcess && !isProcessed && <th className="px-4 py-3" />}
                </tr>
              </thead>
              <tbody>
                {matchedItems.map((item, i) => {
                  const poItem = poItems[i] || {}
                  const isEditing = editingIndex === i
                  const hasDiscrepancy = item.matchStatus === 'discrepancy' || item.matchStatus === 'no_match'

                  return (
                    <tr key={i} className={`border-b border-gray-100 last:border-0 ${hasDiscrepancy ? 'bg-red-50/30' : ''}`}>
                      <td className="px-4 py-3 text-gray-900 max-w-[180px] truncate">{item.description}</td>
                      <td className="px-4 py-3 text-right text-gray-600">{poItem.quantity}</td>
                      <td className="px-4 py-3 text-right">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editValues.quantity}
                            onChange={(e) => setEditValues((p) => ({ ...p, quantity: e.target.value }))}
                            className="w-20 border border-indigo-300 rounded px-2 py-1 text-right text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        ) : (
                          <span className={item.discrepancy && item.discrepancy.invQty !== undefined && item.discrepancy.poQty !== item.discrepancy.invQty ? 'text-red-600 font-medium' : 'text-gray-600'}>
                            {item.quantity}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600">{formatCurrency(poItem.unitPrice)}</td>
                      <td className="px-4 py-3 text-right">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.01"
                            value={editValues.unitPrice}
                            onChange={(e) => setEditValues((p) => ({ ...p, unitPrice: e.target.value }))}
                            className="w-24 border border-indigo-300 rounded px-2 py-1 text-right text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        ) : (
                          <span className={item.discrepancy && item.discrepancy.invPrice !== undefined && item.discrepancy.poPrice !== item.discrepancy.invPrice ? 'text-red-600 font-medium' : 'text-gray-600'}>
                            {formatCurrency(item.unitPrice)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {item.matchStatus ? (
                          <Badge variant={statusColor(item.matchStatus)}>
                            {item.matchStatus === 'matched' && <CheckCircle2 size={10} className="inline mr-1" />}
                            {item.matchStatus === 'discrepancy' && <AlertTriangle size={10} className="inline mr-1" />}
                            {statusLabel(item.matchStatus)}
                          </Badge>
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
                      </td>
                      {canProcess && !isProcessed && (
                        <td className="px-4 py-3 text-center">
                          {isEditing ? (
                            <button onClick={() => saveEdit(i)} className="text-xs text-green-600 hover:text-green-800 font-medium">Save</button>
                          ) : (
                            <button onClick={() => startEdit(i, item)} className="text-gray-400 hover:text-gray-600">
                              <Edit3 size={13} />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {matchedItems.some((i) => i.discrepancy) && isProcessed && (
            <div className="px-4 py-3 border-t border-gray-100 space-y-2">
              <p className="text-xs font-semibold text-gray-700">Discrepancy Details</p>
              {matchedItems.filter((i) => i.discrepancy).map((item, i) => (
                <div key={i} className="text-xs text-red-700 bg-red-50 rounded px-3 py-2">
                  <span className="font-medium">{item.description}:</span> {item.discrepancy.reason}
                </div>
              ))}
            </div>
          )}
        </CardContent>

        {canProcess && (
          <CardFooter className="flex items-center justify-between">
            <div className="text-sm">
              <span className="text-gray-500">Invoice Total: </span>
              <span className="font-semibold text-gray-900">{formatCurrency(requisition?.totalAmount || 0)}</span>
            </div>
            {!isProcessed ? (
              <Button onClick={handleRunMatch}>
                <RefreshCw size={14} /> Run 3-Way Match
              </Button>
            ) : (
              <Button variant="secondary" onClick={handleRunMatch}>
                <RefreshCw size={14} /> Re-run Match
              </Button>
            )}
          </CardFooter>
        )}
      </Card>

      {isProcessed && invoice.matchStatus === 'full_match' && (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy size={32} className="text-green-600" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-2">Workflow Complete!</h2>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            The full S2P cycle is done — requisition → approval → PO → vendor onboarding → invoice match. Use the tour to explore features or reset to run again.
          </p>
        </div>
      )}
    </div>
  )
}

function SummaryCard({ title, icon, value, sub, color }) {
  const colors = {
    indigo: 'bg-indigo-50 border-indigo-200 text-indigo-900',
    blue: 'bg-blue-50 border-blue-200 text-blue-900',
    purple: 'bg-purple-50 border-purple-200 text-purple-900',
  }
  return (
    <div className={`rounded-xl border p-4 ${colors[color]}`}>
      <p className="text-2xl mb-2">{icon}</p>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-60 mb-1">{title}</p>
      <p className="text-sm font-bold">{value || '—'}</p>
      <p className="text-xs opacity-70 mt-0.5">{sub}</p>
    </div>
  )
}
