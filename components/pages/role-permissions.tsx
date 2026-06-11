'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Loader2, Save } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

type RolePermission = {
  role: string
  screen_name: string
  is_allowed: boolean
}

export function RolePermissions() {
  const [permissions, setPermissions] = useState<RolePermission[]>([])
  const [roles, setRoles] = useState<{ code: string; label: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  const screens = [
    'Dashboard',
    'Case Management',
    'Strategy Builder',
    'Approvals',
    'Reports',
    'Analytics',
    'User Management',
    'Masters Config',
    'Communication Config'
  ]

  useEffect(() => {
    Promise.all([
      fetch('/api/permissions').then(res => res.json()),
      fetch('/api/roles').then(res => res.json())
    ])
      .then(([permsData, rolesData]) => {
        setPermissions(permsData)
        setRoles(rolesData)
        setLoading(false)
      })
      .catch(console.error)
  }, [])

  const handleToggle = (role: string, screen_name: string) => {
    setPermissions(prev => {
      const existing = prev.find(p => p.role === role && p.screen_name === screen_name)
      if (existing) {
        return prev.map(p => 
          p.role === role && p.screen_name === screen_name 
            ? { ...p, is_allowed: !p.is_allowed } 
            : p
        )
      } else {
        return [...prev, { role, screen_name, is_allowed: true }]
      }
    })
  }

  const isAllowed = (role: string, screen_name: string) => {
    return permissions.find(p => p.role === role && p.screen_name === screen_name)?.is_allowed || false
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await fetch('/api/permissions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissions })
      })
      toast({
        title: 'Permissions Saved',
        description: 'Role permissions have been successfully updated.',
      })
    } catch (e) {
      console.error(e)
      toast({
        title: 'Error',
        description: 'Failed to save permissions.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="p-8 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" /></div>
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Role Permissions Matrix</CardTitle>
          <CardDescription>Configure which screens each role can access.</CardDescription>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Changes
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="p-3 text-left font-medium text-muted-foreground w-[200px] border-r border-border">
                  Screen / Module
                </th>
                {roles.map(role => (
                  <th key={role.code} className="p-3 text-center font-medium text-muted-foreground min-w-[120px]">
                    {role.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {screens.map(screen => (
                <tr key={screen} className="hover:bg-muted/30 transition-colors">
                  <td className="p-3 font-medium text-foreground border-r border-border">
                    {screen}
                  </td>
                  {roles.map(role => (
                    <td key={`${screen}-${role.code}`} className="p-3 text-center">
                      <Checkbox 
                        checked={isAllowed(role.code, screen)} 
                        onCheckedChange={() => handleToggle(role.code, screen)}
                        className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
