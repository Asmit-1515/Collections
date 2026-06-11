"use client";

import { useState } from "react";
import { 
  ArrowLeft, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar,
  Clock,
  IndianRupee,
  User,
  FileText,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  PhoneCall,
  PhoneOff,
  Send,
  Plus,
  Edit2,
  History,
  Briefcase,
  CreditCard,
  Building2,
  Target,
  TrendingUp,
  Download
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Mock case data
const caseData = {
  id: "CASE-2024-001234",
  loanAccountNo: "LN00458721",
  customerName: "Rajesh Kumar Sharma",
  mobile: "+91 98765 43210",
  alternateMobile: "+91 87654 32109",
  email: "rajesh.sharma@email.com",
  address: "B-42, Sector 15, Noida, Uttar Pradesh - 201301",
  employerName: "Tech Solutions Pvt Ltd",
  designation: "Senior Manager",
  monthlyIncome: 125000,
  product: "Personal Loan",
  loanAmount: 500000,
  principalOutstanding: 285000,
  interestOutstanding: 42500,
  penaltyCharges: 8500,
  totalDue: 336000,
  emi: 15500,
  dpd: 67,
  bucket: "Bucket 2 (31-60 DPD)",
  riskScore: 72,
  riskCategory: "Medium",
  disbursementDate: "2023-03-15",
  maturityDate: "2026-03-15",
  lastPaymentDate: "2024-01-20",
  lastPaymentAmount: 15500,
  nextDueDate: "2024-03-20",
  assignedTo: "Priya Verma",
  assignedTeam: "Soft Collection",
  strategy: "AI Dialer + Manual Followup",
  cibilScore: 685,
  bounceCount: 3,
  ptpCount: 2,
  brokenPtpCount: 1,
};

const communicationHistory = [
  {
    id: 1,
    type: "ai_dialer",
    date: "2024-03-18 10:30 AM",
    outcome: "Connected",
    disposition: "PTP",
    notes: "Customer promised to pay Rs. 20,000 by March 25th. Mentioned temporary cash flow issue due to medical emergency.",
    agent: "AI Dialer",
    duration: "2m 45s",
    ptpDate: "2024-03-25",
    ptpAmount: 20000,
  },
  {
    id: 2,
    type: "manual_call",
    date: "2024-03-15 02:15 PM",
    outcome: "Connected",
    disposition: "Callback Requested",
    notes: "Customer was in a meeting. Requested callback after 5 PM.",
    agent: "Priya Verma",
    duration: "1m 20s",
  },
  {
    id: 3,
    type: "sms",
    date: "2024-03-14 09:00 AM",
    outcome: "Delivered",
    disposition: "Payment Reminder",
    notes: "Automated payment reminder SMS sent",
    agent: "System",
  },
  {
    id: 4,
    type: "email",
    date: "2024-03-12 11:00 AM",
    outcome: "Opened",
    disposition: "Demand Notice",
    notes: "Formal demand notice email sent. Customer opened the email.",
    agent: "System",
  },
  {
    id: 5,
    type: "field_visit",
    date: "2024-03-08 04:30 PM",
    outcome: "Met Customer",
    disposition: "Partial Payment",
    notes: "Field agent visited residence. Customer paid Rs. 5,000 on spot. Requested time till month end for remaining.",
    agent: "Amit Kumar",
    collectedAmount: 5000,
  },
  {
    id: 6,
    type: "manual_call",
    date: "2024-03-05 11:45 AM",
    outcome: "Not Connected",
    disposition: "Switched Off",
    notes: "Primary mobile switched off. Tried alternate number - rang but no answer.",
    agent: "Priya Verma",
  },
];

const paymentHistory = [
  { date: "2024-01-20", amount: 15500, mode: "NACH", status: "Success" },
  { date: "2023-12-20", amount: 15500, mode: "NACH", status: "Success" },
  { date: "2023-11-20", amount: 15500, mode: "NACH", status: "Bounced" },
  { date: "2023-10-20", amount: 15500, mode: "NACH", status: "Success" },
  { date: "2023-09-20", amount: 15500, mode: "UPI", status: "Success" },
  { date: "2023-08-20", amount: 15500, mode: "NACH", status: "Success" },
];

const documents = [
  { name: "Loan Agreement", type: "PDF", date: "2023-03-15", size: "2.4 MB" },
  { name: "KYC Documents", type: "PDF", date: "2023-03-10", size: "5.1 MB" },
  { name: "Income Proof", type: "PDF", date: "2023-03-10", size: "1.2 MB" },
  { name: "Bank Statements", type: "PDF", date: "2023-03-08", size: "3.8 MB" },
  { name: "Demand Notice - March", type: "PDF", date: "2024-03-12", size: "156 KB" },
];

const getOutcomeColor = (outcome: string) => {
  switch (outcome.toLowerCase()) {
    case "connected":
    case "met customer":
    case "delivered":
    case "opened":
      return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
    case "not connected":
    case "switched off":
      return "bg-red-500/10 text-red-600 border-red-500/20";
    default:
      return "bg-slate-500/10 text-slate-600 border-slate-500/20";
  }
};

const getDispositionColor = (disposition: string) => {
  switch (disposition.toLowerCase()) {
    case "ptp":
    case "partial payment":
      return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
    case "callback requested":
    case "payment reminder":
      return "bg-amber-500/10 text-amber-600 border-amber-500/20";
    case "demand notice":
      return "bg-orange-500/10 text-orange-600 border-orange-500/20";
    case "switched off":
    case "rtp":
      return "bg-red-500/10 text-red-600 border-red-500/20";
    default:
      return "bg-slate-500/10 text-slate-600 border-slate-500/20";
  }
};

const getTypeIcon = (type: string) => {
  switch (type) {
    case "ai_dialer":
      return <PhoneCall className="h-4 w-4 text-primary" />;
    case "manual_call":
      return <Phone className="h-4 w-4 text-blue-500" />;
    case "sms":
      return <MessageSquare className="h-4 w-4 text-purple-500" />;
    case "email":
      return <Mail className="h-4 w-4 text-orange-500" />;
    case "field_visit":
      return <MapPin className="h-4 w-4 text-emerald-500" />;
    default:
      return <Phone className="h-4 w-4" />;
  }
};

export function CaseDetailPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [newNote, setNewNote] = useState("");
  const [disposition, setDisposition] = useState("");

  const riskColor = caseData.riskCategory === "High" ? "text-red-500" : 
                    caseData.riskCategory === "Medium" ? "text-amber-500" : "text-emerald-500";

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground">{caseData.customerName}</h1>
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                {caseData.id}
              </Badge>
            </div>
            <p className="text-muted-foreground">Loan A/C: {caseData.loanAccountNo} | {caseData.product}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2">
                <PhoneCall className="h-4 w-4" />
                Log Call
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Log Call Outcome</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Disposition</Label>
                  <Select value={disposition} onValueChange={setDisposition}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select disposition" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ptp">PTP (Promise to Pay)</SelectItem>
                      <SelectItem value="callback">Callback Requested</SelectItem>
                      <SelectItem value="partial">Partial Payment</SelectItem>
                      <SelectItem value="rtp">RTP (Refuse to Pay)</SelectItem>
                      <SelectItem value="dispute">Dispute</SelectItem>
                      <SelectItem value="not_connected">Not Connected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {disposition === "ptp" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>PTP Date</Label>
                      <Input type="date" />
                    </div>
                    <div className="space-y-2">
                      <Label>PTP Amount</Label>
                      <Input type="number" placeholder="Enter amount" />
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea placeholder="Add call notes..." rows={3} />
                </div>
                <Button className="w-full">Save Call Log</Button>
              </div>
            </DialogContent>
          </Dialog>
          <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700">
            <IndianRupee className="h-4 w-4" />
            Record Payment
          </Button>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-6 gap-4">
        <Card className="bg-gradient-to-br from-red-500/10 to-red-500/5 border-red-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Due</p>
                <p className="text-xl font-bold text-red-600">Rs. {caseData.totalDue.toLocaleString()}</p>
              </div>
              <IndianRupee className="h-8 w-8 text-red-500/30" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">DPD</p>
                <p className="text-xl font-bold text-amber-600">{caseData.dpd} Days</p>
              </div>
              <Calendar className="h-8 w-8 text-amber-500/30" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">EMI Amount</p>
                <p className="text-xl font-bold text-blue-600">Rs. {caseData.emi.toLocaleString()}</p>
              </div>
              <CreditCard className="h-8 w-8 text-blue-500/30" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Risk Score</p>
                <p className={`text-xl font-bold ${riskColor}`}>{caseData.riskScore}/100</p>
              </div>
              <Target className="h-8 w-8 text-purple-500/30" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 border-emerald-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">CIBIL Score</p>
                <p className="text-xl font-bold text-emerald-600">{caseData.cibilScore}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-emerald-500/30" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-slate-500/10 to-slate-500/5 border-slate-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Bounce Count</p>
                <p className="text-xl font-bold text-slate-600">{caseData.bounceCount}</p>
              </div>
              <XCircle className="h-8 w-8 text-slate-500/30" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-3 gap-6">
        {/* Left Column - Customer & Loan Details */}
        <div className="space-y-6">
          {/* Customer Info Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4" />
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-16 w-16 bg-primary/10">
                  <AvatarFallback className="text-primary text-lg font-semibold">
                    {caseData.customerName.split(" ").map(n => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{caseData.customerName}</p>
                  <p className="text-sm text-muted-foreground">{caseData.designation}</p>
                </div>
              </div>
              <Separator />
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{caseData.mobile}</p>
                    <p className="text-xs text-muted-foreground">Primary</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{caseData.alternateMobile}</p>
                    <p className="text-xs text-muted-foreground">Alternate</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <p className="text-sm">{caseData.email}</p>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <p className="text-sm">{caseData.address}</p>
                </div>
                <div className="flex items-start gap-3">
                  <Building2 className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{caseData.employerName}</p>
                    <p className="text-xs text-muted-foreground">Income: Rs. {caseData.monthlyIncome.toLocaleString()}/month</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Loan Details Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                Loan Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Product</span>
                  <span className="text-sm font-medium">{caseData.product}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Loan Amount</span>
                  <span className="text-sm font-medium">Rs. {caseData.loanAmount.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Principal O/S</span>
                  <span className="text-sm font-medium">Rs. {caseData.principalOutstanding.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Interest O/S</span>
                  <span className="text-sm font-medium">Rs. {caseData.interestOutstanding.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Penalty Charges</span>
                  <span className="text-sm font-medium text-red-600">Rs. {caseData.penaltyCharges.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-sm font-semibold">Total Due</span>
                  <span className="text-sm font-bold text-red-600">Rs. {caseData.totalDue.toLocaleString()}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Disbursement Date</span>
                  <span className="text-sm font-medium">{caseData.disbursementDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Maturity Date</span>
                  <span className="text-sm font-medium">{caseData.maturityDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Last Payment</span>
                  <span className="text-sm font-medium">{caseData.lastPaymentDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Next Due Date</span>
                  <span className="text-sm font-medium text-amber-600">{caseData.nextDueDate}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Assignment Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Target className="h-4 w-4" />
                Assignment & Strategy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Assigned To</span>
                <Badge variant="outline">{caseData.assignedTo}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Team</span>
                <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                  {caseData.assignedTeam}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Bucket</span>
                <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20">
                  {caseData.bucket}
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Strategy</span>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  {caseData.strategy}
                </Badge>
              </div>
              <Separator />
              <div className="pt-2">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">PTP Compliance</span>
                  <span className="font-medium">50%</span>
                </div>
                <Progress value={50} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">
                  {caseData.ptpCount} PTPs made, {caseData.brokenPtpCount} broken
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Communication History & Activity */}
        <div className="col-span-2 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Communication</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <History className="h-4 w-4" />
                      Communication History
                    </CardTitle>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Plus className="h-4 w-4" />
                      Add Entry
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {communicationHistory.map((entry) => (
                      <div key={entry.id} className="flex gap-4 p-4 rounded-lg border bg-card hover:bg-muted/30 transition-colors">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                          {getTypeIcon(entry.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-sm capitalize">
                              {entry.type.replace("_", " ")}
                            </span>
                            <Badge variant="outline" className={getOutcomeColor(entry.outcome)}>
                              {entry.outcome}
                            </Badge>
                            <Badge variant="outline" className={getDispositionColor(entry.disposition)}>
                              {entry.disposition}
                            </Badge>
                            {entry.duration && (
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {entry.duration}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{entry.notes}</p>
                          {entry.ptpDate && (
                            <div className="mt-2 p-2 rounded bg-emerald-500/10 border border-emerald-500/20">
                              <p className="text-xs text-emerald-600">
                                PTP: Rs. {entry.ptpAmount?.toLocaleString()} by {entry.ptpDate}
                              </p>
                            </div>
                          )}
                          {entry.collectedAmount && (
                            <div className="mt-2 p-2 rounded bg-emerald-500/10 border border-emerald-500/20">
                              <p className="text-xs text-emerald-600">
                                Collected: Rs. {entry.collectedAmount.toLocaleString()}
                              </p>
                            </div>
                          )}
                          <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                            <span>{entry.date}</span>
                            <span>|</span>
                            <span>By: {entry.agent}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payments" className="mt-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <IndianRupee className="h-4 w-4" />
                    Payment History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Amount</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Mode</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentHistory.map((payment, index) => (
                          <tr key={index} className="border-b last:border-0 hover:bg-muted/30">
                            <td className="py-3 px-4 text-sm">{payment.date}</td>
                            <td className="py-3 px-4 text-sm font-medium">Rs. {payment.amount.toLocaleString()}</td>
                            <td className="py-3 px-4 text-sm">
                              <Badge variant="outline">{payment.mode}</Badge>
                            </td>
                            <td className="py-3 px-4 text-sm">
                              <Badge variant="outline" className={
                                payment.status === "Success" 
                                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                  : "bg-red-500/10 text-red-600 border-red-500/20"
                              }>
                                {payment.status === "Success" ? (
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                ) : (
                                  <XCircle className="h-3 w-3 mr-1" />
                                )}
                                {payment.status}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents" className="mt-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Documents
                    </CardTitle>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Plus className="h-4 w-4" />
                      Upload
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {documents.map((doc, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded bg-red-500/10 flex items-center justify-center">
                            <FileText className="h-5 w-5 text-red-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">{doc.name}</p>
                            <p className="text-xs text-muted-foreground">{doc.date} | {doc.size}</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes" className="mt-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Edit2 className="h-4 w-4" />
                    Case Notes
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Textarea 
                      placeholder="Add a note about this case..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      rows={3}
                    />
                    <Button className="gap-2">
                      <Send className="h-4 w-4" />
                      Add Note
                    </Button>
                  </div>
                  <Separator />
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg border bg-muted/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Priya Verma</span>
                        <span className="text-xs text-muted-foreground">2024-03-18 11:30 AM</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Customer has shown willingness to pay. Medical emergency in family causing temporary cash flow issues. 
                        Recommended for settlement discussion if PTP is broken again.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg border bg-muted/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Amit Kumar (Field)</span>
                        <span className="text-xs text-muted-foreground">2024-03-08 05:00 PM</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Visited customer residence. Lives in a well-maintained apartment. Appears to have stable employment.
                        Collected partial payment on spot. Customer cooperative but facing genuine financial stress.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
