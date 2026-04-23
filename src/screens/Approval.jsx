import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Button, Card, CardHeader, CardContent, CardFooter, Textarea, Badge, EmptyState } from '../components/ui'
import { formatCurrency, formatDate, statusColor, statusLabel } from '../lib/utils'
import { canPerformAction, requiresSecondApproval } from '../lib/logic'
import { CheckCircle2, XCircle, MessageSquare, Clock, AlertTriangle, ChevronRight } from 'lucide-react'

export default function Approval() {
  const { workflow, company, persona, decideApproval } = useApp()
  const { requisition, approval } = workflow
  const [comments, setComments] = useState({ level1: '', level2: '' })
  const [showComments, setShowComments] = useState({ level1: false, level2: false })

  const canApprove = canPerformAction(persona, 'approveRequisition')

  if (!requisition || requisition.status === 'draft') {
    return (
      <EmptyState
        icon="📋"
        title="No pending approvals"
        description="Submit a requisition first to see the approval workflow in action."
      />
    )
  }

  const total = requisition.totalAmount || 0
  const needsL2 = requiresSecondApproval(total, company.approvalThreshold)

  function decide(level, decision) {
    decideApproval(level, decision, comments[level])
    setComments((prev) => ({ ...prev, [level]: '' }))
    setShowComments((prev) => ({ ...prev, [level]: false }))
  }

  const l1 = approval?.level1
  const l2 = approval?.level2

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Approval Workflow</h1>
        <p className="text-sm text-gray-500 mt-1">Review and decide on the pending purchase requisition.</p>
      </div>

      {!canApprove && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            Switch to <strong>Approver</strong> or <strong>AP Analyst</strong> persona to take approval actions.
          </p>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Requisition {requisition.id}</h2>
            <Badge variant={statusColor(requisition.status)}>{statusLabel(requisition.status)}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <Detail label="Requester" value={requisition.requester} />
            <Detail label="Total Amount" value={<span className="font-semibold text-lg">{formatCurrency(total)}</span>} />
            <Detail label="Item" value={requisition.itemDescription} span />
            <Detail label="Vendor" value={requisition.vendor} />
            <Detail label="Qty × Price" value={`${requisition.quantity} × ${formatCurrency(requisition.unitPrice)}`} />
            <Detail label="Submitted" value={formatDate(requisition.submittedAt)} />
            <Detail label="Justification" value={requisition.justification} span />
          </dl>

          {needsL2 && (
            <div className="mt-4 flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              <AlertTriangle size={12} />
              Amount exceeds {formatCurrency(company.approvalThreshold)} threshold — requires both Level 1 and Level 2 approval
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4" data-wt="approval-card">
        <ApprovalLevel
          level="level1"
          levelNum={1}
          approverName={company.l1Approver}
          data={l1}
          comments={comments.level1}
          showComments={showComments.level1}
          canApprove={canApprove}
          onToggleComments={() => setShowComments((p) => ({ ...p, level1: !p.level1 }))}
          onCommentChange={(v) => setComments((p) => ({ ...p, level1: v }))}
          onDecide={(d) => decide('level1', d)}
          blocked={false}
        />

        {needsL2 && (
          <ApprovalLevel
            level="level2"
            levelNum={2}
            approverName={company.l2Approver}
            data={l2}
            comments={comments.level2}
            showComments={showComments.level2}
            canApprove={canApprove}
            onToggleComments={() => setShowComments((p) => ({ ...p, level2: !p.level2 }))}
            onCommentChange={(v) => setComments((p) => ({ ...p, level2: v }))}
            onDecide={(d) => decide('level2', d)}
            blocked={l1?.status !== 'approved'}
          />
        )}
      </div>

      {approval && isFullyApproved(approval) && (
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg p-4">
          <CheckCircle2 size={20} className="text-green-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-green-900">Requisition fully approved</p>
            <p className="text-xs text-green-700 mt-0.5">Purchase Order generated. Proceed to the PO step.</p>
          </div>
          <ChevronRight size={16} className="text-green-600 ml-auto" />
        </div>
      )}
    </div>
  )
}

function ApprovalLevel({ level, levelNum, approverName, data, comments, showComments, canApprove, onToggleComments, onCommentChange, onDecide, blocked }) {
  const isDone = data?.status === 'approved' || data?.status === 'rejected'
  const isPending = data?.status === 'pending'

  return (
    <Card className={blocked ? 'opacity-60' : ''}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded">Level {levelNum}</span>
            <span className="text-sm font-medium text-gray-900">{approverName}</span>
          </div>
          {data && (
            <Badge variant={statusColor(data.status)}>{statusLabel(data.status)}</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {blocked && (
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
            <Clock size={14} />
            Waiting for Level 1 approval before this step unlocks
          </div>
        )}

        {isDone && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {data.status === 'approved'
                ? <CheckCircle2 size={16} className="text-green-600" />
                : <XCircle size={16} className="text-red-500" />
              }
              <span className="text-sm text-gray-700">
                {data.status === 'approved' ? 'Approved' : 'Rejected'} on {formatDate(data.decidedAt)}
              </span>
            </div>
            {data.comments && (
              <div className="bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-700 border border-gray-200">
                <span className="text-xs text-gray-500 font-medium block mb-0.5">Comments</span>
                {data.comments}
              </div>
            )}
          </div>
        )}

        {isPending && !blocked && canApprove && (
          <div className="space-y-3">
            <button
              onClick={onToggleComments}
              className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900"
            >
              <MessageSquare size={13} />
              {showComments ? 'Hide comments' : 'Add comments (optional)'}
            </button>
            {showComments && (
              <Textarea
                rows={2}
                value={comments}
                onChange={(e) => onCommentChange(e.target.value)}
                placeholder="Add approval comments or conditions..."
              />
            )}
          </div>
        )}

        {isPending && !blocked && !canApprove && (
          <p className="text-sm text-gray-500 flex items-center gap-1.5">
            <Clock size={13} /> Awaiting decision from {approverName}
          </p>
        )}
      </CardContent>

      {isPending && !blocked && canApprove && (
        <CardFooter className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => onDecide('rejected')}>
            <XCircle size={14} /> Reject
          </Button>
          <Button variant="success" onClick={() => onDecide('approved')}>
            <CheckCircle2 size={14} /> Approve
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}

function isFullyApproved(approval) {
  if (approval.level1.status !== 'approved') return false
  if (approval.level2.required) return approval.level2.status === 'approved'
  return true
}

function Detail({ label, value, span }) {
  return (
    <div className={span ? 'col-span-2' : ''}>
      <dt className="text-xs text-gray-500 mb-0.5">{label}</dt>
      <dd className="text-gray-900">{value || '—'}</dd>
    </div>
  )
}
