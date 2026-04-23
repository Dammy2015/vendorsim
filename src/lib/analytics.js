const SITE_ID = import.meta.env.VITE_PLAUSIBLE_SITE_ID

export const Events = {
  STEP_COMPLETED: 'step_completed',
  PERSONA_SWITCHED: 'persona_switched',
  PDF_EXPORTED: 'pdf_exported',
  WALKTHROUGH_STARTED: 'walkthrough_started',
  WALKTHROUGH_COMPLETED: 'walkthrough_completed',
  COMPARISON_VIEWED: 'comparison_viewed',
  REQUISITION_SUBMITTED: 'requisition_submitted',
  APPROVAL_DECIDED: 'approval_decided',
  PO_SENT: 'po_sent',
  VENDOR_REGISTERED: 'vendor_registered',
  INVOICE_MATCHED: 'invoice_matched',
}

export function trackEvent(eventName, props = {}) {
  if (typeof window !== 'undefined' && window.plausible && SITE_ID) {
    window.plausible(eventName, { props })
  }
}

export function injectPlausible() {
  if (!SITE_ID || typeof document === 'undefined') return
  if (document.querySelector('script[data-domain]')) return
  const script = document.createElement('script')
  script.defer = true
  script.setAttribute('data-domain', SITE_ID)
  script.src = 'https://plausible.io/js/plausible.js'
  document.head.appendChild(script)
}
