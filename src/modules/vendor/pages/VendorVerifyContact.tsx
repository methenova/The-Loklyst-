import { useState, useEffect } from "react"
import { Box } from "lucide-react"
import { useSearchParams, useNavigate } from "react-router-dom"


import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function VendorVerifyContact() {
  const [searchParams] = useSearchParams()
  const email = searchParams.get("email")
  const navigate = useNavigate()

  // For testing purposes: dynamically generated dummy OTPs
  const [expectedEmailOtp, setExpectedEmailOtp] = useState("")
  const [expectedMobileOtp, setExpectedMobileOtp] = useState("")

  useEffect(() => {
    // Generate random 6-digit codes
    setExpectedEmailOtp(Math.floor(100000 + Math.random() * 900000).toString())
    setExpectedMobileOtp(Math.floor(100000 + Math.random() * 900000).toString())
  }, [])

  const [isLoading, setIsLoading] = useState(false)
  const [emailOtp, setEmailOtp] = useState("")
  const [mobileOtp, setMobileOtp] = useState("")
  const [error, setError] = useState<string | null>(null)

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault()
    if (!email) {
      setError("No email address provided for verification.")
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      
      // Dummy SMS check
      if (mobileOtp !== expectedMobileOtp) {
        setError(`Invalid mobile verification code. (Hint: use ${expectedMobileOtp})`)
        setIsLoading(false)
        return
      }

      // Dummy Email check
      if (emailOtp !== expectedEmailOtp) {
        setError(`Invalid email verification code. (Hint: use ${expectedEmailOtp})`)
        setIsLoading(false)
        return
      }

      navigate(`/vendor/business-info?email=${encodeURIComponent(email)}`)
    } catch (err) {
      console.error(err)
      setError("An unexpected error occurred. Please try again.")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#f7f9fc] relative overflow-hidden font-sans py-12">
      {/* Blue Dot Grid Background */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: 'radial-gradient(#2563eb 1.5px, transparent 1.5px)',
          backgroundSize: '48px 48px'
        }}
      />

      <div className="z-10 w-full max-w-md flex flex-col items-center">
        {/* Logo */}
        <div className="mb-6 flex items-center justify-center">
          <Box className="h-8 w-8 text-gray-800" strokeWidth={1.5} />
        </div>

        {/* Card Container with brackets */}
        <div className="relative w-full">
          {/* Top-left bracket */}
          <div className="absolute -top-3 -left-3 w-8 h-8 border-t-2 border-l-2 border-[#00638a] rounded-tl-sm z-0" />
          {/* Bottom-right bracket */}
          <div className="absolute -bottom-3 -right-3 w-8 h-8 border-b-2 border-r-2 border-[#00638a] rounded-br-sm z-0" />

          {/* White Card */}
          <div className="bg-white rounded-md shadow-sm border border-gray-100 p-8 w-full relative z-10">
            {/* Development Mode Banner */}
            <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-800 text-center">
              <p className="font-semibold mb-1">Development Mode OTPs:</p>
              <p>Email Code: <span className="font-mono font-bold tracking-widest">{expectedEmailOtp}</span></p>
              <p>Mobile Code: <span className="font-mono font-bold tracking-widest">{expectedMobileOtp}</span></p>
            </div>

            <div className="flex flex-col items-center text-center mb-8">
              <h1 className="text-2xl font-semibold text-slate-900 mb-2">
                Verify Email/Mobile
              </h1>
              <p className="text-sm text-slate-500">
                Please enter the verification codes sent to {email || "your email"} and your mobile number.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleVerify} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-900">
                  Email Verification Code <span className="text-red-500">*</span>
                </label>
                <Input 
                  placeholder="Enter 6-digit code" 
                  value={emailOtp}
                  onChange={(e) => setEmailOtp(e.target.value)}
                  maxLength={6}
                  required
                  className="h-10 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#00638a] text-center tracking-widest text-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-900">
                  Mobile Verification Code <span className="text-red-500">*</span>
                </label>
                <Input 
                  placeholder="Enter 6-digit code" 
                  value={mobileOtp}
                  onChange={(e) => setMobileOtp(e.target.value)}
                  maxLength={6}
                  required
                  className="h-10 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#00638a] text-center tracking-widest text-lg"
                />
              </div>

              <div className="pt-2">
                <Button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full bg-[#00638a] hover:bg-[#005273] text-white h-10 font-semibold rounded-md disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isLoading ? "VERIFYING..." : "VERIFY"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
