import { createContext, useContext, useReducer, useCallback } from 'react'
import {
  buildApprovalWorkflow, generateNotifications, isApprovalApproved,
  performInvoiceMatch, getOverallMatchStatus,
} from '../lib/logic'
import { generatePONumber } from '../lib/logic'
import { DEFAULT_COMPANY, DEMO_REQUISITION, DEMO_VENDOR } from '../lib/mockData'
import { trackEvent, Events } from '../lib/analytics'

const STEPS = ['Requisition', 'Approval', 'Purchase Order', 'Vendor Onboarding', 'Invoice Match']

const INITIAL_STATE = {
  persona: 'requester',
  currentStep: 0,
  completedSteps: [],
  company: DEFAULT_COMPANY,
  walkthroughMode: false,
  walkthroughIndex: 0,
  comparisonMode: false,
  companyConfigOpen: false,
  notificationPanelOpen: false,
  notifications: [],
  workflow: {
    requisition: {
      id: '',
      ...DEMO_REQUISITION,
      totalAmount: 0,
      status: 'draft',
      submittedAt: null,
    },
    approval: null,
    purchaseOrder: null,
    vendor: { ...DEMO_VENDOR, status: 'pending' },
    invoice: null,
  },
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_PERSONA':
      return { ...state, persona: action.payload }

    case 'SET_STEP':
      return { ...state, currentStep: action.payload }

    case 'ADVANCE_STEP': {
      const next = Math.min(state.currentStep + 1, STEPS.length - 1)
      const completed = state.completedSteps.includes(state.currentStep)
        ? state.completedSteps
        : [...state.completedSteps, state.currentStep]
      return { ...state, currentStep: next, completedSteps: completed }
    }

    case 'UPDATE_REQUISITION':
      return {
        ...state,
        workflow: {
          ...state.workflow,
          requisition: { ...state.workflow.requisition, ...action.payload },
        },
      }

    case 'SUBMIT_REQUISITION': {
      const req = state.workflow.requisition
      const total = req.quantity * req.unitPrice
      const reqId = `REQ-${String(Date.now()).slice(-6)}`
      const approval = buildApprovalWorkflow(total, state.company.approvalThreshold, state.company)
      const notifs = generateNotifications('requisition_submitted', {
        reqId,
        requesterName: req.requester,
        requesterEmail: req.requesterEmail,
        approverName: state.company.l1Approver,
        approverEmail: state.company.l1ApproverEmail,
        amount: total,
      })
      const completed = [...state.completedSteps, 0]
      return {
        ...state,
        currentStep: 1,
        completedSteps: [...new Set(completed)],
        notifications: [...notifs, ...state.notifications],
        workflow: {
          ...state.workflow,
          requisition: { ...req, id: reqId, totalAmount: total, status: 'submitted', submittedAt: new Date().toISOString() },
          approval,
        },
      }
    }

    case 'DECIDE_APPROVAL': {
      const { level, decision, comments } = action.payload
      const approval = { ...state.workflow.approval }
      approval[level] = {
        ...approval[level],
        status: decision,
        comments,
        decidedAt: new Date().toISOString(),
      }

      let newStep = state.currentStep
      let completedSteps = [...state.completedSteps]
      let newPO = state.workflow.purchaseOrder
      let newNotifs = [...state.notifications]

      const nowApproved = isApprovalApproved(approval)

      if (nowApproved) {
        const poNumber = generatePONumber(state.company.poPrefix, state.company.poCount + 1)
        newPO = {
          poNumber,
          requisitionId: state.workflow.requisition.id,
          status: 'draft',
          terms: 'Net 30',
          deliveryDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
          sentAt: null,
        }
        completedSteps = [...new Set([...completedSteps, 1])]
        newStep = 2
        const approvalNotifs = generateNotifications('requisition_approved', {
          reqId: state.workflow.requisition.id,
          requesterName: state.workflow.requisition.requester,
          requesterEmail: state.workflow.requisition.requesterEmail,
          poNumber,
        })
        newNotifs = [...approvalNotifs, ...newNotifs]
      }

      return {
        ...state,
        currentStep: newStep,
        completedSteps,
        notifications: newNotifs,
        company: nowApproved ? { ...state.company, poCount: state.company.poCount + 1 } : state.company,
        workflow: { ...state.workflow, approval, purchaseOrder: newPO },
      }
    }

    case 'SEND_PO': {
      const po = state.workflow.purchaseOrder
      const notifs = generateNotifications('po_sent', {
        poNumber: po.poNumber,
        vendorName: state.workflow.requisition.vendor,
        vendorEmail: state.workflow.requisition.vendorEmail,
        companyName: state.company.name,
        apAnalyst: state.company.apAnalyst,
      })
      const completed = [...new Set([...state.completedSteps, 2])]
      return {
        ...state,
        currentStep: 3,
        completedSteps: completed,
        notifications: [...notifs, ...state.notifications],
        workflow: {
          ...state.workflow,
          purchaseOrder: { ...po, status: 'sent', sentAt: new Date().toISOString() },
        },
      }
    }

    case 'UPDATE_VENDOR':
      return {
        ...state,
        workflow: {
          ...state.workflow,
          vendor: { ...state.workflow.vendor, ...action.payload },
        },
      }

    case 'SUBMIT_VENDOR': {
      const notifs = generateNotifications('vendor_registered', {
        vendorName: state.workflow.vendor.companyName,
        apEmail: state.company.apEmail,
        apAnalyst: state.company.apAnalyst,
      })
      const req = state.workflow.requisition
      const po = state.workflow.purchaseOrder
      const poItems = [{ description: req.itemDescription, quantity: req.quantity, unitPrice: req.unitPrice }]
      const invoiceItems = [{ description: req.itemDescription, quantity: req.quantity, unitPrice: req.unitPrice }]
      const matched = performInvoiceMatch(poItems, invoiceItems)
      const invoice = {
        invoiceNumber: `INV-${String(Date.now()).slice(-6)}`,
        poNumber: po.poNumber,
        invoiceDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        lineItems: matched,
        status: 'pending',
        matchStatus: null,
      }
      const completed = [...new Set([...state.completedSteps, 3])]
      return {
        ...state,
        currentStep: 4,
        completedSteps: completed,
        notifications: [...notifs, ...state.notifications],
        workflow: {
          ...state.workflow,
          vendor: { ...state.workflow.vendor, status: 'approved' },
          invoice,
        },
      }
    }

    case 'PROCESS_INVOICE_MATCH': {
      const { lineItems } = action.payload
      const matchStatus = getOverallMatchStatus(lineItems)
      const notifs = generateNotifications('invoice_matched', {
        invoiceId: state.workflow.invoice.invoiceNumber,
        matchStatus,
        vendorEmail: state.workflow.vendor.email,
        apAnalyst: state.company.apAnalyst,
      })
      const completed = [...new Set([...state.completedSteps, 4])]
      return {
        ...state,
        completedSteps: completed,
        notifications: [...notifs, ...state.notifications],
        workflow: {
          ...state.workflow,
          invoice: { ...state.workflow.invoice, lineItems, matchStatus, status: matchStatus === 'full_match' ? 'approved' : 'discrepancy' },
        },
      }
    }

    case 'UPDATE_INVOICE_ITEM': {
      const { index, field, value } = action.payload
      const items = state.workflow.invoice.lineItems.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
      return { ...state, workflow: { ...state.workflow, invoice: { ...state.workflow.invoice, lineItems: items } } }
    }

    case 'MARK_NOTIFICATION_READ': {
      const notifications = state.notifications.map((n) =>
        n.id === action.payload ? { ...n, read: true } : n
      )
      return { ...state, notifications }
    }

    case 'MARK_ALL_READ':
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) }

    case 'UPDATE_COMPANY':
      return { ...state, company: { ...state.company, ...action.payload } }

    case 'TOGGLE_WALKTHROUGH':
      return { ...state, walkthroughMode: !state.walkthroughMode, walkthroughIndex: 0 }

    case 'SET_WALKTHROUGH_INDEX':
      return { ...state, walkthroughIndex: action.payload }

    case 'TOGGLE_COMPARISON':
      return { ...state, comparisonMode: !state.comparisonMode }

    case 'SET_COMPANY_CONFIG_OPEN':
      return { ...state, companyConfigOpen: action.payload }

    case 'SET_NOTIFICATION_PANEL_OPEN':
      return { ...state, notificationPanelOpen: action.payload }

    case 'RESET':
      return { ...INITIAL_STATE, company: state.company }

    default:
      return state
  }
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE)

  const setPersona = useCallback((p) => {
    dispatch({ type: 'SET_PERSONA', payload: p })
    trackEvent(Events.PERSONA_SWITCHED, { persona: p })
  }, [])

  const goToStep = useCallback((step) => dispatch({ type: 'SET_STEP', payload: step }), [])

  const updateRequisition = useCallback((data) => dispatch({ type: 'UPDATE_REQUISITION', payload: data }), [])
  const submitRequisition = useCallback(() => {
    dispatch({ type: 'SUBMIT_REQUISITION' })
    trackEvent(Events.REQUISITION_SUBMITTED)
    trackEvent(Events.STEP_COMPLETED, { step: 'requisition' })
  }, [])

  const decideApproval = useCallback((level, decision, comments) => {
    dispatch({ type: 'DECIDE_APPROVAL', payload: { level, decision, comments } })
    trackEvent(Events.APPROVAL_DECIDED, { level, decision })
  }, [])

  const sendPO = useCallback(() => {
    dispatch({ type: 'SEND_PO' })
    trackEvent(Events.PO_SENT)
    trackEvent(Events.STEP_COMPLETED, { step: 'purchase_order' })
  }, [])

  const updateVendor = useCallback((data) => dispatch({ type: 'UPDATE_VENDOR', payload: data }), [])
  const submitVendor = useCallback(() => {
    dispatch({ type: 'SUBMIT_VENDOR' })
    trackEvent(Events.VENDOR_REGISTERED)
    trackEvent(Events.STEP_COMPLETED, { step: 'vendor_onboarding' })
  }, [])

  const processInvoiceMatch = useCallback((lineItems) => {
    dispatch({ type: 'PROCESS_INVOICE_MATCH', payload: { lineItems } })
    trackEvent(Events.INVOICE_MATCHED)
    trackEvent(Events.STEP_COMPLETED, { step: 'invoice_match' })
  }, [])

  const updateInvoiceItem = useCallback((index, field, value) =>
    dispatch({ type: 'UPDATE_INVOICE_ITEM', payload: { index, field, value } }), [])

  const markNotificationRead = useCallback((id) => dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id }), [])
  const markAllRead = useCallback(() => dispatch({ type: 'MARK_ALL_READ' }), [])
  const updateCompany = useCallback((data) => dispatch({ type: 'UPDATE_COMPANY', payload: data }), [])

  const toggleWalkthrough = useCallback(() => {
    if (!state.walkthroughMode) trackEvent(Events.WALKTHROUGH_STARTED)
    dispatch({ type: 'TOGGLE_WALKTHROUGH' })
  }, [state.walkthroughMode])

  const setWalkthroughIndex = useCallback((i) => dispatch({ type: 'SET_WALKTHROUGH_INDEX', payload: i }), [])

  const toggleComparison = useCallback(() => {
    dispatch({ type: 'TOGGLE_COMPARISON' })
    if (!state.comparisonMode) trackEvent(Events.COMPARISON_VIEWED)
  }, [state.comparisonMode])

  const setCompanyConfigOpen = useCallback((v) => dispatch({ type: 'SET_COMPANY_CONFIG_OPEN', payload: v }), [])
  const setNotificationPanelOpen = useCallback((v) => dispatch({ type: 'SET_NOTIFICATION_PANEL_OPEN', payload: v }), [])
  const reset = useCallback(() => dispatch({ type: 'RESET' }), [])

  const unreadCount = state.notifications.filter((n) => !n.read).length

  return (
    <AppContext.Provider value={{
      ...state,
      steps: STEPS,
      unreadCount,
      setPersona,
      goToStep,
      updateRequisition,
      submitRequisition,
      decideApproval,
      sendPO,
      updateVendor,
      submitVendor,
      processInvoiceMatch,
      updateInvoiceItem,
      markNotificationRead,
      markAllRead,
      updateCompany,
      toggleWalkthrough,
      setWalkthroughIndex,
      toggleComparison,
      setCompanyConfigOpen,
      setNotificationPanelOpen,
      reset,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
