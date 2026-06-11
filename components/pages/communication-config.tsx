'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog'
import { 
  MessageSquare, 
  Phone, 
  Bot, 
  Mail, 
  Settings, 
  RefreshCw, 
  CheckCircle, 
  XCircle,
  Search,
  DownloadCloud,
  Filter,
  Loader2,
} from 'lucide-react'

// Icon map — resolved at runtime
const CHANNEL_ICONS: Record<string, any> = {
  sms:       MessageSquare,
  whatsapp:  Phone,
  'ai-voice': Bot,
  email:     Mail,
}

export function CommunicationConfig() {
  const [channels, setChannels] = useState<any[]>([])
  const [logsData, setLogsData] = useState<any[]>([])
  const [loadingChannels, setLoadingChannels] = useState(true)
  const [loadingLogs, setLoadingLogs] = useState(true)
  const [selectedChannel, setSelectedChannel] = useState<any>(null)
  const [saving, setSaving] = useState(false)
  const [configForm, setConfigForm] = useState({ provider: '', webhook_url: '', from_number: '' })

  // Log Filters State
  const [searchQuery, setSearchQuery] = useState('')
  const [filterChannel, setFilterChannel] = useState('All')
  const [filterStatus, setFilterStatus] = useState('All')

  // Fetch channel configs from API
  const fetchChannels = useCallback(async () => {
    try {
      const res = await fetch('/api/channel-config', { cache: 'no-store' })
      const data = await res.json()
      setChannels(data.map((c: any) => ({
        ...c,
        id:          c.channel_id,
        active:      c.is_active,
        status:      c.is_active ? 'Active' : 'Inactive',
        lastSync:    c.last_synced_at
          ? new Date(c.last_synced_at).toLocaleTimeString()
          : 'Not configured',
      })))
    } catch (err) {
      console.error('Channel config fetch error:', err)
    } finally {
      setLoadingChannels(false)
    }
  }, [])

  // Fetch communication logs from API
  const fetchLogs = useCallback(async () => {
    setLoadingLogs(true)
    try {
      const params = new URLSearchParams()
      if (searchQuery) params.set('search', searchQuery)
      if (filterChannel !== 'All') params.set('channel', filterChannel)
      if (filterStatus  !== 'All') params.set('status',  filterStatus)
      const res = await fetch(`/api/communication-logs?${params}`, { cache: 'no-store' })
      const json = await res.json()
      setLogsData((json.data || []).map((l: any) => ({
        id:        l.id,
        channel:   l.channel.replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()),
        recipient: l.recipient,
        status:    l.status.replace(/\b\w/g, (c: string) => c.toUpperCase()),
        time:      new Date(l.sent_at).toLocaleString(),
        type:      l.message_type || '—',
      })))
    } catch (err) {
      console.error('Logs fetch error:', err)
    } finally {
      setLoadingLogs(false)
    }
  }, [searchQuery, filterChannel, filterStatus])

  useEffect(() => { fetchChannels() }, [fetchChannels])
  useEffect(() => { fetchLogs() }, [fetchLogs])

  // Auto-refresh logs every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => fetchLogs(), 30_000)
    return () => clearInterval(interval)
  }, [fetchLogs])

  const toggleChannel = async (channelId: string) => {
    const ch = channels.find(c => c.id === channelId)
    if (!ch) return
    const newActive = !ch.active
    // Optimistic update
    setChannels(prev => prev.map(c => c.id === channelId ? { ...c, active: newActive, status: newActive ? 'Active' : 'Inactive' } : c))
    // Persist to DB
    await fetch('/api/channel-config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel_id: channelId, is_active: newActive }),
    })
  }

  const handleSaveConfig = async () => {
    if (!selectedChannel) return
    setSaving(true)
    await fetch('/api/channel-config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel_id:  selectedChannel.id,
        provider:    configForm.provider    || undefined,
        webhook_url: configForm.webhook_url || undefined,
        from_number: configForm.from_number || undefined,
      }),
    })
    await fetchChannels()
    setSaving(false)
    setSelectedChannel(null)
  }

  const filteredLogs = logsData

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Communication Configuration</h1>
          <p className="text-sm text-muted-foreground">
            Manage communication channels, gateways, and view delivery logs.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => { fetchChannels(); fetchLogs() }} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Sync Status
          </Button>
        </div>
      </div>

      <Tabs defaultValue="channels" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="channels">Channels Configuration</TabsTrigger>
          <TabsTrigger value="logs">Communication Logs</TabsTrigger>
        </TabsList>
        
        <TabsContent value="channels" className="mt-6">
          {loadingChannels ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Loading channels...</span>
            </div>
          ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {channels.map((channel) => {
              const IconComp = CHANNEL_ICONS[channel.id] ?? Settings
              return (
              <Card key={channel.id}>
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <IconComp className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{channel.name}</CardTitle>
                      <CardDescription className="mt-1">{channel.description}</CardDescription>
                    </div>
                  </div>
                  <Switch 
                    checked={channel.active} 
                    onCheckedChange={() => toggleChannel(channel.id)} 
                  />
                </CardHeader>
                <CardContent className="mt-4">
                  <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted p-4">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Provider</p>
                      <p className="mt-1 text-sm font-semibold">{channel.provider || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Status</p>
                      <div className="mt-1 flex items-center gap-2">
                        {channel.active ? (
                          <CheckCircle className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span className={channel.active ? 'text-sm font-semibold text-emerald-600' : 'text-sm font-semibold text-muted-foreground'}>
                          {channel.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex items-center justify-between border-t bg-muted/20 px-6 py-4">
                  <span className="text-xs text-muted-foreground">Last synced: {channel.lastSync}</span>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => {
                        setSelectedChannel(channel)
                        setConfigForm({ provider: channel.provider || '', webhook_url: channel.webhook_url || '', from_number: channel.from_number || '' })
                      }}>
                        <Settings className="mr-2 h-4 w-4" />
                        Configure
                      </Button>
                    </DialogTrigger>
                    {selectedChannel?.id === channel.id && (
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Configure {channel.name}</DialogTitle>
                          <DialogDescription>
                            Update the API credentials and settings for this communication channel.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <Label htmlFor="provider">Active Provider</Label>
                            <Select value={configForm.provider} onValueChange={(v) => setConfigForm(f => ({ ...f, provider: v }))}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select provider" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Twilio">Twilio</SelectItem>
                                <SelectItem value="MessageBird">MessageBird</SelectItem>
                                <SelectItem value="Meta Cloud API">Meta Cloud API</SelectItem>
                                <SelectItem value="SendGrid">SendGrid</SelectItem>
                                <SelectItem value="Custom AI Voice">Custom AI Voice</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="apiKey">API Key / Token</Label>
                            <Input id="apiKey" type="password" placeholder="••••••••••••••••" />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="webhook">Webhook URL</Label>
                            <Input
                              id="webhook"
                              placeholder="https://api.yourdomain.com/webhook"
                              value={configForm.webhook_url}
                              onChange={(e) => setConfigForm(f => ({ ...f, webhook_url: e.target.value }))}
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="from_number">From Number / Address</Label>
                            <Input
                              id="from_number"
                              placeholder="+91 98000 XXXXX or sender@domain.com"
                              value={configForm.from_number}
                              onChange={(e) => setConfigForm(f => ({ ...f, from_number: e.target.value }))}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button type="button" onClick={handleSaveConfig} disabled={saving}>
                            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            {saving ? 'Saving...' : 'Save changes'}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    )}
                  </Dialog>

                </CardFooter>
              </Card>
              )
            })}
          </div>
          )}
        </TabsContent>

        <TabsContent value="logs" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Communications</CardTitle>
              <CardDescription>View delivery statuses and logs for all outbound communications.</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Filters Toolbar */}
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 items-center gap-4">
                  <div className="relative w-full max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search by ID or Recipient..." 
                      className="pl-9" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <Select value={filterChannel} onValueChange={setFilterChannel}>
                    <SelectTrigger className="w-[150px]">
                      <Filter className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="Channel" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Channels</SelectItem>
                      <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      <SelectItem value="SMS">SMS</SelectItem>
                      <SelectItem value="AI Call">AI Call</SelectItem>
                      <SelectItem value="Email">Email</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-[150px]">
                      <Filter className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Statuses</SelectItem>
                      <SelectItem value="Delivered">Delivered</SelectItem>
                      <SelectItem value="Failed">Failed</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                      <SelectItem value="Read">Read</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button variant="outline" onClick={() => alert('Exporting logs to CSV...')}>
                  <DownloadCloud className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>

              {/* Logs Table */}
              {loadingLogs ? (
                <div className="flex h-32 items-center justify-center">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  <span className="ml-2 text-sm text-muted-foreground">Fetching logs from database...</span>
                </div>
              ) : (
              <div className="rounded-md border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50 text-left font-medium text-muted-foreground">
                      <th className="p-4">Message ID</th>
                      <th className="p-4">Channel</th>
                      <th className="p-4">Recipient</th>
                      <th className="p-4">Type</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.length > 0 ? filteredLogs.map((log: any) => (
                      <tr key={log.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="p-4 font-medium">{log.id}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            {log.channel === 'Whatsapp' && <Phone className="h-4 w-4 text-emerald-500" />}
                            {log.channel === 'Sms' && <MessageSquare className="h-4 w-4 text-blue-500" />}
                            {log.channel === 'Ai Call' && <Bot className="h-4 w-4 text-purple-500" />}
                            {log.channel === 'Email' && <Mail className="h-4 w-4 text-amber-500" />}
                            {log.channel}
                          </div>
                        </td>
                        <td className="p-4">{log.recipient}</td>
                        <td className="p-4">{log.type}</td>
                        <td className="p-4">
                          <Badge 
                            variant="outline" 
                            className={
                              ['Delivered', 'Read', 'Completed'].includes(log.status)
                                ? 'border-emerald-500 text-emerald-600 bg-emerald-50'
                                : log.status === 'Failed' 
                                ? 'border-red-500 text-red-600 bg-red-50'
                                : 'border-amber-500 text-amber-600 bg-amber-50'
                            }
                          >
                            {log.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-muted-foreground">{log.time}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-muted-foreground">
                          No communication logs found matching your filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
