import { Box, CheckCircle2, Clock, MapPin, Building, ShieldCheck, Mail, FileText, ChevronRight, CheckCircle, CircleDashed, AlertCircle } from "lucide-react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

export function VendorVerificationPending() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const email = searchParams.get("email")
  
  const [request, setRequest] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [linkExpired, setLinkExpired] = useState(false)

  useEffect(() => {
    const fetchRequest = async () => {
      if (!email) {
        setIsLoading(false)
        return
      }
      
      try {
        const { data, error } = await supabase
          .from('vendor_requests')
          .select('*')
          .eq('owner_email', email)
          .order('created_at', { ascending: false })
          .limit(1)
          .single()
          
        if (data) {
          if (data.status === 'approved') {
            if (data.verification_status?.approval_viewed) {
              setLinkExpired(true)
              setIsLoading(false)
              return
            } else {
              await supabase.from('vendor_requests').update({
                verification_status: {
                  ...data.verification_status,
                  approval_viewed: true
                }
              }).eq('application_id', data.application_id)
            }
          }
          setRequest(data)
        }
      } catch (err) {
        console.error("Error fetching request:", err)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchRequest()

    // Realtime subscription
    const channel = supabase.channel('custom-all-channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'vendor_requests', filter: `owner_email=eq.${email}` },
        (payload) => {
          setRequest(payload.new)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [email])

  const docsVerified = request?.verification_status?.documents
  const businessVerified = request?.verification_status?.business
  const adminApproved = request?.status === 'approved'
  const isRejected = request?.status === 'rejected'

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">Loading...</div>
  }

  if (linkExpired) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC]">
        <AlertCircle className="w-12 h-12 text-amber-500 mb-4" />
        <h2 className="text-xl font-bold">Link Expired</h2>
        <p className="text-slate-500 mt-2 text-center max-w-md">
          This approval status link has already been viewed and is no longer valid for security reasons.
        </p>
        <Button onClick={() => navigate("/vendor/login")} className="mt-6 bg-[#2563EB] hover:bg-blue-700 text-white">
          Go to Login
        </Button>
      </div>
    )
  }

  if (!request) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC]">
        <AlertCircle className="w-12 h-12 text-amber-500 mb-4" />
        <h2 className="text-xl font-bold">No application found</h2>
        <p className="text-slate-500 mt-2">Could not find a vendor application for this email.</p>
        <Button onClick={() => navigate("/vendor/login")} className="mt-6">Back to Login</Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen w-full flex bg-[#F8FAFC] text-[#0F172A] font-sans relative overflow-hidden">
      
      {/* Background gradients for premium feel */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50/50 to-transparent pointer-events-none" />
      <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-40 -left-20 w-[300px] h-[300px] bg-green-100/30 rounded-full blur-3xl pointer-events-none" />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 z-10 w-full">
        
        {/* Top Logo */}
        <div className="absolute top-8 left-8 flex items-center space-x-2">
          <Box className="h-7 w-7 text-blue-600" strokeWidth={2} />
          <span className="font-bold text-xl tracking-tight text-slate-800">Loklyst</span>
        </div>

        {/* Two column layout on Desktop */}
        <div className="max-w-6xl w-full flex flex-col lg:flex-row items-stretch justify-center gap-8 lg:gap-12 mt-12 lg:mt-0">
          
          {/* Left Column: Status Card */}
          <div className="w-full lg:w-[600px] bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden flex flex-col">
            
            {/* Top Success Header */}
            <div className="p-8 text-center border-b border-slate-50 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-green-400 to-blue-500" />
              
              <div className="flex flex-col items-center justify-center">
                <div className="flex items-center justify-center w-16 h-16 bg-green-50 rounded-full mb-4 shadow-sm border border-green-100">
                  <CheckCircle2 className="w-8 h-8 text-[#22C55E]" strokeWidth={2.5} />
                </div>
                
                <div className="inline-block px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full mb-4 border border-blue-100">
                  Application Received
                </div>
              </div>
              
              <h1 className="text-2xl lg:text-3xl font-bold tracking-tight mb-2 text-slate-900">
                {adminApproved ? "Registration Approved" : isRejected ? "Registration Rejected" : "Registration Submitted Successfully"}
              </h1>
              <p className="text-slate-500 text-sm lg:text-base max-w-md mx-auto">
                {adminApproved 
                  ? "Your vendor application has been approved by our team."
                  : isRejected
                  ? "Your vendor application was unfortunately rejected."
                  : "Your vendor application has been submitted and is currently under review by our team."}
              </p>
            </div>

            <div className="p-8 flex-1 bg-white">
              
              {/* Application Details Grid */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-500 font-medium mb-1">Application Status</p>
                  <div className={`flex items-center font-semibold text-sm ${adminApproved ? 'text-green-600' : isRejected ? 'text-red-600' : 'text-[#F59E0B]'}`}>
                    {adminApproved ? (
                      <CheckCircle2 className="w-4 h-4 mr-1.5" />
                    ) : isRejected ? (
                      <XCircle className="w-4 h-4 mr-1.5" />
                    ) : (
                      <Clock className="w-4 h-4 mr-1.5" />
                    )}
                    {adminApproved ? 'Approved' : isRejected ? 'Rejected' : 'Pending Verification'}
                  </div>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-500 font-medium mb-1">Application ID</p>
                  <p className="text-slate-900 font-semibold text-sm">{request.application_id}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-500 font-medium mb-1">Submitted On</p>
                  <p className="text-slate-900 font-semibold text-sm">
                    {new Date(request.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-500 font-medium mb-1">Estimated Review Time</p>
                  <p className="text-slate-900 font-semibold text-sm">24–48 Hours</p>
                </div>
              </div>

              {/* Message Box */}
              <div className={`border rounded-xl p-5 mb-8 flex items-start gap-4 ${adminApproved ? 'bg-green-50/50 border-green-100' : isRejected ? 'bg-red-50/50 border-red-100' : 'bg-blue-50/50 border-blue-100'}`}>
                <div className={`p-2 rounded-lg shrink-0 ${adminApproved ? 'bg-green-100' : isRejected ? 'bg-red-100' : 'bg-blue-100'}`}>
                  {adminApproved ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : isRejected ? <XCircle className="w-5 h-5 text-red-600" /> : <Mail className="w-5 h-5 text-blue-600" />}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {adminApproved ? (
                    <><span className="font-semibold text-slate-800">Your application has been approved.</span> Welcome to Loklyst! You can now access your vendor dashboard.</>
                  ) : isRejected ? (
                    <><span className="font-semibold text-slate-800">Your application was rejected.</span> Please contact support for more details.</>
                  ) : (
                    <><span className="font-semibold text-slate-800">Thank you for registering with Loklyst.</span> Our verification team is reviewing your business details, bank information, and uploaded documents. You will receive an email and SMS notification once the verification process is completed.</>
                  )}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button 
                  className="flex-1 bg-[#2563EB] hover:bg-blue-700 text-white shadow-sm shadow-blue-200 h-11 text-sm font-semibold rounded-lg transition-all"
                  onClick={() => {}}
                >
                  Track Application Status
                </Button>
                <Button 
                  variant="outline"
                  className="flex-1 border-slate-200 text-slate-700 hover:bg-slate-50 h-11 text-sm font-semibold rounded-lg"
                  onClick={() => {}}
                >
                  Contact Support
                </Button>
              </div>
              
              <div className="text-center mt-6">
                <button 
                  onClick={() => navigate("/vendor/login")}
                  className="text-sm text-slate-500 hover:text-slate-800 font-medium transition-colors"
                >
                  Logout
                </button>
              </div>

            </div>
          </div>

          {/* Right Column: Timeline & Illustration (Desktop Only) */}
          <div className="hidden lg:flex flex-col w-[380px] shrink-0 gap-6">
            
            {/* Timeline Card */}
            <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-6">
              <h3 className="font-semibold text-slate-900 mb-6 flex items-center">
                Review Process Timeline
                {adminApproved ? (
                  <span className="ml-auto inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-green-50 text-green-700 border border-green-100">
                    Completed
                  </span>
                ) : isRejected ? (
                  <span className="ml-auto inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-red-50 text-red-700 border border-red-100">
                    Rejected
                  </span>
                ) : (
                  <span className="ml-auto inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-100">
                    In Progress
                  </span>
                )}
              </h3>
              
              <div className="relative pl-6 border-l-2 border-slate-100 space-y-7 ml-2">
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 bg-white rounded-full">
                    <CheckCircle className="w-5 h-5 text-[#22C55E]" />
                  </div>
                  <p className="text-sm font-medium text-slate-900 leading-none">Registration Submitted</p>
                  <p className="text-xs text-slate-500 mt-1">Completed successfully</p>
                </div>
                
                <div className="relative">
                  <div className="absolute -left-[31px] top-0 bg-white rounded-full">
                    {docsVerified ? (
                      <CheckCircle className="w-5 h-5 text-[#22C55E]" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-[#2563EB] flex items-center justify-center">
                        <div className="w-2 h-2 bg-[#2563EB] rounded-full animate-pulse" />
                      </div>
                    )}
                  </div>
                  <p className={`text-sm font-semibold leading-none ${docsVerified ? 'text-slate-900' : 'text-[#2563EB]'}`}>Documents Verification</p>
                  <p className={`text-xs mt-1 ${docsVerified ? 'text-slate-500' : 'text-[#2563EB]/70'}`}>
                    {docsVerified ? 'Verified successfully' : 'Currently under review'}
                  </p>
                </div>
                
                <div className="relative">
                  <div className={`absolute -left-[31px] top-0 bg-white rounded-full ${!docsVerified && !businessVerified ? 'text-slate-300' : ''}`}>
                    {businessVerified ? (
                      <CheckCircle className="w-5 h-5 text-[#22C55E]" />
                    ) : docsVerified ? (
                      <div className="w-5 h-5 rounded-full border-2 border-[#2563EB] flex items-center justify-center">
                        <div className="w-2 h-2 bg-[#2563EB] rounded-full animate-pulse" />
                      </div>
                    ) : (
                      <CircleDashed className="w-5 h-5" />
                    )}
                  </div>
                  <p className={`text-sm font-medium leading-none ${businessVerified ? 'text-slate-900' : docsVerified ? 'text-[#2563EB] font-semibold' : 'text-slate-400'}`}>Business Verification</p>
                  {docsVerified && !businessVerified && <p className="text-xs text-[#2563EB]/70 mt-1">In progress</p>}
                </div>
                
                <div className="relative">
                  <div className={`absolute -left-[31px] top-0 bg-white rounded-full ${!businessVerified && !adminApproved ? 'text-slate-300' : ''}`}>
                    {adminApproved ? (
                      <CheckCircle className="w-5 h-5 text-[#22C55E]" />
                    ) : businessVerified && !isRejected ? (
                      <div className="w-5 h-5 rounded-full border-2 border-[#2563EB] flex items-center justify-center">
                        <div className="w-2 h-2 bg-[#2563EB] rounded-full animate-pulse" />
                      </div>
                    ) : (
                      <CircleDashed className="w-5 h-5" />
                    )}
                  </div>
                  <p className={`text-sm font-medium leading-none ${adminApproved ? 'text-slate-900' : businessVerified ? 'text-[#2563EB] font-semibold' : 'text-slate-400'}`}>Admin Approval</p>
                  {isRejected && <p className="text-xs text-red-500 mt-1">Application Rejected</p>}
                </div>

                <div className="relative">
                  <div className={`absolute -left-[31px] top-0 bg-white rounded-full ${!adminApproved ? 'text-slate-300' : ''}`}>
                    {adminApproved ? (
                      <CheckCircle className="w-5 h-5 text-[#22C55E]" />
                    ) : (
                      <CircleDashed className="w-5 h-5" />
                    )}
                  </div>
                  <p className={`text-sm font-medium leading-none ${adminApproved ? 'text-slate-900' : 'text-slate-400'}`}>Vendor Dashboard Access</p>
                  {adminApproved && (
                    <div className="mt-2 text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-2">
                      <span className="font-semibold text-slate-700">Approval completed.</span> You may now login. Your credentials have been sent to your email ID. Please do not share them with anyone.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Illustration Card */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-[0_8px_30px_rgb(37,99,235,0.2)] p-6 text-white relative overflow-hidden flex-1 flex flex-col justify-between min-h-[220px]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-2xl -mr-20 -mt-20" />
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-white opacity-10 rounded-full blur-xl -ml-10 -mb-10" />
              
              <div className="relative z-10 space-y-4">
                <div className="flex space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner border border-white/10">
                    <ShieldCheck className="w-5 h-5 text-white" />
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center shadow-inner border border-white/5">
                    <FileText className="w-5 h-5 text-blue-100" />
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center shadow-inner border border-white/5">
                    <Building className="w-5 h-5 text-blue-100" />
                  </div>
                </div>
                
                <div>
                  <h4 className="text-lg font-semibold mb-1">Secure Identity Verification</h4>
                  <p className="text-blue-100 text-xs leading-relaxed opacity-90">
                    Your documents and business data are heavily encrypted and securely stored following enterprise-grade protocols.
                  </p>
                </div>
              </div>
              
              <div className="relative z-10 mt-6 flex items-center text-xs font-medium text-blue-100 hover:text-white cursor-pointer transition-colors w-fit group">
                Learn about our security
                <ChevronRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
