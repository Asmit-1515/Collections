'use client'

import { useState, useEffect, useCallback } from 'react'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Layers, MessageSquare, Building2, Map, Package, Settings, ChevronRight, Plus } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export function MastersConfig() {
  const [mastersData, setMastersData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [addingTo, setAddingTo] = useState<string>('')
  const [newItemName, setNewItemName] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchMasters = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/masters', { cache: 'no-store' })
      const data = await res.json()
      
      const mapped = [
        {
          id: 'buckets',
          title: 'Bucket Master',
          icon: Layers,
          items: data.buckets.map((b: any) => b.label),
          count: data.buckets.length,
          remaining: Math.max(0, data.buckets.length - 3),
          color: 'text-blue-500',
          bgColor: 'bg-blue-500/10',
          borderColor: 'border-blue-200'
        },
        {
          id: 'templates',
          title: 'Communication Master',
          icon: MessageSquare,
          items: data.templates.map((t: any) => t.name),
          count: data.templates.length,
          remaining: Math.max(0, data.templates.length - 3),
          color: 'text-blue-500',
          bgColor: 'bg-blue-500/10',
          borderColor: 'border-transparent'
        },
        {
          id: 'states',
          title: 'State Master',
          icon: Map,
          items: data.states.map((s: any) => s.name),
          count: data.states.length,
          remaining: Math.max(0, data.states.length - 3),
          color: 'text-blue-500',
          bgColor: 'bg-blue-500/10',
          borderColor: 'border-blue-500'
        },
        {
          id: 'products',
          title: 'Product Master',
          icon: Package,
          items: data.products.map((p: any) => p.name),
          count: data.products.length,
          remaining: Math.max(0, data.products.length - 3),
          color: 'text-blue-500',
          bgColor: 'bg-blue-500/10',
          borderColor: 'border-transparent'
        },
        {
          id: 'rules',
          title: 'Allocation Rules',
          icon: Settings,
          items: data.allocationRules.map((r: any) => r.name),
          count: data.allocationRules.length,
          remaining: Math.max(0, data.allocationRules.length - 3),
          color: 'text-blue-500',
          bgColor: 'bg-blue-500/10',
          borderColor: 'border-transparent'
        }
      ]
      setMastersData(mapped)
    } catch (err) {
      console.error('Masters fetch error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchMasters() }, [fetchMasters])

  const handleAddItem = async () => {
    if (!newItemName.trim() || !addingTo) return
    setSaving(true)
    try {
      await fetch('/api/masters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: addingTo, name: newItemName.trim() })
      })
      await fetchMasters()
    } catch (e) {
      console.error('Save error', e)
    } finally {
      setSaving(false)
      setIsAddOpen(false)
      setNewItemName('')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Masters Configuration</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {mastersData.map((master) => (
          <Card key={master.title} className={`overflow-hidden transition-all hover:shadow-md ${master.borderColor ? `border ${master.borderColor}` : ''}`}>
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${master.bgColor}`}>
                  <master.icon className={`h-5 w-5 ${master.color}`} />
                </div>
                <button
                  onClick={() => {
                    setAddingTo(master.id)
                    setNewItemName('')
                    setIsAddOpen(true)
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-semibold text-foreground">{master.title}</h3>
                <p className="text-sm text-muted-foreground">{master.count} entries configured</p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {master.items.slice(0, 3).map((item: string, index: number) => (
                  <div
                    key={index}
                    className="flex cursor-pointer items-center justify-between rounded-md bg-muted/50 px-4 py-2.5 text-sm font-medium hover:bg-muted transition-colors"
                  >
                    <span>{item}</span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
              
              {master.remaining > 0 ? (
                <div className="mt-4 text-center">
                  <span className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                    +{master.remaining} more
                  </span>
                </div>
              ) : (
                <div className="mt-4 h-4"></div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Master Entry</DialogTitle>
            <DialogDescription>
              Enter the name for the new entry in the selected master configuration.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label>Entry Name</Label>
            <Input
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="e.g. Karnataka"
              className="mt-2"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAddItem} disabled={saving || !newItemName.trim()}>
              {saving ? 'Saving...' : 'Add Entry'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
