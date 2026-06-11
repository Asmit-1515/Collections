'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function RoleManagement() {
  const [roles, setRoles] = useState<{ code: string; label: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newRoleLabel, setNewRoleLabel] = useState('')
  const [newRoleCode, setNewRoleCode] = useState('')
  const { toast } = useToast()

  const fetchRoles = async () => {
    try {
      const res = await fetch('/api/roles')
      const data = await res.json()
      setRoles(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRoles()
  }, [])

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newRoleLabel || !newRoleCode) return

    setSaving(true)
    try {
      const res = await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: newRoleCode, label: newRoleLabel })
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to create role')
      }

      toast({
        title: 'Role Created',
        description: `Successfully created role ${newRoleLabel}.`,
      })
      
      setNewRoleCode('')
      setNewRoleLabel('')
      await fetchRoles()
    } catch (e: any) {
      toast({
        title: 'Error',
        description: e.message,
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  // Auto-generate code from label
  const handleLabelChange = (val: string) => {
    setNewRoleLabel(val)
    setNewRoleCode(val.toLowerCase().replace(/[^a-z0-9_]/g, '_'))
  }

  if (loading) {
    return <div className="p-8 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" /></div>
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Existing Roles</CardTitle>
          <CardDescription>All roles available in the system.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {roles.map(role => (
              <div key={role.code} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{role.label}</p>
                  <p className="text-xs text-muted-foreground font-mono">{role.code}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Create New Role</CardTitle>
          <CardDescription>Add a new custom role to the platform.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateRole} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Role Display Name</label>
              <Input 
                placeholder="e.g. Audit Manager" 
                value={newRoleLabel} 
                onChange={e => handleLabelChange(e.target.value)} 
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Role Code (Internal)</label>
              <Input 
                placeholder="audit_manager" 
                value={newRoleCode} 
                onChange={e => setNewRoleCode(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))} 
                required
              />
              <p className="text-xs text-muted-foreground">Only lowercase letters, numbers, and underscores.</p>
            </div>
            <Button type="submit" disabled={saving || !newRoleLabel || !newRoleCode} className="w-full">
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
              Save Role
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
