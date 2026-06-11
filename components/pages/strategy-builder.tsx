'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { getBucketColor, getRiskColor } from '@/lib/mock-data'
import type { Strategy, StrategyStep, DPDBucket, RiskCategory, CommunicationChannel } from '@/lib/types'
import {
  Plus,
  Edit,
  Trash2,
  Copy,
  Eye,
  Play,
  Pause,
  GripVertical,
  MessageSquare,
  Mail,
  Phone,
  Bot,
  MapPin,
  Send,
  Clock,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  FileText,
  Settings,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

const channelOptions: { value: CommunicationChannel; label: string; icon: React.ReactNode; color: string }[] = [
  { value: 'sms', label: 'SMS', icon: <MessageSquare className="h-4 w-4" />, color: 'text-sky-500' },
  { value: 'whatsapp', label: 'WhatsApp', icon: <MessageSquare className="h-4 w-4" />, color: 'text-emerald-500' },
  { value: 'email', label: 'Email', icon: <Mail className="h-4 w-4" />, color: 'text-purple-500' },
  { value: 'ai_call', label: 'AI Call', icon: <Bot className="h-4 w-4" />, color: 'text-amber-500' },
  { value: 'manual_call', label: 'Manual Call', icon: <Phone className="h-4 w-4" />, color: 'text-blue-500' },
  { value: 'field_visit', label: 'Field Visit', icon: <MapPin className="h-4 w-4" />, color: 'text-orange-500' },
]

const bucketOptions: DPDBucket[] = ['current', '1-30', '31-60', '61-90', '90+']
const riskOptions: RiskCategory[] = ['low', 'medium', 'high', 'critical']

function SortableStep({ step, onEdit, onDelete }: { step: StrategyStep; onEdit: () => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: step.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const channel = channelOptions.find((c) => c.value === step.channel)

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-shadow hover:shadow-md"
    >
      <button {...attributes} {...listeners} className="cursor-grab text-muted-foreground hover:text-foreground">
        <GripVertical className="h-5 w-5" />
      </button>

      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
        {step.order}
      </div>

      <div className={`rounded-lg bg-muted p-2 ${channel?.color}`}>{channel?.icon}</div>

      <div className="flex-1">
        <p className="font-medium text-foreground">{channel?.label}</p>
        <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Day {step.delayDays}
          </span>
          <span className="flex items-center gap-1">
            <RotateCcw className="h-3 w-3" />
            {step.retryCount} retries
          </span>
          {step.escalateOnFailure && (
            <Badge variant="outline" className="text-xs bg-amber-500/10 text-amber-600 border-amber-500/20">
              Escalate
            </Badge>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" onClick={onEdit}>
          <Edit className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onDelete} className="text-destructive">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

export function StrategyBuilder() {
  const [strategies, setStrategies] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedStrategy, setSelectedStrategy] = useState<any | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isEditingStep, setIsEditingStep] = useState(false)
  const [editingStep, setEditingStep] = useState<any | null>(null)
  const [expandedStrategy, setExpandedStrategy] = useState<string | null>(null)

  const fetchStrategies = useCallback(async () => {
    setLoading(true)
    try {
      const res  = await fetch('/api/strategies', { cache: 'no-store' })
      const data = await res.json()
      const rows = (data || []).map((s: any) => ({
        ...s,
        riskCategory: s.risk_category,
        createdBy:    s.created_by,
        createdAt:    new Date(s.created_at),
        steps:        s.steps || [],
      }))
      setStrategies(rows)
    } catch (e) {
      console.error('Strategies fetch error:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchStrategies() }, [fetchStrategies])

  // Form state for new/edit strategy
  const [strategyForm, setStrategyForm] = useState({
    name: '',
    description: '',
    bucket: '1-30' as DPDBucket,
    riskCategory: 'low' as RiskCategory,
  })

  // Form state for step
  const [stepForm, setStepForm] = useState({
    channel: 'sms' as CommunicationChannel,
    delayDays: 0,
    retryCount: 2,
    escalateOnFailure: false,
  })

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    if (!selectedStrategy) return

    const { active, over } = event
    if (over && active.id !== over.id) {
      const oldIndex = selectedStrategy.steps.findIndex((s: any) => s.id === active.id)
      const newIndex = selectedStrategy.steps.findIndex((s: any) => s.id === over.id)
      const newSteps = arrayMove(selectedStrategy.steps, oldIndex, newIndex).map((step: any, index: number) => ({
        ...step,
        order: index + 1,
      }))

      setSelectedStrategy({ ...selectedStrategy, steps: newSteps })
      setStrategies(
        strategies.map((s) => (s.id === selectedStrategy.id ? { ...selectedStrategy, steps: newSteps } : s))
      )
    }
  }

  const handleCreateStrategy = async () => {
    const res = await fetch('/api/strategies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...strategyForm, risk_category: strategyForm.riskCategory, created_by: 'USR001', status: 'draft' }),
    })
    const newStrategy = await res.json()
    await fetchStrategies()
    setSelectedStrategy({ ...newStrategy, riskCategory: newStrategy.risk_category, steps: [] })
    setIsCreating(false)
    setStrategyForm({ name: '', description: '', bucket: '1-30', riskCategory: 'low' })
  }

  const handleAddStep = () => {
    if (!selectedStrategy) return

    const newStep: StrategyStep = {
      id: `STEP${Date.now()}`,
      order: selectedStrategy.steps.length + 1,
      ...stepForm,
      templateId: `TPL${Date.now()}`,
    }

    const updatedStrategy = {
      ...selectedStrategy,
      steps: [...selectedStrategy.steps, newStep],
    }

    setSelectedStrategy(updatedStrategy)
    setStrategies(strategies.map((s) => (s.id === selectedStrategy.id ? updatedStrategy : s)))
    setIsEditingStep(false)
    setStepForm({
      channel: 'sms',
      delayDays: 0,
      retryCount: 2,
      escalateOnFailure: false,
    })
  }

  const handleUpdateStep = () => {
    if (!selectedStrategy || !editingStep) return

    const updatedSteps = selectedStrategy.steps.map((step) =>
      step.id === editingStep.id ? { ...step, ...stepForm } : step
    )

    const updatedStrategy = { ...selectedStrategy, steps: updatedSteps }
    setSelectedStrategy(updatedStrategy)
    setStrategies(strategies.map((s) => (s.id === selectedStrategy.id ? updatedStrategy : s)))
    setIsEditingStep(false)
    setEditingStep(null)
  }

  const handleDeleteStep = (stepId: string) => {
    if (!selectedStrategy) return

    const updatedSteps = selectedStrategy.steps
      .filter((s) => s.id !== stepId)
      .map((step, index) => ({ ...step, order: index + 1 }))

    const updatedStrategy = { ...selectedStrategy, steps: updatedSteps }
    setSelectedStrategy(updatedStrategy)
    setStrategies(strategies.map((s) => (s.id === selectedStrategy.id ? updatedStrategy : s)))
  }

  const handleSubmitForApproval = async (strategyId: string) => {
    await fetch('/api/strategies', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: strategyId, status: 'pending_approval' }),
    })
    await fetchStrategies()
    if (selectedStrategy?.id === strategyId) {
      setSelectedStrategy(prev => prev ? { ...prev, status: 'pending_approval' } : prev)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="outline" className="bg-slate-500/10 text-slate-600 border-slate-500/20">Draft</Badge>
      case 'pending_approval':
        return <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20">Pending Approval</Badge>
      case 'approved':
        return <Badge variant="outline" className="bg-sky-500/10 text-sky-600 border-sky-500/20">Approved</Badge>
      case 'published':
        return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Published</Badge>
      case 'rejected':
        return <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20">Rejected</Badge>
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Strategy Builder</h1>
          <p className="text-sm text-muted-foreground">
            Create and manage collection strategies with drag-and-drop workflow
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Strategy
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Strategy List */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Strategies ({strategies.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-3">
              {strategies.map((strategy) => (
                <div
                  key={strategy.id}
                  className={`cursor-pointer rounded-lg border p-4 transition-all hover:shadow-md ${
                    selectedStrategy?.id === strategy.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedStrategy(strategy)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground">{strategy.name}</h4>
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                        {strategy.description}
                      </p>
                    </div>
                    {getStatusBadge(strategy.status)}
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <Badge variant="outline" className={getBucketColor(strategy.bucket)}>
                      {strategy.bucket}
                    </Badge>
                    <Badge variant="outline" className={getRiskColor(strategy.riskCategory)}>
                      {strategy.riskCategory}
                    </Badge>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {strategy.steps.length} steps
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Strategy Editor */}
        <div className="lg:col-span-2">
          {selectedStrategy ? (
            <Card>
              <CardHeader className="border-b border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{selectedStrategy.name}</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">{selectedStrategy.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedStrategy.status === 'draft' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSubmitForApproval(selectedStrategy.id)}
                      >
                        <Send className="mr-2 h-4 w-4" />
                        Submit for Approval
                      </Button>
                    )}
                    {getStatusBadge(selectedStrategy.status)}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Bucket:</span>
                    <Badge variant="outline" className={getBucketColor(selectedStrategy.bucket)}>
                      {selectedStrategy.bucket} DPD
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Risk:</span>
                    <Badge variant="outline" className={getRiskColor(selectedStrategy.riskCategory)}>
                      {selectedStrategy.riskCategory}
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="font-semibold text-foreground">Workflow Steps</h4>
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditingStep(null)
                      setStepForm({
                        channel: 'sms',
                        delayDays: selectedStrategy.steps.length > 0 
                          ? selectedStrategy.steps[selectedStrategy.steps.length - 1].delayDays + 3
                          : 0,
                        retryCount: 2,
                        escalateOnFailure: false,
                      })
                      setIsEditingStep(true)
                    }}
                    disabled={selectedStrategy.status === 'published'}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Step
                  </Button>
                </div>

                {selectedStrategy.steps.length > 0 ? (
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext
                      items={selectedStrategy.steps.map((s) => s.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-3">
                        {selectedStrategy.steps.map((step, index) => (
                          <div key={step.id}>
                            <SortableStep
                              step={step}
                              onEdit={() => {
                                setEditingStep(step)
                                setStepForm({
                                  channel: step.channel,
                                  delayDays: step.delayDays,
                                  retryCount: step.retryCount,
                                  escalateOnFailure: step.escalateOnFailure,
                                })
                                setIsEditingStep(true)
                              }}
                              onDelete={() => handleDeleteStep(step.id)}
                            />
                            {index < selectedStrategy.steps.length - 1 && (
                              <div className="my-2 flex justify-center">
                                <ArrowRight className="h-5 w-5 rotate-90 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border py-12">
                    <Settings className="h-12 w-12 text-muted-foreground/50" />
                    <p className="mt-4 text-sm text-muted-foreground">No workflow steps yet</p>
                    <p className="text-xs text-muted-foreground">Click Add Step to build your strategy</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-20">
                <FileText className="h-16 w-16 text-muted-foreground/50" />
                <p className="mt-4 text-lg font-medium text-foreground">Select a Strategy</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Choose a strategy from the list to view and edit its workflow
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Create Strategy Dialog */}
      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Strategy</DialogTitle>
            <DialogDescription>Define the basic parameters for your collection strategy.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">Strategy Name</label>
              <Input
                value={strategyForm.name}
                onChange={(e) => setStrategyForm({ ...strategyForm, name: e.target.value })}
                placeholder="e.g., Soft Collection - 1-30 DPD"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={strategyForm.description}
                onChange={(e) => setStrategyForm({ ...strategyForm, description: e.target.value })}
                placeholder="Describe the strategy purpose and target audience..."
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium">DPD Bucket</label>
                <Select
                  value={strategyForm.bucket}
                  onValueChange={(value: DPDBucket) => setStrategyForm({ ...strategyForm, bucket: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {bucketOptions.map((bucket) => (
                      <SelectItem key={bucket} value={bucket}>
                        {bucket === 'current' ? 'Current' : `${bucket} DPD`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Risk Category</label>
                <Select
                  value={strategyForm.riskCategory}
                  onValueChange={(value: RiskCategory) =>
                    setStrategyForm({ ...strategyForm, riskCategory: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {riskOptions.map((risk) => (
                      <SelectItem key={risk} value={risk}>
                        {risk.charAt(0).toUpperCase() + risk.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreating(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateStrategy} disabled={!strategyForm.name}>
              Create Strategy
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Step Dialog */}
      <Dialog open={isEditingStep} onOpenChange={setIsEditingStep}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingStep ? 'Edit Step' : 'Add New Step'}</DialogTitle>
            <DialogDescription>Configure the communication channel and timing for this step.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">Channel</label>
              <Select
                value={stepForm.channel}
                onValueChange={(value: CommunicationChannel) =>
                  setStepForm({ ...stepForm, channel: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {channelOptions.map((channel) => (
                    <SelectItem key={channel.value} value={channel.value}>
                      <div className="flex items-center gap-2">
                        <span className={channel.color}>{channel.icon}</span>
                        {channel.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Delay (Days from start): {stepForm.delayDays}</label>
              <Slider
                value={[stepForm.delayDays]}
                onValueChange={([value]) => setStepForm({ ...stepForm, delayDays: value })}
                max={30}
                step={1}
              />
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Retry Count: {stepForm.retryCount}</label>
              <Slider
                value={[stepForm.retryCount]}
                onValueChange={([value]) => setStepForm({ ...stepForm, retryCount: value })}
                max={5}
                step={1}
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-4">
              <div>
                <p className="text-sm font-medium">Escalate on Failure</p>
                <p className="text-xs text-muted-foreground">
                  Move to next step if all retries fail
                </p>
              </div>
              <Switch
                checked={stepForm.escalateOnFailure}
                onCheckedChange={(checked) => setStepForm({ ...stepForm, escalateOnFailure: checked })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditingStep(false)}>
              Cancel
            </Button>
            <Button onClick={editingStep ? handleUpdateStep : handleAddStep}>
              {editingStep ? 'Update Step' : 'Add Step'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
