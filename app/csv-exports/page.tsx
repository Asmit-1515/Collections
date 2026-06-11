"use client"

import { AppLayout } from "@/components/layout/app-layout"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

export default function CsvExportsPage() {
  const [loading, setLoading] = useState(false)

  const downloadCsv = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/csv-exports?status=UNRESOLVED')
      if (!res.ok) {
        if (res.status === 404) {
          toast.error("No unresolved cases found to export.")
          return
        }
        throw new Error("Failed to download CSV")
      }
      
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `unresolved_cases_export_${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast.success("CSV Downloaded successfully!")
    } catch (error) {
      console.error(error)
      toast.error("An error occurred while generating the CSV.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppLayout>
      <div className="flex-1 space-y-4 p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">CSV Exports</h2>
        </div>
        
        <div className="p-6 border rounded-lg bg-card shadow-sm max-w-xl">
          <h3 className="text-xl font-semibold mb-2">Unresolved Cases Export</h3>
          <p className="text-muted-foreground mb-6">
            Generate and download a CSV file containing all cases that have completed their digital strategy workflow and remain UNRESOLVED.
          </p>
          
          <Button onClick={downloadCsv} disabled={loading} className="gap-2">
            <Download className="h-4 w-4" />
            {loading ? "Generating..." : "Download CSV"}
          </Button>
        </div>
      </div>
    </AppLayout>
  )
}
