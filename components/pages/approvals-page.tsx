'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { getBucketColor, getRiskColor } from '@/lib/mock-data'
import {
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  FileText,
  Users,
  GitBranch,
  AlertTriangle,
  MessageSquare,
  Calendar,
  User,
  ArrowRight,
  History,
  CheckCheck,
} from 'lucide-react'
import { format } from 'date-fns'

export function ApprovalsPage() {
  const [approvals, setApprovals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedApproval, setSelectedApproval] = useState<any | null>(null)
  const [comment, setComment] = useState('')
  const [activeTab, setActiveTab] = useState('pending')
  const [actioning, setActioning] = useState(false)

  const fetchApprovals = useCallback(async () => {
    setLoading(true)
    try {
      const [pending, history] = await Promise.all([
        fetch('/api/approvals?status=pending',  { cache: 'no-store' }).then(r => r.json()),
        fetch('/api/approvals?status=approved', { cache: 'no-store' }).then(r => r.json()),
      ])
      const all = [
        ...(pending || []).map((a: any) => ({
          ...a,
          requestedAt: new Date(a.requested_at),
          requestedBy: a.requested_by,
          entityName: a.entity_name,
          entityId: a.entity_id,
          approvedBy: a.approved_by,
          approvedAt: a.approved_at ? new Date(a.approved_at) : undefined,
        })),
        ...(history || []).map((a: any) => ({
          ...a,
          requestedAt: new Date(a.requested_at),
          requestedBy: a.requested_by,
          entityName: a.entity_name,
          entityId: a.entity_id,
          approvedBy: a.approved_by,
          approvedAt: a.approved_at ? new Date(a.approved_at) : undefined,
        })),
      ]
      setApprovals(all)
    } catch (e) {
      console.error('Approvals fetch error:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchApprovals() }, [fetchApprovals])

  const pendingApprovals   = approvals.filter((a) => a.status === 'pending')
  const processedApprovals = approvals.filter((a) => a.status !== 'pending')

  const handleApprove = async () => {
    if (!selectedApproval) return
    setActioning(true)
    await fetch('/api/approvals', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: selectedApproval.id, action: 'approve', approved_by: 'USR001', comments: comment }),
    })
    await fetchApprovals()
    setActioning(false)
    setSelectedApproval(null)
    setComment('')
  }

  const handleReject = async () => {
    if (!selectedApproval) return
    setActioning(true)
    await fetch('/api/approvals', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: selectedApproval.id, action: 'reject', approved_by: 'USR001', comments: comment }),
    })
    await fetchApprovals()
    setActioning(false)
    setSelectedApproval(null)
    setComment('')
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'strategy':
        return <GitBranch className="h-5 w-5 text-purple-500" />
      case 'user':
        return <Users className="h-5 w-5 text-sky-500" />
      case 'allocation':
        return <FileText className="h-5 w-5 text-amber-500" />
      default:
        return <FileText className="h-5 w-5" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'strategy':
        return 'bg-purple-500/10 text-purple-600 border-purple-500/20'
      case 'user':
        return 'bg-sky-500/10 text-sky-600 border-sky-500/20'
      case 'allocation':
        return 'bg-amber-500/10 text-amber-600 border-amber-500/20'
      default:
        return 'bg-slate-500/10 text-slate-600 border-slate-500/20'
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20">
            <Clock className="mr-1 h-3 w-3" />
            Pending
          </Badge>
        )
      case 'approved':
        return (
          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
            <CheckCircle className="mr-1 h-3 w-3" />
            Approved
          </Badge>
        )
      case 'rejected':
        return (
          <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20">
            <XCircle className="mr-1 h-3 w-3" />
            Rejected
          </Badge>
        )
      default:
        return null
    }
  }

  const getRequestedByName = (name: string) => name || 'Unknown'
  const getStrategyDetails  = (_id: string)  => null

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Approval Workflow</h1>
          <p className="text-sm text-muted-foreground">
            Review and approve pending requests - Maker Checker process
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20 px-3 py-1.5">
            <AlertTriangle className="mr-2 h-4 w-4" />
            {pendingApprovals.length} Pending Approvals
          </Badge>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-amber-500/10 p-2.5">
              <Clock className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold text-foreground">{pendingApprovals.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-emerald-500/10 p-2.5">
              <CheckCircle className="h-5 w-5 text-emerald-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Approved Today</p>
              <p className="text-2xl font-bold text-foreground">
                {approvals.filter((a) => a.status === 'approved').length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-red-500/10 p-2.5">
              <XCircle className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Rejected</p>
              <p className="text-2xl font-bold text-foreground">
                {approvals.filter((a) => a.status === 'rejected').length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-sky-500/10 p-2.5">
              <CheckCheck className="h-5 w-5 text-sky-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Processed</p>
              <p className="text-2xl font-bold text-foreground">{processedApprovals.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Approval Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="pending" className="relative">
            Pending
            {pendingApprovals.length > 0 && (
              <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-xs text-white">
                {pendingApprovals.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          {pendingApprovals.length > 0 ? (
            <div className="grid gap-4">
              {pendingApprovals.map((approval) => {
                const strategy = approval.type === 'strategy' ? getStrategyDetails(approval.entityId) : null

                return (
                  <Card key={approval.id} className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="flex flex-col lg:flex-row">
                        {/* Left Section - Request Info */}
                        <div className="flex-1 p-6">
                          <div className="flex items-start gap-4">
                            <div className="rounded-lg bg-muted p-3">{getTypeIcon(approval.type)}</div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-foreground">{approval.entityName}</h3>
                                <Badge variant="outline" className={getTypeColor(approval.type)}>
                                  {approval.type.charAt(0).toUpperCase() + approval.type.slice(1)}
                                </Badge>
                              </div>
                              <p className="mt-1 text-sm text-muted-foreground">
                                Request ID: {approval.id}
                              </p>

                              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                                <div className="flex items-center gap-2">
                                  <User className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-muted-foreground">Requested by:</span>
                                  <span className="font-medium">{getRequestedByName(approval.requestedBy)}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-muted-foreground">
                                    {format(approval.requestedAt, 'dd MMM yyyy HH:mm')}
                                  </span>
                                </div>
                              </div>

                              {/* Strategy Details */}
                              {strategy && (
                                <div className="mt-4 rounded-lg border border-border bg-muted/50 p-4">
                                  <p className="text-sm font-medium text-foreground">Strategy Details</p>
                                  <p className="mt-1 text-xs text-muted-foreground">{strategy.description}</p>
                                  <div className="mt-3 flex items-center gap-2">
                                    <Badge variant="outline" className={getBucketColor(strategy.bucket)}>
                                      {strategy.bucket} DPD
                                    </Badge>
                                    <Badge variant="outline" className={getRiskColor(strategy.riskCategory)}>
                                      {strategy.riskCategory}
                                    </Badge>
                                    <span className="text-xs text-muted-foreground">
                                      {strategy.steps.length} workflow steps
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Right Section - Actions */}
                        <div className="flex flex-col items-center justify-center gap-3 border-t border-border bg-muted/30 p-6 lg:w-64 lg:border-l lg:border-t-0">
                          {getStatusBadge(approval.status)}
                          <div className="flex gap-2 mt-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedApproval(approval)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              Review
                            </Button>
                          </div>
                          <div className="flex gap-2 mt-2">
                            <Button
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700"
                              onClick={() => {
                                setSelectedApproval(approval)
                                setTimeout(() => handleApprove(), 100)
                              }}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Approve
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => {
                                setSelectedApproval(approval)
                              }}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <CheckCheck className="h-16 w-16 text-emerald-500/50" />
                <p className="mt-4 text-lg font-medium text-foreground">All Caught Up!</p>
                <p className="mt-1 text-sm text-muted-foreground">No pending approvals at the moment</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          {processedApprovals.length > 0 ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">Approval History</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Request
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Type
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Requested By
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Status
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Processed
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {processedApprovals.map((approval) => (
                        <tr key={approval.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="rounded-lg bg-muted p-2">{getTypeIcon(approval.type)}</div>
                              <div>
                                <p className="font-medium text-foreground">{approval.entityName}</p>
                                <p className="text-xs text-muted-foreground">{approval.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className={getTypeColor(approval.type)}>
                              {approval.type}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-sm text-foreground">
                              {getRequestedByName(approval.requestedBy)}
                            </p>
                          </td>
                          <td className="px-4 py-3">{getStatusBadge(approval.status)}</td>
                          <td className="px-4 py-3">
                            {approval.approvedAt && (
                              <p className="text-sm text-muted-foreground">
                                {format(approval.approvedAt, 'dd MMM yyyy HH:mm')}
                              </p>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <History className="h-16 w-16 text-muted-foreground/50" />
                <p className="mt-4 text-lg font-medium text-foreground">No History Yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Processed approvals will appear here
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Review Dialog */}
      <Dialog open={!!selectedApproval} onOpenChange={() => setSelectedApproval(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Review Request</DialogTitle>
            <DialogDescription>
              Review the details and provide your decision with comments.
            </DialogDescription>
          </DialogHeader>

          {selectedApproval && (
            <div className="space-y-4 py-4">
              <div className="rounded-lg border border-border p-4">
                <div className="flex items-center gap-3">
                  {getTypeIcon(selectedApproval.type)}
                  <div>
                    <p className="font-medium text-foreground">{selectedApproval.entityName}</p>
                    <p className="text-xs text-muted-foreground">{selectedApproval.id}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground">Requested By</p>
                  <p className="font-medium">{getRequestedByName(selectedApproval.requestedBy)}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-muted-foreground">Requested On</p>
                  <p className="font-medium">
                    {format(selectedApproval.requestedAt, 'dd MMM yyyy')}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Comments (Optional)</label>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add any comments or notes about your decision..."
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setSelectedApproval(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReject}>
              <XCircle className="mr-2 h-4 w-4" />
              Reject
            </Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={handleApprove}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
