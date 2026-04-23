// Pure business logic — fully testable, no React deps

export function calculateTotalAmount(items) {
  return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
}

export function requiresSecondApproval(amount, threshold) {
  return amount > threshold
}

export function generatePONumber(prefix, count) {
  const year = new Date().getFullYear()
  const seq = String(count).padStart(3, '0')
  return `${prefix}-${year}-${seq}`
}

const PERMISSIONS = {
  requester: ['submitRequisition', 'viewStatus', 'exportPDF', 'viewRequisition'],
  approver: [
    'approveRequisition', 'rejectRequisition', 'requestChanges',
    'viewQueue', 'exportPDF', 'viewRequisition', 'viewPO',
  ],
  ap_analyst: [
    'submitRequisition', 'approveRequisition', 'rejectRequisition',
    'requestChanges', 'viewQueue', 'processPO', 'sendPO', 'processInvoice',
    'matchInvoice', 'manageVendors', 'viewAll', 'exportPDF', 'viewRequisition', 'viewPO',
  ],
}

export function canPerformAction(persona, action) {
  return PERMISSIONS[persona]?.includes(action) ?? false
}

export function getPersonaPermissions(persona) {
  return PERMISSIONS[persona] ?? []
}

export function performInvoiceMatch(poItems, invoiceItems) {
  return invoiceItems.map((invItem) => {
    const poItem = poItems.find((p) => p.description === invItem.description)
    if (!poItem) {
      return { ...invItem, matchStatus: 'no_match', discrepancy: { reason: 'Not found on PO' } }
    }
    const qtyMatch = poItem.quantity === invItem.quantity
    const priceMatch = Math.abs(poItem.unitPrice - invItem.unitPrice) < 0.01
    const matched = qtyMatch && priceMatch
    return {
      ...invItem,
      matchStatus: matched ? 'matched' : 'discrepancy',
      discrepancy: matched
        ? null
        : {
            poQty: poItem.quantity,
            invQty: invItem.quantity,
            poPrice: poItem.unitPrice,
            invPrice: invItem.unitPrice,
            reason: !qtyMatch && !priceMatch
              ? 'Quantity and price mismatch'
              : !qtyMatch
              ? 'Quantity mismatch'
              : 'Price mismatch',
          },
    }
  })
}

export function getOverallMatchStatus(matchedItems) {
  if (!matchedItems.length) return 'no_items'
  if (matchedItems.every((i) => i.matchStatus === 'matched')) return 'full_match'
  if (matchedItems.some((i) => i.matchStatus === 'no_match')) return 'missing_items'
  return 'partial_match'
}

export function buildApprovalWorkflow(amount, threshold, company) {
  const needsL2 = requiresSecondApproval(amount, threshold)
  return {
    level1: {
      required: true,
      status: 'pending',
      approver: company.l1Approver || 'Manager',
      decidedAt: null,
      comments: '',
    },
    level2: {
      required: needsL2,
      status: needsL2 ? 'pending' : 'not_required',
      approver: company.l2Approver || 'CFO',
      decidedAt: null,
      comments: '',
    },
  }
}

export function isApprovalComplete(approval) {
  const l1Done = approval.level1.status === 'approved' || approval.level1.status === 'rejected'
  if (!l1Done) return false
  if (approval.level1.status === 'rejected') return true
  if (!approval.level2.required) return true
  return approval.level2.status === 'approved' || approval.level2.status === 'rejected'
}

export function isApprovalApproved(approval) {
  if (approval.level1.status !== 'approved') return false
  if (!approval.level2.required) return true
  return approval.level2.status === 'approved'
}

export function generateNotifications(event, data) {
  const now = new Date().toISOString()
  const id = () => `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

  const templates = {
    requisition_submitted: [
      {
        type: 'slack',
        recipient: data.approverName || 'Approver',
        channel: '#procurement-approvals',
        message: `New requisition *${data.reqId}* from ${data.requesterName} needs your approval — $${(data.amount || 0).toLocaleString()}`,
      },
      {
        type: 'email',
        recipient: data.approverEmail || 'approver@company.com',
        subject: `[Action Required] Approve Requisition ${data.reqId}`,
        message: `A purchase requisition for $${(data.amount || 0).toLocaleString()} has been submitted and requires your review.`,
      },
    ],
    requisition_approved: [
      {
        type: 'slack',
        recipient: data.requesterName || 'Requester',
        channel: '#procurement-updates',
        message: `Your requisition *${data.reqId}* has been approved. A PO is being generated.`,
      },
      {
        type: 'email',
        recipient: data.requesterEmail || 'requester@company.com',
        subject: `Requisition ${data.reqId} Approved`,
        message: `Good news! Your requisition has been approved. Purchase Order ${data.poNumber} is now being processed.`,
      },
    ],
    po_sent: [
      {
        type: 'email',
        recipient: data.vendorEmail || 'vendor@supplier.com',
        subject: `Purchase Order ${data.poNumber} from ${data.companyName}`,
        message: `Please find attached Purchase Order ${data.poNumber}. Kindly confirm receipt and complete your vendor registration.`,
      },
      {
        type: 'slack',
        recipient: data.apAnalyst || 'AP Team',
        channel: '#purchase-orders',
        message: `PO *${data.poNumber}* sent to ${data.vendorName}. Awaiting vendor acknowledgment.`,
      },
    ],
    vendor_registered: [
      {
        type: 'email',
        recipient: data.apEmail || 'ap@company.com',
        subject: `Vendor ${data.vendorName} Registration Complete`,
        message: `${data.vendorName} has completed onboarding. Ready to process invoices.`,
      },
      {
        type: 'slack',
        recipient: data.apAnalyst || 'AP Team',
        channel: '#vendor-management',
        message: `Vendor *${data.vendorName}* onboarding complete ✓. Invoice processing can begin.`,
      },
    ],
    invoice_matched: [
      {
        type: 'slack',
        recipient: data.apAnalyst || 'AP Team',
        channel: '#accounts-payable',
        message: `Invoice *${data.invoiceId}* — ${data.matchStatus === 'full_match' ? '✅ Full 3-way match. Approved for payment.' : '⚠️ Discrepancy found. Manual review required.'}`,
      },
      {
        type: 'email',
        recipient: data.vendorEmail || 'vendor@supplier.com',
        subject: `Invoice ${data.invoiceId} ${data.matchStatus === 'full_match' ? 'Approved' : 'Under Review'}`,
        message: data.matchStatus === 'full_match'
          ? `Your invoice has been matched and approved. Payment will be processed per agreed terms.`
          : `Your invoice requires manual review due to a discrepancy. Our team will contact you within 2 business days.`,
      },
    ],
  }

  return (templates[event] || []).map((t) => ({ ...t, id: id(), timestamp: now, read: false }))
}
