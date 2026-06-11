"use client";

import { useState } from "react";
import {
  Settings,
  Building2,
  Users,
  Bell,
  Shield,
  Database,
  Globe,
  Mail,
  Phone,
  Clock,
  Save,
  RefreshCw,
  ChevronRight,
  Check,
  AlertTriangle,
  Smartphone,
  Server,
  Key,
  FileText,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your platform configuration and preferences</p>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <Card className="h-fit">
          <CardContent className="p-4">
            <nav className="space-y-1">
              {[
                { id: "general", label: "General", icon: Settings },
                { id: "organization", label: "Organization", icon: Building2 },
                { id: "notifications", label: "Notifications", icon: Bell },
                { id: "integrations", label: "Integrations", icon: Zap },
                { id: "security", label: "Security", icon: Shield },
                { id: "api", label: "API Settings", icon: Key },
                { id: "workflow", label: "Workflow Rules", icon: RefreshCw },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeTab === item.id
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </div>
                  {activeTab === item.id && <ChevronRight className="h-4 w-4" />}
                </button>
              ))}
            </nav>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="col-span-3 space-y-6">
          {activeTab === "general" && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">General Settings</CardTitle>
                  <CardDescription>Basic platform configuration</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Platform Name</Label>
                      <Input defaultValue="SBFC Digital Collection Platform" />
                    </div>
                    <div className="space-y-2">
                      <Label>Default Currency</Label>
                      <Select defaultValue="inr">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="inr">INR (Indian Rupee)</SelectItem>
                          <SelectItem value="usd">USD (US Dollar)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Timezone</Label>
                      <Select defaultValue="ist">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ist">Asia/Kolkata (IST)</SelectItem>
                          <SelectItem value="utc">UTC</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Date Format</Label>
                      <Select defaultValue="dd-mm-yyyy">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dd-mm-yyyy">DD-MM-YYYY</SelectItem>
                          <SelectItem value="mm-dd-yyyy">MM-DD-YYYY</SelectItem>
                          <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex justify-end">
                    <Button className="gap-2">
                      <Save className="h-4 w-4" />
                      Save Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Business Hours</CardTitle>
                  <CardDescription>Configure operational hours for calling activities</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Start Time</Label>
                      <Input type="time" defaultValue="09:00" />
                    </div>
                    <div className="space-y-2">
                      <Label>End Time</Label>
                      <Input type="time" defaultValue="18:00" />
                    </div>
                    <div className="space-y-2">
                      <Label>Working Days</Label>
                      <Select defaultValue="mon-sat">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mon-sat">Monday - Saturday</SelectItem>
                          <SelectItem value="mon-fri">Monday - Friday</SelectItem>
                          <SelectItem value="all">All Days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-lg border">
                    <div>
                      <p className="font-medium text-sm">Block Calls on Public Holidays</p>
                      <p className="text-xs text-muted-foreground">Automatically pause calling on national holidays</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === "organization" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Organization Details</CardTitle>
                <CardDescription>Your company information and branding</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Company Name</Label>
                    <Input defaultValue="SBFC Finance Limited" />
                  </div>
                  <div className="space-y-2">
                    <Label>Company Code</Label>
                    <Input defaultValue="SBFC" />
                  </div>
                  <div className="space-y-2">
                    <Label>Registered Address</Label>
                    <Textarea defaultValue="123 Financial District, Mumbai, Maharashtra - 400001" rows={2} />
                  </div>
                  <div className="space-y-2">
                    <Label>GST Number</Label>
                    <Input defaultValue="27AABCS1234A1ZB" />
                  </div>
                  <div className="space-y-2">
                    <Label>Contact Email</Label>
                    <Input defaultValue="collections@sbfc.in" />
                  </div>
                  <div className="space-y-2">
                    <Label>Contact Phone</Label>
                    <Input defaultValue="+91 22 4000 0000" />
                  </div>
                </div>
                <Separator />
                <div className="flex justify-end">
                  <Button className="gap-2">
                    <Save className="h-4 w-4" />
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "notifications" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notification Preferences</CardTitle>
                <CardDescription>Configure how and when you receive alerts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { title: "Strategy Approval Requests", desc: "Get notified when strategies need approval", email: true, push: true },
                  { title: "High Value PTP Alerts", desc: "Alerts for PTPs above threshold amount", email: true, push: true },
                  { title: "Broken PTP Notifications", desc: "When promised payments are not received", email: true, push: false },
                  { title: "Daily Summary Reports", desc: "End of day collection summary", email: true, push: false },
                  { title: "System Health Alerts", desc: "Integration failures and system issues", email: true, push: true },
                  { title: "New User Registration", desc: "When new users are added to platform", email: false, push: false },
                ].map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-4 rounded-lg border">
                    <div>
                      <p className="font-medium text-sm">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <Switch defaultChecked={item.email} />
                      </div>
                      <div className="flex items-center gap-2">
                        <Smartphone className="h-4 w-4 text-muted-foreground" />
                        <Switch defaultChecked={item.push} />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {activeTab === "integrations" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Connected Integrations</CardTitle>
                  <CardDescription>Manage third-party service connections</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { name: "AI Dialer System", provider: "Exotel", status: "connected", icon: Phone },
                    { name: "SMS Gateway", provider: "MSG91", status: "connected", icon: Smartphone },
                    { name: "Email Service", provider: "SendGrid", status: "connected", icon: Mail },
                    { name: "WhatsApp Business", provider: "Gupshup", status: "connected", icon: Smartphone },
                    { name: "Core Banking System", provider: "Finacle", status: "connected", icon: Server },
                    { name: "CIBIL Integration", provider: "TransUnion", status: "warning", icon: Database },
                  ].map((integration, index) => (
                    <div key={index} className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <integration.icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{integration.name}</p>
                          <p className="text-xs text-muted-foreground">Provider: {integration.provider}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className={
                          integration.status === "connected"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                        }>
                          {integration.status === "connected" ? (
                            <Check className="h-3 w-3 mr-1" />
                          ) : (
                            <AlertTriangle className="h-3 w-3 mr-1" />
                          )}
                          {integration.status === "connected" ? "Connected" : "Check Required"}
                        </Badge>
                        <Button variant="outline" size="sm">Configure</Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Security Settings</CardTitle>
                  <CardDescription>Authentication and access control configuration</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg border">
                    <div>
                      <p className="font-medium text-sm">Two-Factor Authentication</p>
                      <p className="text-xs text-muted-foreground">Require 2FA for all user logins</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-lg border">
                    <div>
                      <p className="font-medium text-sm">Session Timeout</p>
                      <p className="text-xs text-muted-foreground">Automatically logout after inactivity</p>
                    </div>
                    <Select defaultValue="30">
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                        <SelectItem value="120">2 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-lg border">
                    <div>
                      <p className="font-medium text-sm">IP Whitelisting</p>
                      <p className="text-xs text-muted-foreground">Restrict access to approved IP addresses</p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-lg border">
                    <div>
                      <p className="font-medium text-sm">Password Policy</p>
                      <p className="text-xs text-muted-foreground">Minimum 8 characters with complexity requirements</p>
                    </div>
                    <Button variant="outline" size="sm">Configure</Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Audit Logs</CardTitle>
                  <CardDescription>Track all system activities and changes</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-4 rounded-lg border">
                    <div>
                      <p className="font-medium text-sm">Enable Detailed Audit Logging</p>
                      <p className="text-xs text-muted-foreground">Track all user actions and system changes</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="mt-4">
                    <Button variant="outline" className="gap-2">
                      <FileText className="h-4 w-4" />
                      View Audit Logs
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "api" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">API Configuration</CardTitle>
                <CardDescription>Manage API keys and webhooks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <div className="flex gap-2">
                    <Input defaultValue="sk_live_xxxxxxxxxxxxxxxxxxxx" type="password" className="font-mono" />
                    <Button variant="outline">Reveal</Button>
                    <Button variant="outline">Regenerate</Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Use this key to authenticate API requests</p>
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label>Webhook URL</Label>
                  <Input defaultValue="https://api.sbfc.in/webhooks/collection" />
                  <p className="text-xs text-muted-foreground">We will send event notifications to this URL</p>
                </div>
                <div className="space-y-2">
                  <Label>Webhook Secret</Label>
                  <div className="flex gap-2">
                    <Input defaultValue="whsec_xxxxxxxxxxxx" type="password" className="font-mono" />
                    <Button variant="outline">Regenerate</Button>
                  </div>
                </div>
                <Separator />
                <div className="flex justify-end">
                  <Button className="gap-2">
                    <Save className="h-4 w-4" />
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "workflow" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Workflow Automation Rules</CardTitle>
                <CardDescription>Configure automatic actions based on triggers</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { trigger: "PTP Date Reached", action: "Send reminder SMS", status: "active" },
                  { trigger: "3 Consecutive Bounces", action: "Escalate to Field Visit", status: "active" },
                  { trigger: "DPD > 90", action: "Move to Legal Bucket", status: "active" },
                  { trigger: "No Contact for 7 Days", action: "Auto-schedule AI Dialer", status: "active" },
                  { trigger: "Payment Received", action: "Update strategy allocation", status: "inactive" },
                ].map((rule, index) => (
                  <div key={index} className="flex items-center justify-between p-4 rounded-lg border">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Zap className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">When: {rule.trigger}</p>
                        <p className="text-xs text-muted-foreground">Then: {rule.action}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className={
                        rule.status === "active"
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                          : "bg-slate-500/10 text-slate-600 border-slate-500/20"
                      }>
                        {rule.status === "active" ? "Active" : "Inactive"}
                      </Badge>
                      <Switch defaultChecked={rule.status === "active"} />
                    </div>
                  </div>
                ))}
                <Button variant="outline" className="w-full gap-2 mt-4">
                  <Zap className="h-4 w-4" />
                  Add New Automation Rule
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
