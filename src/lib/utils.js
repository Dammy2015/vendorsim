import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(dateStr))
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(new Date(dateStr))
}

export function statusColor(status) {
  const map = {
    draft: 'gray',
    submitted: 'blue',
    pending: 'amber',
    approved: 'green',
    rejected: 'red',
    sent: 'indigo',
    acknowledged: 'purple',
    matched: 'green',
    discrepancy: 'red',
    full_match: 'green',
    partial_match: 'amber',
    missing_items: 'red',
    no_match: 'red',
    not_required: 'gray',
  }
  return map[status] || 'gray'
}

export function statusLabel(status) {
  const map = {
    draft: 'Draft',
    submitted: 'Submitted',
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    sent: 'Sent',
    acknowledged: 'Acknowledged',
    matched: 'Matched',
    discrepancy: 'Discrepancy',
    full_match: 'Full Match',
    partial_match: 'Partial Match',
    missing_items: 'Missing Items',
    no_match: 'No Match',
    not_required: 'N/A',
  }
  return map[status] || status
}
