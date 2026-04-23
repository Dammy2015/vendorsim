import {
  calculateTotalAmount,
  requiresSecondApproval,
  generatePONumber,
  canPerformAction,
  getPersonaPermissions,
  performInvoiceMatch,
  getOverallMatchStatus,
  buildApprovalWorkflow,
  isApprovalComplete,
  isApprovalApproved,
  generateNotifications,
} from '../lib/logic'

// ─── calculateTotalAmount ─────────────────────────────────────────────────────

describe('calculateTotalAmount', () => {
  it('sums qty × unitPrice across multiple items', () => {
    expect(calculateTotalAmount([
      { quantity: 2, unitPrice: 100 },
      { quantity: 5, unitPrice: 50 },
    ])).toBe(450)
  })

  it('returns 0 for empty array', () => {
    expect(calculateTotalAmount([])).toBe(0)
  })

  it('handles single item', () => {
    expect(calculateTotalAmount([{ quantity: 10, unitPrice: 899 }])).toBe(8990)
  })

  it('handles fractional prices', () => {
    expect(calculateTotalAmount([{ quantity: 3, unitPrice: 9.99 }])).toBeCloseTo(29.97)
  })
})

// ─── requiresSecondApproval ───────────────────────────────────────────────────

describe('requiresSecondApproval', () => {
  it('returns false when amount equals threshold', () => {
    expect(requiresSecondApproval(5000, 5000)).toBe(false)
  })

  it('returns true when amount exceeds threshold by $1', () => {
    expect(requiresSecondApproval(5001, 5000)).toBe(true)
  })

  it('returns false when amount is below threshold', () => {
    expect(requiresSecondApproval(4999, 5000)).toBe(false)
  })

  it('returns true for very large amounts', () => {
    expect(requiresSecondApproval(100000, 5000)).toBe(true)
  })

  it('returns false for zero amount', () => {
    expect(requiresSecondApproval(0, 5000)).toBe(false)
  })
})

// ─── generatePONumber ─────────────────────────────────────────────────────────

describe('generatePONumber', () => {
  const year = new Date().getFullYear()

  it('uses correct format PREFIX-YEAR-SEQ', () => {
    expect(generatePONumber('PO', 1)).toBe(`PO-${year}-001`)
  })

  it('zero-pads sequence to 3 digits', () => {
    expect(generatePONumber('PO', 7)).toBe(`PO-${year}-007`)
    expect(generatePONumber('PO', 42)).toBe(`PO-${year}-042`)
    expect(generatePONumber('PO', 100)).toBe(`PO-${year}-100`)
  })

  it('respects custom prefix', () => {
    expect(generatePONumber('ACME', 1)).toBe(`ACME-${year}-001`)
  })

  it('handles large sequence numbers', () => {
    expect(generatePONumber('PO', 999)).toBe(`PO-${year}-999`)
    expect(generatePONumber('PO', 1000)).toBe(`PO-${year}-1000`)
  })
})

// ─── canPerformAction ─────────────────────────────────────────────────────────

describe('canPerformAction', () => {
  describe('requester persona', () => {
    it('can submitRequisition', () => {
      expect(canPerformAction('requester', 'submitRequisition')).toBe(true)
    })

    it('cannot approveRequisition', () => {
      expect(canPerformAction('requester', 'approveRequisition')).toBe(false)
    })

    it('cannot processPO', () => {
      expect(canPerformAction('requester', 'processPO')).toBe(false)
    })

    it('cannot matchInvoice', () => {
      expect(canPerformAction('requester', 'matchInvoice')).toBe(false)
    })

    it('can exportPDF', () => {
      expect(canPerformAction('requester', 'exportPDF')).toBe(true)
    })
  })

  describe('approver persona', () => {
    it('can approveRequisition', () => {
      expect(canPerformAction('approver', 'approveRequisition')).toBe(true)
    })

    it('can rejectRequisition', () => {
      expect(canPerformAction('approver', 'rejectRequisition')).toBe(true)
    })

    it('can requestChanges', () => {
      expect(canPerformAction('approver', 'requestChanges')).toBe(true)
    })

    it('cannot submitRequisition', () => {
      expect(canPerformAction('approver', 'submitRequisition')).toBe(false)
    })

    it('cannot processPO', () => {
      expect(canPerformAction('approver', 'processPO')).toBe(false)
    })
  })

  describe('ap_analyst persona', () => {
    it('can do everything', () => {
      const actions = ['submitRequisition', 'approveRequisition', 'processPO', 'matchInvoice', 'manageVendors', 'exportPDF']
      actions.forEach((a) => expect(canPerformAction('ap_analyst', a)).toBe(true))
    })
  })

  it('returns false for unknown persona', () => {
    expect(canPerformAction('unknown', 'submitRequisition')).toBe(false)
  })

  it('returns false for unknown action', () => {
    expect(canPerformAction('requester', 'deleteEverything')).toBe(false)
  })
})

// ─── getPersonaPermissions ────────────────────────────────────────────────────

describe('getPersonaPermissions', () => {
  it('returns array for valid persona', () => {
    expect(Array.isArray(getPersonaPermissions('requester'))).toBe(true)
  })

  it('returns empty array for unknown persona', () => {
    expect(getPersonaPermissions('ghost')).toEqual([])
  })

  it('ap_analyst has more permissions than requester', () => {
    const req = getPersonaPermissions('requester')
    const ap = getPersonaPermissions('ap_analyst')
    expect(ap.length).toBeGreaterThan(req.length)
  })
})

// ─── performInvoiceMatch ──────────────────────────────────────────────────────

describe('performInvoiceMatch', () => {
  const poItems = [
    { description: 'Software Licenses', quantity: 10, unitPrice: 500 },
  ]

  it('returns matched status when qty and price match exactly', () => {
    const invoice = [{ description: 'Software Licenses', quantity: 10, unitPrice: 500 }]
    const result = performInvoiceMatch(poItems, invoice)
    expect(result[0].matchStatus).toBe('matched')
    expect(result[0].discrepancy).toBeNull()
  })

  it('detects quantity mismatch', () => {
    const invoice = [{ description: 'Software Licenses', quantity: 11, unitPrice: 500 }]
    const result = performInvoiceMatch(poItems, invoice)
    expect(result[0].matchStatus).toBe('discrepancy')
    expect(result[0].discrepancy.reason).toMatch(/quantity/i)
  })

  it('detects price mismatch', () => {
    const invoice = [{ description: 'Software Licenses', quantity: 10, unitPrice: 499 }]
    const result = performInvoiceMatch(poItems, invoice)
    expect(result[0].matchStatus).toBe('discrepancy')
    expect(result[0].discrepancy.reason).toMatch(/price/i)
  })

  it('detects both qty and price mismatch', () => {
    const invoice = [{ description: 'Software Licenses', quantity: 8, unitPrice: 450 }]
    const result = performInvoiceMatch(poItems, invoice)
    expect(result[0].matchStatus).toBe('discrepancy')
    expect(result[0].discrepancy.reason).toMatch(/quantity and price/i)
  })

  it('returns no_match for items not on PO', () => {
    const invoice = [{ description: 'Hardware Cables', quantity: 5, unitPrice: 20 }]
    const result = performInvoiceMatch(poItems, invoice)
    expect(result[0].matchStatus).toBe('no_match')
  })

  it('tolerates float precision within 0.01', () => {
    const invoice = [{ description: 'Software Licenses', quantity: 10, unitPrice: 500.009 }]
    const result = performInvoiceMatch(poItems, invoice)
    expect(result[0].matchStatus).toBe('matched')
  })
})

// ─── getOverallMatchStatus ────────────────────────────────────────────────────

describe('getOverallMatchStatus', () => {
  it('full_match when all items matched', () => {
    expect(getOverallMatchStatus([
      { matchStatus: 'matched' },
      { matchStatus: 'matched' },
    ])).toBe('full_match')
  })

  it('missing_items when any item has no_match', () => {
    expect(getOverallMatchStatus([
      { matchStatus: 'matched' },
      { matchStatus: 'no_match' },
    ])).toBe('missing_items')
  })

  it('partial_match when some items have discrepancy', () => {
    expect(getOverallMatchStatus([
      { matchStatus: 'matched' },
      { matchStatus: 'discrepancy' },
    ])).toBe('partial_match')
  })

  it('no_items for empty array', () => {
    expect(getOverallMatchStatus([])).toBe('no_items')
  })
})

// ─── buildApprovalWorkflow ────────────────────────────────────────────────────

describe('buildApprovalWorkflow', () => {
  const company = { l1Approver: 'Alice', l2Approver: 'Bob' }

  it('level1 always required', () => {
    const wf = buildApprovalWorkflow(1000, 5000, company)
    expect(wf.level1.required).toBe(true)
    expect(wf.level1.status).toBe('pending')
  })

  it('level2 not required when under threshold', () => {
    const wf = buildApprovalWorkflow(4999, 5000, company)
    expect(wf.level2.required).toBe(false)
    expect(wf.level2.status).toBe('not_required')
  })

  it('level2 required when over threshold', () => {
    const wf = buildApprovalWorkflow(5001, 5000, company)
    expect(wf.level2.required).toBe(true)
    expect(wf.level2.status).toBe('pending')
  })
})

// ─── isApprovalComplete / isApprovalApproved ──────────────────────────────────

describe('isApprovalComplete', () => {
  it('false when level1 still pending', () => {
    expect(isApprovalComplete({
      level1: { status: 'pending' },
      level2: { required: false },
    })).toBe(false)
  })

  it('true when level1 approved and no level2 required', () => {
    expect(isApprovalComplete({
      level1: { status: 'approved' },
      level2: { required: false },
    })).toBe(true)
  })

  it('true when level1 rejected (short-circuit)', () => {
    expect(isApprovalComplete({
      level1: { status: 'rejected' },
      level2: { required: true },
    })).toBe(true)
  })

  it('false when level1 approved but level2 required and pending', () => {
    expect(isApprovalComplete({
      level1: { status: 'approved' },
      level2: { required: true, status: 'pending' },
    })).toBe(false)
  })

  it('true when both levels approved', () => {
    expect(isApprovalComplete({
      level1: { status: 'approved' },
      level2: { required: true, status: 'approved' },
    })).toBe(true)
  })
})

describe('isApprovalApproved', () => {
  it('false when level1 rejected', () => {
    expect(isApprovalApproved({
      level1: { status: 'rejected' },
      level2: { required: false },
    })).toBe(false)
  })

  it('true when level1 approved, no level2', () => {
    expect(isApprovalApproved({
      level1: { status: 'approved' },
      level2: { required: false },
    })).toBe(true)
  })

  it('false when level1 approved but level2 pending', () => {
    expect(isApprovalApproved({
      level1: { status: 'approved' },
      level2: { required: true, status: 'pending' },
    })).toBe(false)
  })

  it('true when both levels approved', () => {
    expect(isApprovalApproved({
      level1: { status: 'approved' },
      level2: { required: true, status: 'approved' },
    })).toBe(true)
  })
})

// ─── generateNotifications ────────────────────────────────────────────────────

describe('generateNotifications', () => {
  it('generates 2 notifications for requisition_submitted', () => {
    const notifs = generateNotifications('requisition_submitted', {
      reqId: 'REQ-001', requesterName: 'Alice', approverName: 'Bob',
      approverEmail: 'bob@co.com', amount: 5000,
    })
    expect(notifs).toHaveLength(2)
    expect(notifs.some((n) => n.type === 'slack')).toBe(true)
    expect(notifs.some((n) => n.type === 'email')).toBe(true)
  })

  it('each notification has required fields', () => {
    const notifs = generateNotifications('po_sent', {
      poNumber: 'PO-001', vendorName: 'ACME', companyName: 'Corp',
    })
    notifs.forEach((n) => {
      expect(n).toHaveProperty('id')
      expect(n).toHaveProperty('timestamp')
      expect(n).toHaveProperty('read', false)
      expect(n).toHaveProperty('message')
    })
  })

  it('returns empty array for unknown event', () => {
    expect(generateNotifications('unknown_event', {})).toEqual([])
  })

  it('generates notifications for all event types', () => {
    const events = ['requisition_submitted', 'requisition_approved', 'po_sent', 'vendor_registered', 'invoice_matched']
    events.forEach((event) => {
      const notifs = generateNotifications(event, { matchStatus: 'full_match' })
      expect(notifs.length).toBeGreaterThan(0)
    })
  })
})
