"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowRight, Loader2 } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const [loginId, setLoginId] = useState("")
  const [password, setPassword] = useState("")
  const [errorMsg, setErrorMsg] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorMsg("")
    
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login_id: loginId, password })
      })

      const data = await res.json()

      if (!res.ok) {
        setErrorMsg(data.error || "Login failed")
      } else {
        router.push("/")
      }
    } catch (err) {
      setErrorMsg("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 p-4 font-sans relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-600/10 blur-[120px]" />
      </div>

      <div className="w-full max-w-md bg-zinc-900/80 backdrop-blur-2xl border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl relative z-10 p-8 md:p-10 flex flex-col items-center">
        
        {/* SBFC Logo */}
        <div className="flex flex-col items-center justify-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20 mb-4">
            <span className="text-2xl font-black text-white tracking-tighter">S</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">SBFC</h1>
          <p className="text-zinc-500 text-sm mt-1">Digital Collections Platform</p>
        </div>

        {/* Login Form */}
        <div className="w-full space-y-8">
          <form onSubmit={handleLogin} className="space-y-6">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center font-medium">
                {errorMsg}
              </div>
            )}
            <div className="space-y-5">
              <div className="space-y-2.5">
                <Label htmlFor="login_id" className="text-zinc-300 font-medium">Login ID</Label>
                <Input 
                  id="login_id" 
                  type="text" 
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="e.g. admin" 
                  required 
                  className="bg-zinc-950/50 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 h-12 px-4 rounded-xl transition-all"
                />
              </div>
              
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-zinc-300 font-medium">Password</Label>
                  <a href="#" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors font-medium">
                    Forgot password?
                  </a>
                </div>
                <Input 
                  id="password" 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  required 
                  className="bg-zinc-950/50 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 h-12 px-4 rounded-xl transition-all"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3 pt-1">
              <Checkbox 
                id="remember" 
                className="border-zinc-700 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 rounded" 
              />
              <label
                htmlFor="remember"
                className="text-sm font-medium leading-none text-zinc-400 peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer select-none"
              >
                Remember me for 30 days
              </label>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-[15px] rounded-xl transition-all group shadow-lg shadow-indigo-900/20 mt-4"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="ml-2 h-4 w-4 opacity-70 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
      
      <div className="text-center text-sm text-zinc-600 mt-8">
        &copy; {new Date().getFullYear()} SBFC Finance. All rights reserved.
      </div>
    </div>
  )
}
