export const DEFAULT_COMPANY = {
  name: 'Acme Corporation',
  approvalThreshold: 5000,
  poPrefix: 'PO',
  poCount: 42,
  l1Approver: 'Sarah Chen',
  l1ApproverEmail: 'sarah.chen@acme.com',
  l2Approver: 'Marcus Webb',
  l2ApproverEmail: 'marcus.webb@acme.com',
  apAnalyst: 'Jordan Park',
  apEmail: 'ap@acme.com',
}

export const DEMO_REQUISITION = {
  itemDescription: 'Enterprise Design Software Licenses',
  quantity: 10,
  unitPrice: 899,
  vendor: 'Creative Tools Inc.',
  vendorEmail: 'orders@creativetools.io',
  justification: 'Annual license renewal for the product design team. Required for Q1 deliverables.',
  requester: 'Alex Rivera',
  requesterEmail: 'alex.rivera@acme.com',
}

export const DEMO_VENDOR = {
  companyName: 'Creative Tools Inc.',
  contactName: 'Jamie Torres',
  email: 'jamie.torres@creativetools.io',
  phone: '+1 (555) 234-5678',
  address: '450 Market St, Suite 200, San Francisco, CA 94105',
  taxId: '84-1234567',
  bankName: 'Silicon Valley Bank',
  accountNumber: '****4892',
  routingNumber: '****1204',
  certifications: ['SOC 2 Type II', 'ISO 27001'],
}

export const COMPARISON_DATA = {
  current: {
    title: 'Current Manual Process',
    steps: [
      { label: 'Requester emails manager', time: '1–2 days', pain: 'Email chains lost, no audit trail' },
      { label: 'Manager forwards to finance', time: '1–3 days', pain: 'No SLA, finance often unaware' },
      { label: 'Finance requests vendor info via email', time: '3–5 days', pain: 'Vendor data scattered in inboxes' },
      { label: 'Manual PO creation in spreadsheet', time: '1 day', pain: 'Version control issues, errors' },
      { label: 'Invoice matched manually', time: '2–4 days', pain: 'High error rate, duplicate payments' },
    ],
    totalTime: '8–15 business days',
    errorRate: '12% invoice discrepancy rate',
    visibility: 'No real-time status',
    cost: '$38 avg cost per PO',
  },
  optimized: {
    title: 'With VendorSim',
    steps: [
      { label: 'Requisition submitted via form', time: '<5 min', win: 'Structured data, auto-routed' },
      { label: 'Auto-routed approval (threshold-aware)', time: '2–4 hours', win: 'Policy enforced automatically' },
      { label: 'PO generated from approved req', time: 'Instant', win: 'Zero manual data entry' },
      { label: 'Vendor onboards via structured form', time: '30 min', win: 'Centralized vendor registry' },
      { label: 'Automated 3-way invoice match', time: 'Instant', win: '<1% error rate with auto-flagging' },
    ],
    totalTime: '< 1 business day',
    errorRate: '<1% invoice discrepancy rate',
    visibility: 'Real-time status at every step',
    cost: '$8 avg cost per PO',
  },
}

export const WALKTHROUGH_STEPS = [
  {
    id: 'wt-0',
    screen: 0,
    targetSelector: '[data-wt="req-form"]',
    title: 'Step 1 — Create a Requisition',
    content: 'Fill in the purchase details: what you need, from which vendor, how many units, and the business justification.',
    position: 'right',
  },
  {
    id: 'wt-1',
    screen: 0,
    targetSelector: '[data-wt="req-submit"]',
    title: 'Submit for Approval',
    content: 'Submitting routes the request automatically. If the total exceeds the company threshold, a second-level approval is required.',
    position: 'top',
  },
  {
    id: 'wt-2',
    screen: 1,
    targetSelector: '[data-wt="approval-card"]',
    title: 'Step 2 — Review & Approve',
    content: 'Switch to the Approver persona and review the requisition. Approve, reject, or request changes with comments.',
    position: 'right',
  },
  {
    id: 'wt-3',
    screen: 2,
    targetSelector: '[data-wt="po-card"]',
    title: 'Step 3 — Purchase Order',
    content: 'A PO is auto-generated from the approved requisition. Review terms and send to the vendor.',
    position: 'right',
  },
  {
    id: 'wt-4',
    screen: 3,
    targetSelector: '[data-wt="vendor-form"]',
    title: 'Step 4 — Vendor Onboarding',
    content: 'The vendor completes their profile: banking details, tax ID, and certifications. Data is stored centrally.',
    position: 'right',
  },
  {
    id: 'wt-5',
    screen: 4,
    targetSelector: '[data-wt="invoice-table"]',
    title: 'Step 5 — Invoice Match',
    content: 'The system performs a 3-way match: PO vs. goods receipt vs. invoice. Discrepancies are flagged automatically.',
    position: 'top',
  },
]
