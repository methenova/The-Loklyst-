import { Heart, Box, CheckCircle2, Clock, MapPin, Building, ShieldCheck, Mail, FileText, ChevronRight, CheckCircle, CircleDashed, AlertCircle, XCircle, UploadCloud, Loader2, Headset, Lock, AlertTriangle, Info, Send, Globe, ChevronDown, Check, PartyPopper, User, Store, Calendar, Users, ShoppingBag, Grid, Download, Settings, Tag } from "lucide-react"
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
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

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
  const isResubmissionRequested = request?.status === 'action_required'
  const totalDocs = request?.documents?.length || 0
  const verifiedDocsCount = request?.documents?.filter((d: any) => d.status === 'verified').length || 0
  const rejectedDocsCount = request?.documents?.filter((d: any) => d.status === 'rejected').length || 0
  const pendingDocsCount = request?.documents?.filter((d: any) => d.status === 'pending').length || 0

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, docIdx: number, type: string) => {
    const file = e.target.files?.[0]
    if (!file || !request || !request.documents) return

    try {
      setIsUploading(true)
      setUploadError(null)
      
      const vendorId = request.owner_email // Just using email as a folder since we don't have vendorId easily here, or we can find it
      const fileExt = file.name.split('.').pop()
      const filePath = `${vendorId}/${type}-${Date.now()}.${fileExt}`
      
      const bucket = type === 'cancelled_cheque' ? 'vendor_bank_documents' : 'vendor_documents'
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const newDocs = [...request.documents]
      newDocs[docIdx] = {
        ...newDocs[docIdx],
        file_path: filePath,
        status: 'pending',
        rejection_reason: null,
        name: file.name
      }

      const { error: dbError } = await supabase.from('vendor_requests').update({ documents: newDocs }).eq('application_id', request.application_id)
      if (dbError) throw dbError

      setRequest({ ...request, documents: newDocs })
      alert("Document uploaded successfully.")
    } catch (err: any) {
      console.error("Upload error:", err)
      setUploadError(`Failed to upload: ${err.message}`)
    } finally {
      setIsUploading(false)
    }
  }

  const handleResubmit = async () => {
    if (!request) return
    try {
      setIsUploading(true)
      const { error } = await supabase.from('vendor_requests').update({ status: 'pending', rejection_reason: null }).eq('application_id', request.application_id)
      if (error) throw error
      alert("Documents submitted for review successfully.")
      setRequest({ ...request, status: 'pending', rejection_reason: null })
    } catch (err: any) {
      console.error(err)
      alert("Failed to resubmit: " + err.message)
    } finally {
      setIsUploading(false)
    }
  }

  const hasRejectedDocs = request?.documents?.some((doc: any) => doc.status === 'rejected')
  const allRejectedResolved = request?.status === 'action_required' && !hasRejectedDocs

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
        
        {/* Header */}
        <div className="flex items-center justify-between w-full mb-6 max-w-[1200px]">
          <div className="flex items-center space-x-2">
            <Box className="h-7 w-7 text-blue-600" strokeWidth={2} />
            <span className="font-bold text-xl tracking-tight text-slate-800">Loklyst</span>
          </div>
          <div className="flex items-center text-[13px] font-semibold text-slate-600 space-x-4">
            <div className="flex items-center space-x-1.5 cursor-pointer hover:text-slate-900 transition-colors">
              <Headset className="w-4 h-4" />
              <span>Need Help?</span>
            </div>
            <div className="w-px h-4 bg-slate-200"></div>
            <div className="flex items-center space-x-1.5 cursor-pointer hover:text-slate-900 transition-colors">
              <Globe className="w-4 h-4" />
              <span>English</span>
              <ChevronDown className="w-3.5 h-3.5 ml-0.5" />
            </div>
          </div>
        </div>

        {/* Two column layout on Desktop */}
        <div className="w-full flex flex-col lg:flex-row lg:items-stretch lg:justify-center gap-8 lg:gap-10 pb-12 max-w-[1200px]">
          
          {/* Left Column / Main Card */}
          <div className={`w-full lg:flex-1 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden flex flex-col`}>
            
            {adminApproved ? (
              <div className="p-10 flex-1 bg-white flex flex-col items-center">
                
                {/* Success Icon */}
                <div className="relative mb-6 mt-4">
                  {/* Confetti dots */}
                  <div className="absolute -top-4 -left-6 w-1.5 h-1.5 bg-green-400 rounded-full" />
                  <div className="absolute top-8 -left-8 w-2 h-2 bg-orange-400 rounded-full" />
                  <div className="absolute top-2 -right-8 w-1.5 h-1.5 bg-blue-500 rounded-full" />
                  <div className="absolute top-10 -right-6 w-2 h-2 bg-green-400 transform rotate-45" />
                  <div className="absolute -bottom-2 -left-2 w-1.5 h-1.5 bg-orange-400 transform rotate-12" />
                  <div className="absolute -bottom-4 right-2 w-1.5 h-1.5 bg-orange-500 rounded-full" />
                  
                  <div className="w-20 h-20 bg-[#22C55E] rounded-full flex items-center justify-center shadow-lg shadow-green-200">
                    <Check className="w-10 h-10 text-white stroke-[4]" />
                  </div>
                </div>

                {/* Badge */}
                <div className="bg-[#F0FDF4] text-green-700 font-bold px-4 py-1.5 rounded-full text-[13px] mb-6 border border-green-100">
                  Approval Complete
                </div>

                <h1 className="text-3xl font-extrabold text-slate-900 mb-3 tracking-tight">
                  Vendor Account <span className="text-[#16A34A]">Approved!</span>
                </h1>
                
                <p className="text-slate-600 font-medium text-[15px] mb-8 max-w-md text-center leading-relaxed">
                  Welcome to Loklyst! Your business has been successfully verified and approved.
                </p>

                {/* Info Cards Grid */}
                <div className="grid grid-cols-2 gap-4 w-full mb-8">
                  <div className="bg-slate-50/50 rounded-xl p-5 border border-slate-100 flex items-center gap-4">
                    <div className="bg-green-50 w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-green-100">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="text-left">
                      <p className="text-slate-500 text-[12px] font-semibold mb-0.5">Application Status</p>
                      <p className="text-green-600 font-bold text-[15px]">Approved</p>
                    </div>
                  </div>
                  <div className="bg-slate-50/50 rounded-xl p-5 border border-slate-100 flex items-center gap-4">
                    <div className="bg-blue-50 w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-blue-100">
                      <User className="w-5 h-5 text-[#2563EB]" />
                    </div>
                    <div className="text-left">
                      <p className="text-slate-500 text-[12px] font-semibold mb-0.5">Vendor ID</p>
                      <p className="text-slate-900 font-bold text-[15px]">VND-10001</p>
                    </div>
                  </div>
                  <div className="bg-slate-50/50 rounded-xl p-5 border border-slate-100 flex items-center gap-4">
                    <div className="bg-green-50 w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-green-100">
                      <Store className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="text-left">
                      <p className="text-slate-500 text-[12px] font-semibold mb-0.5">Business Name</p>
                      <p className="text-slate-900 font-bold text-[15px]">Grace Dental Lab</p>
                    </div>
                  </div>
                  <div className="bg-slate-50/50 rounded-xl p-5 border border-slate-100 flex items-center gap-4">
                    <div className="bg-blue-50 w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-blue-100">
                      <Calendar className="w-5 h-5 text-[#2563EB]" />
                    </div>
                    <div className="text-left">
                      <p className="text-slate-500 text-[12px] font-semibold mb-0.5">Approval Date</p>
                      <p className="text-slate-900 font-bold text-[15px] leading-tight">21 Jul 2026</p>
                      <p className="text-slate-500 text-[11px] font-medium mt-0.5">03:45 PM</p>
                    </div>
                  </div>
                </div>

                {/* Congratulations Box */}
                <div className="w-full bg-[#F5FBF6] border border-green-100 rounded-xl p-6 mb-10 flex flex-col items-start text-left">
                  <div className="flex items-start gap-4 mb-5">
                    <div className="shrink-0 mt-0.5">
                      <PartyPopper className="w-7 h-7 text-[#16A34A]" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-green-700 mb-1">Congratulations!</h3>
                      <p className="text-slate-700 font-medium text-[13px]">Your business verification has been completed successfully.</p>
                    </div>
                  </div>
                  <p className="text-slate-700 font-medium mb-5 text-[13px]">You can now access your vendor dashboard and start managing:</p>
                  
                  <div className="grid grid-cols-5 gap-2 w-full">
                    <div className="flex flex-col items-center gap-2 text-center">
                      <div className="bg-green-100/50 w-9 h-9 rounded-lg flex items-center justify-center border border-green-100">
                        <Store className="w-4 h-4 text-green-600" />
                      </div>
                      <span className="text-[11px] font-semibold text-slate-700 leading-tight">Branches</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 text-center">
                      <div className="bg-green-100/50 w-9 h-9 rounded-lg flex items-center justify-center border border-green-100">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                      </div>
                      <span className="text-[11px] font-semibold text-slate-700 leading-tight">Products<br/>& Services</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 text-center">
                      <div className="bg-green-100/50 w-9 h-9 rounded-lg flex items-center justify-center border border-green-100">
                        <User className="w-4 h-4 text-green-600" />
                      </div>
                      <span className="text-[11px] font-semibold text-slate-700 leading-tight">Staff<br/>Members</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 text-center">
                      <div className="bg-green-100/50 w-9 h-9 rounded-lg flex items-center justify-center border border-green-100">
                        <Box className="w-4 h-4 text-green-600" />
                      </div>
                      <span className="text-[11px] font-semibold text-slate-700 leading-tight">Orders &<br/>Bookings</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 text-center">
                      <div className="bg-green-100/50 w-9 h-9 rounded-lg flex items-center justify-center border border-green-100">
                        <Tag className="w-4 h-4 text-green-600" />
                      </div>
                      <span className="text-[11px] font-semibold text-slate-700 leading-tight">Coupons &<br/>Promotions</span>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-green-200/50 text-center">
                    <p className="text-slate-700 font-medium text-[13px]">
                      Your login credentials have been sent to your registered email. <br/>
                      <span className="font-bold text-red-600 mt-1 inline-block">Please do not share your ID and password with anyone.</span>
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="w-full space-y-3">
                  <Button className="w-full bg-[#2563EB] hover:bg-blue-700 text-white font-bold h-12 text-[14px] rounded-lg shadow-sm transition-all" onClick={() => navigate("/vendor/dashboard")}>
                    <Grid className="w-4 h-4 mr-2" />
                    Go to Vendor Dashboard
                  </Button>
                  <div className="flex gap-3">
                    <Button variant="outline" className="flex-1 font-bold text-[#2563EB] border-blue-100 bg-white hover:bg-blue-50 h-11 text-[13px] rounded-lg shadow-sm" onClick={() => window.print()}>
                      <Download className="w-4 h-4 mr-2 text-[#2563EB]" /> Download Approval Letter
                    </Button>
                    <Button variant="outline" className="flex-1 font-bold text-[#2563EB] border-blue-100 bg-white hover:bg-blue-50 h-11 text-[13px] rounded-lg shadow-sm">
                      <Settings className="w-4 h-4 mr-2 text-[#2563EB]" /> Complete Business Setup
                    </Button>
                  </div>
                  <div className="text-center pt-3">
                    <button onClick={() => navigate("/vendor/login")} className="text-slate-500 hover:text-slate-800 font-bold text-[13px] underline underline-offset-4">
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            ) : isResubmissionRequested ? (
              <div className="p-8 flex-1 bg-white">
                <div className="flex justify-between items-start mb-2">
                  <h1 className="text-2xl font-bold text-slate-900">Document Resubmission Required</h1>
                  <span className="inline-flex items-center px-3 py-1 rounded text-[13px] font-semibold bg-white text-orange-500 border border-orange-200 shadow-sm">
                    <AlertTriangle className="w-4 h-4 mr-1.5" /> Action Required
                  </span>
                </div>
                <p className="text-sm text-slate-600 mb-6 font-medium">Some documents require correction before your application can be approved.</p>
                
                {/* Message Box */}
                <div className="bg-[#FFFDF5] border border-[#FDE6B5] rounded-xl p-5 mb-8 flex items-start gap-4">
                  <div className="bg-[#FFF4D4] p-2.5 rounded-full shrink-0">
                    <Mail className="w-5 h-5 text-amber-700" />
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed pt-0.5 font-medium">
                    Please review the comments below and upload the correct documents.<br />
                    Once submitted, our team will review them within 24-48 hours.
                  </p>
                </div>

                {/* Verified Documents */}
                {verifiedDocsCount > 0 && (
                  <div className="mb-6 border border-slate-200 rounded-xl bg-white p-6 pb-0">
                    <div className="flex items-center gap-3 mb-1">
                      <CheckCircle className="w-6 h-6 text-green-500 fill-green-50" />
                      <h3 className="text-lg font-bold text-slate-900">Verified Documents (No Action Required)</h3>
                    </div>
                    <p className="text-sm text-slate-500 mb-5 ml-9 font-medium">These documents have been verified and accepted.</p>
                    <div className="ml-9 border border-slate-200 rounded-lg overflow-hidden mb-6 bg-white">
                      {request.documents.filter((d: any) => d.status === 'verified').map((doc: any, idx: number, arr: any[]) => {
                        const docName = doc.name || (doc.document_type ? doc.document_type.replace('_', ' ').toUpperCase() : 'Document');
                        return (
                          <div key={idx} className={`flex items-center justify-between p-4 bg-white ${idx !== arr.length - 1 ? 'border-b border-slate-100' : ''}`}>
                            <div className="flex items-center gap-4">
                              <div className="bg-green-50/50 p-2.5 rounded-lg text-green-500 border border-green-100">
                                <FileText className="w-5 h-5" />
                              </div>
                              <span className="font-bold text-slate-900 text-sm">{docName}</span>
                            </div>
                            <div className="flex items-center gap-6">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold bg-green-50 text-green-600 border border-green-200 uppercase tracking-wide">
                                <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Verified
                              </span>
                              <Lock className="w-5 h-5 text-slate-400" />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Pending Documents */}
                {pendingDocsCount > 0 && (
                  <div className="mb-6 border border-slate-200 rounded-xl bg-white p-6 pb-0">
                    <div className="flex items-center gap-3 mb-1">
                      <Clock className="w-6 h-6 text-blue-500 fill-blue-50" />
                      <h3 className="text-lg font-bold text-slate-900">Pending Review</h3>
                    </div>
                    <p className="text-sm text-slate-500 mb-5 ml-9 font-medium">These documents are awaiting review by our team.</p>
                    <div className="ml-9 border border-slate-200 rounded-lg overflow-hidden mb-6 bg-white">
                      {request.documents.filter((d: any) => d.status === 'pending').map((doc: any, idx: number, arr: any[]) => {
                        const docName = doc.name || (doc.document_type ? doc.document_type.replace('_', ' ').toUpperCase() : 'Document');
                        return (
                          <div key={idx} className={`flex items-center justify-between p-4 bg-white ${idx !== arr.length - 1 ? 'border-b border-slate-100' : ''}`}>
                            <div className="flex items-center gap-4">
                              <div className="bg-blue-50/50 p-2.5 rounded-lg text-blue-500 border border-blue-100">
                                <FileText className="w-5 h-5" />
                              </div>
                              <span className="font-bold text-slate-900 text-sm">{docName}</span>
                            </div>
                            <div className="flex items-center gap-6">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold bg-blue-50 text-blue-600 border border-blue-200 uppercase tracking-wide">
                                <Clock className="w-3.5 h-3.5 mr-1.5" /> Pending
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Rejected Documents */}
                {rejectedDocsCount > 0 && (
                  <div className="mb-8 border border-slate-200 rounded-xl bg-white p-6 pb-0">
                    <div className="flex items-center gap-3 mb-1">
                      <AlertCircle className="w-6 h-6 text-red-500 fill-red-50" />
                      <h3 className="text-lg font-bold text-slate-900">Documents Requiring Resubmission</h3>
                    </div>
                    <p className="text-sm text-slate-500 mb-5 ml-9 font-medium">Please upload the correct documents as per the admin comments.</p>
                    
                    {uploadError && (
                      <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm ml-9 font-medium">
                        {uploadError}
                      </div>
                    )}

                    <div className="ml-9 border border-red-100 rounded-lg overflow-hidden mb-6 bg-[#FFF9F9]">
                      {request.documents.filter((d: any) => d.status === 'rejected').map((doc: any, idx: number, arr: any[]) => {
                        const docName = doc.name || (doc.document_type ? doc.document_type.replace('_', ' ').toUpperCase() : 'Document');
                        // Use original index for unique ID
                        const docIdx = request.documents.findIndex((d: any) => d.id === doc.id);
                        return (
                          <div key={docIdx} className={`p-5 ${idx !== arr.length - 1 ? 'border-b border-red-100' : ''}`}>
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                              <div className="flex gap-4">
                                <div className="bg-red-100/50 p-3 rounded-xl text-red-600 shrink-0 border border-red-50 h-12 flex items-center justify-center">
                                  <FileText className="w-6 h-6" />
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-900 text-base mb-1.5">
                                    {docName}
                                  </h4>
                                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-red-100/80 text-red-700 mb-3">
                                    Rejected
                                  </span>
                                  <p className="text-sm text-slate-900 font-medium mb-0.5">Reason:</p>
                                  <p className="text-sm text-slate-700 font-medium">{doc.rejection_reason}</p>
                                </div>
                              </div>
                              
                              <div className="flex flex-col items-center md:items-end shrink-0 gap-1.5 w-full md:w-auto mt-2 md:mt-0">
                                <input 
                                  type="file" 
                                  id={`upload-${docIdx}`} 
                                  className="hidden" 
                                  onChange={(e) => handleFileUpload(e, docIdx, doc.document_type)}
                                  accept=".pdf,.jpg,.jpeg,.png"
                                  disabled={isUploading}
                                />
                                <label 
                                  htmlFor={`upload-${docIdx}`}
                                  className={`cursor-pointer inline-flex items-center justify-center px-4 py-2 border rounded-lg text-sm font-semibold transition-colors w-full md:w-auto ${
                                    isUploading 
                                      ? 'opacity-50 cursor-not-allowed bg-slate-50 text-slate-500 border-slate-200' 
                                      : 'text-blue-600 bg-white hover:bg-blue-50 border-blue-200 hover:border-blue-300 shadow-sm'
                                  }`}
                                >
                                  {isUploading ? (
                                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading...</>
                                  ) : (
                                    <><UploadCloud className="w-4 h-4 mr-2" /> Upload New Document</>
                                  )}
                                </label>
                                <span className="text-[11px] text-slate-400 font-medium">PDF, JPG, PNG (Max 5MB)</span>
                                {doc.file_path && (
                                  <span className="text-[11px] text-red-500 mt-2 font-medium">Current file: {doc.file_path.split('/').pop()}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
                
                {allRejectedResolved && (
                  <div className="mt-6 bg-[#F0FDF4] p-4 rounded-xl flex items-start space-x-3 border border-green-200 mb-6">
                    <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-green-900">Documents uploaded successfully.</p>
                      <p className="text-sm text-green-700 mt-1 font-medium">Please click Resubmit below to send them for review.</p>
                    </div>
                  </div>
                )}

                <div className="bg-[#F0F5FF] border border-blue-100 rounded-xl p-5 mb-8 flex items-start gap-4">
                  <div className="shrink-0 mt-0.5">
                    <Info className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 mb-1">Please ensure the document is clear, valid, and not expired.</p>
                    <p className="text-sm text-slate-600 font-medium">Blurry, cropped, or expired documents will cause further delays.</p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Button 
                    variant="outline"
                    className="flex-1 h-12 text-blue-600 border-slate-200 hover:bg-slate-50 font-semibold text-sm rounded-lg shadow-sm"
                    onClick={() => {}}
                  >
                    <Headset className="w-4 h-4 mr-2" /> Contact Support
                  </Button>
                  <Button 
                    className="flex-1 h-12 bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm rounded-lg shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={handleResubmit}
                    disabled={!allRejectedResolved || isUploading}
                  >
                    {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                    Resubmit Documents
                  </Button>
                </div>

                <div className="text-center mt-6 flex items-center justify-center gap-2 text-[13px] font-medium text-slate-500">
                  <Lock className="w-3.5 h-3.5" /> Your information is secure and encrypted
                </div>
              </div>
            ) : (
              <>
                {/* Top Success Header */}
                <div className="p-8 text-center border-b border-slate-50 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-green-400 to-blue-500" />
                  
                  <div className="flex flex-col items-center justify-center">
                    <div className={`flex items-center justify-center w-16 h-16 rounded-full mb-4 shadow-sm border ${adminApproved ? 'bg-green-50 border-green-100' : isRejected ? 'bg-red-50 border-red-100' : isResubmissionRequested ? 'bg-amber-50 border-amber-100' : 'bg-blue-50 border-blue-100'}`}>
                      {adminApproved ? (
                        <CheckCircle2 className="w-8 h-8 text-green-500" strokeWidth={2.5} />
                      ) : isRejected ? (
                        <XCircle className="w-8 h-8 text-red-500" strokeWidth={2.5} />
                      ) : isResubmissionRequested ? (
                        <AlertCircle className="w-8 h-8 text-amber-500" strokeWidth={2.5} />
                      ) : (
                        <Clock className="w-8 h-8 text-blue-500" strokeWidth={2.5} />
                      )}
                    </div>
                    
                    <div className={`inline-block px-3 py-1 text-xs font-semibold rounded-full mb-4 border ${adminApproved ? 'bg-green-50 text-green-700 border-green-100' : isRejected ? 'bg-red-50 text-red-700 border-red-100' : isResubmissionRequested ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                      {adminApproved ? 'Verification Complete' : isRejected ? 'Verification Failed' : isResubmissionRequested ? 'Action Required' : 'Application Received'}
                    </div>
                  </div>
                  
                  <h1 className="text-2xl lg:text-3xl font-bold tracking-tight mb-2 text-slate-900">
                    {adminApproved ? "Registration Approved" : isRejected ? "Registration Rejected" : isResubmissionRequested ? "Resubmission Requested" : "Registration Submitted Successfully"}
                  </h1>
                  <p className="text-slate-500 text-sm lg:text-base max-w-md mx-auto">
                    {adminApproved 
                      ? "Your vendor application has been approved by our team."
                      : isRejected
                      ? "Your vendor application was unfortunately rejected."
                      : isResubmissionRequested
                      ? "Our team has reviewed your application and requested some updates."
                      : "Your vendor application has been submitted and is currently under review by our team."}
                  </p>
                </div>

                <div className="p-8 flex-1 bg-white">
                  
                  {/* Application Details Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-xs text-slate-500 font-medium mb-1">Application Status</p>
                      <div className={`flex items-center font-semibold text-sm ${adminApproved ? 'text-green-600' : isRejected ? 'text-red-600' : isResubmissionRequested ? 'text-amber-600' : 'text-[#F59E0B]'}`}>
                        {adminApproved ? (
                          <CheckCircle2 className="w-4 h-4 mr-1.5" />
                        ) : isRejected ? (
                          <XCircle className="w-4 h-4 mr-1.5" />
                        ) : isResubmissionRequested ? (
                          <AlertCircle className="w-4 h-4 mr-1.5" />
                        ) : (
                          <Clock className="w-4 h-4 mr-1.5" />
                        )}
                        {adminApproved ? 'Approved' : isRejected ? 'Rejected' : isResubmissionRequested ? 'Resubmission Requested' : 'Pending Verification'}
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
                  <div className={`border rounded-xl p-5 mb-8 flex items-start gap-4 ${adminApproved ? 'bg-green-50/50 border-green-100' : isRejected ? 'bg-red-50/50 border-red-100' : isResubmissionRequested ? 'bg-amber-50/50 border-amber-100' : 'bg-blue-50/50 border-blue-100'}`}>
                    <div className={`p-2 rounded-lg shrink-0 ${adminApproved ? 'bg-green-100' : isRejected ? 'bg-red-100' : isResubmissionRequested ? 'bg-amber-100' : 'bg-blue-100'}`}>
                      {adminApproved ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : isRejected ? <XCircle className="w-5 h-5 text-red-600" /> : isResubmissionRequested ? <AlertCircle className="w-5 h-5 text-amber-600" /> : <Mail className="w-5 h-5 text-blue-600" />}
                    </div>
                    <div className="text-sm text-slate-600 leading-relaxed">
                      {adminApproved ? (
                        <p><span className="font-semibold text-slate-800">Your application has been approved.</span> Welcome to Loklyst! You can now access your vendor dashboard.</p>
                      ) : isRejected ? (
                        <p><span className="font-semibold text-slate-800">Your application was rejected.</span> Please contact support for more details.</p>
                      ) : isResubmissionRequested ? (
                        <>
                          <p><span className="font-semibold text-slate-800">Action Required.</span> Please update your application and resubmit.</p>
                          {request.rejection_reason && (
                            <div className="mt-2 p-3 bg-amber-100/50 border border-amber-200 rounded text-amber-800">
                              <strong>Reason:</strong> {request.rejection_reason}
                            </div>
                          )}
                        </>
                      ) : (
                        <p><span className="font-semibold text-slate-800">Thank you for registering with Loklyst.</span> Our verification team is reviewing your business details, bank information, and uploaded documents. You will receive an email and SMS notification once the verification process is completed.</p>
                      )}
                    </div>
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
              </>
            )}
          </div>

          {/* Right Column: Timeline & Illustration (Desktop Only) */}
          <div className="hidden lg:flex flex-col w-[350px] shrink-0 gap-6">
            {adminApproved ? (
              <>
                {/* Approval Progress Card */}
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-6 pb-4">
                  <h3 className="font-bold text-slate-900 mb-8 flex items-center text-[15px]">
                    Application Progress
                  </h3>
                  
                  <div className="relative pl-7 border-l-2 border-[#22C55E] space-y-7 ml-2">
                    <div className="relative">
                      <div className="absolute -left-[37px] top-0.5 bg-white rounded-full p-0.5">
                        <div className="w-5 h-5 rounded-full bg-[#22C55E] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                        </div>
                      </div>
                      <p className="text-sm font-bold text-slate-900 leading-none">Registration Submitted</p>
                      <p className="text-[13px] text-slate-500 mt-2 font-medium">20 Jul 2026, 10:30 AM</p>
                    </div>
                    
                    <div className="relative">
                      <div className="absolute -left-[37px] top-0.5 bg-white rounded-full p-0.5">
                        <div className="w-5 h-5 rounded-full bg-[#22C55E] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                        </div>
                      </div>
                      <p className="text-sm font-bold text-slate-900 leading-none">Documents Uploaded</p>
                      <p className="text-[13px] text-slate-500 mt-2 font-medium">20 Jul 2026, 11:00 AM</p>
                    </div>
                    
                    <div className="relative">
                      <div className="absolute -left-[37px] top-0.5 bg-white rounded-full p-0.5">
                        <div className="w-5 h-5 rounded-full bg-[#22C55E] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                        </div>
                      </div>
                      <p className="text-sm font-bold text-slate-900 leading-none">Documents Verified</p>
                      <p className="text-[13px] text-slate-500 mt-2 font-medium">21 Jul 2026, 02:15 PM</p>
                    </div>
                    
                    <div className="relative">
                      <div className="absolute -left-[37px] top-0.5 bg-white rounded-full p-0.5">
                        <div className="w-5 h-5 rounded-full bg-[#22C55E] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                        </div>
                      </div>
                      <p className="text-sm font-bold text-slate-900 leading-none">Business Verification</p>
                      <p className="text-[13px] text-slate-500 mt-2 font-medium">21 Jul 2026, 03:10 PM</p>
                    </div>
                    
                    <div className="relative">
                      <div className="absolute -left-[37px] top-0.5 bg-white rounded-full p-0.5">
                        <div className="w-5 h-5 rounded-full bg-[#22C55E] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                        </div>
                      </div>
                      <p className="text-sm font-bold text-slate-900 leading-none">Admin Approval</p>
                      <p className="text-[13px] text-slate-500 mt-2 font-medium">21 Jul 2026, 03:45 PM</p>
                    </div>
                  </div>
                  
                  {/* Dashboard Access Granted block */}
                  <div className="mt-6 -mx-2 mb-2 bg-[#F0FDF4] border border-green-100 rounded-xl p-4 flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-[#22C55E] flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4 text-white stroke-[3]" />
                    </div>
                    <div>
                      <p className="text-[14px] font-bold text-green-800 leading-none">Dashboard Access Granted</p>
                      <p className="text-[12px] text-slate-600 mt-1.5 font-medium">21 Jul 2026, 03:45 PM</p>
                    </div>
                  </div>
                </div>
                
                {/* You are all set Card */}
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-8 flex flex-col items-center text-center">
                  <div className="w-32 h-32 mb-6 relative mt-4">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <img src="https://api.iconify.design/twemoji:convenience-store.svg" alt="Store" className="w-24 h-24 drop-shadow-md" />
                    </div>
                    <div className="absolute bottom-2 right-2 w-9 h-9 bg-[#22C55E] rounded-full flex items-center justify-center border-4 border-white shadow-sm">
                      <Check className="w-5 h-5 text-white stroke-[4]" />
                    </div>
                  </div>
                  
                  <h3 className="font-extrabold text-slate-900 text-[19px] mb-3">You are all set!</h3>
                  <p className="text-[14px] text-slate-600 font-medium leading-relaxed mb-8 px-2">
                    Your Loklyst vendor dashboard is ready. Start growing your business with Loklyst.
                  </p>
                  
                  <Heart className="w-5 h-5 text-blue-500 fill-blue-500 mb-3" />
                  <p className="text-[14px] font-bold text-slate-700">Thank you for joining Loklyst!</p>
                </div>
              </>
            ) : (
              <>
              
              {/* Timeline Card */}
              <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-6">
                <h3 className="font-bold text-slate-900 mb-8 flex items-center text-[15px]">
                  Application Timeline
                </h3>
              
              <div className="relative pl-7 border-l-2 border-slate-100 space-y-7 ml-2">
                <div className="relative">
                  <div className="absolute -left-[37px] top-0.5 bg-white rounded-full p-0.5">
                    <div className="w-5 h-5 rounded-full bg-[#22C55E] flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                    </div>
                  </div>
                  <p className="text-sm font-bold text-slate-900 leading-none">Registration Submitted</p>
                  <p className="text-[13px] text-slate-500 mt-2 font-medium">
                    {new Date(request.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, {' '}
                    {new Date(request.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                
                <div className="relative">
                  <div className="absolute -left-[37px] top-0.5 bg-white rounded-full p-0.5">
                    {docsVerified || isResubmissionRequested ? (
                      <div className="w-5 h-5 rounded-full bg-[#22C55E] flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-[#2563EB] flex items-center justify-center">
                        <div className="w-2 h-2 bg-[#2563EB] rounded-full animate-pulse" />
                      </div>
                    )}
                  </div>
                  <p className={`text-sm font-bold leading-none ${docsVerified || isResubmissionRequested ? 'text-slate-900' : 'text-[#2563EB]'}`}>Documents Reviewed</p>
                  <p className={`text-[13px] mt-2 font-medium ${docsVerified || isResubmissionRequested ? 'text-slate-500' : 'text-[#2563EB]/70'}`}>
                    {isResubmissionRequested ? (
                      `${new Date(request.updated_at || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, ${new Date(request.updated_at || Date.now()).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
                    ) : docsVerified ? (
                      'Verified successfully'
                    ) : (
                      'Currently under review'
                    )}
                  </p>
                </div>

                {isResubmissionRequested && (
                  <div className="relative">
                    <div className="absolute -left-[37px] top-0.5 bg-white rounded-full p-0.5">
                      <div className="w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center">
                        <span className="text-white font-bold text-[11px] leading-none">!</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-start w-full gap-4">
                      <div>
                        <p className="text-sm font-bold leading-none text-orange-500">Action Required</p>
                        <p className="text-[13px] mt-2 font-medium text-slate-500">
                          {new Date(request.updated_at || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, {' '}
                          {new Date(request.updated_at || Date.now()).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-orange-50/80 text-orange-600 border border-orange-200">
                        Current Step
                      </span>
                    </div>
                  </div>
                )}
                
                <div className="relative">
                  <div className={`absolute -left-[37px] top-0.5 bg-white rounded-full p-0.5 ${!docsVerified && !businessVerified ? 'text-slate-300' : ''}`}>
                    {businessVerified ? (
                      <div className="w-5 h-5 rounded-full bg-[#22C55E] flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                      </div>
                    ) : docsVerified && !isResubmissionRequested ? (
                      <div className="w-5 h-5 rounded-full border-2 border-[#2563EB] flex items-center justify-center">
                        <div className="w-2 h-2 bg-[#2563EB] rounded-full animate-pulse" />
                      </div>
                    ) : (
                      <CircleDashed className="w-5 h-5 text-slate-300 stroke-[1.5]" />
                    )}
                  </div>
                  <p className={`text-sm font-bold leading-none ${businessVerified ? 'text-slate-900' : (docsVerified && !isResubmissionRequested) ? 'text-[#2563EB]' : 'text-slate-700'}`}>
                    {isResubmissionRequested ? 'Resubmitted' : 'Business Verification'}
                  </p>
                  {(docsVerified || isResubmissionRequested) && !businessVerified && (
                    <p className="text-[13px] text-slate-500 mt-2 font-medium">Pending</p>
                  )}
                </div>
                
                <div className="relative">
                  <div className={`absolute -left-[37px] top-0.5 bg-white rounded-full p-0.5 ${!businessVerified && !adminApproved ? 'text-slate-300' : ''}`}>
                    {adminApproved ? (
                      <div className="w-5 h-5 rounded-full bg-[#22C55E] flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                      </div>
                    ) : businessVerified && !isRejected && !isResubmissionRequested ? (
                      <div className="w-5 h-5 rounded-full border-2 border-[#2563EB] flex items-center justify-center">
                        <div className="w-2 h-2 bg-[#2563EB] rounded-full animate-pulse" />
                      </div>
                    ) : (
                      <CircleDashed className="w-5 h-5 text-slate-300 stroke-[1.5]" />
                    )}
                  </div>
                  <p className={`text-sm font-bold leading-none ${adminApproved ? 'text-slate-900' : (businessVerified && !isResubmissionRequested) ? 'text-[#2563EB]' : 'text-slate-700'}`}>
                    {isResubmissionRequested ? 'Approval' : 'Admin Approval'}
                  </p>
                  {isRejected && <p className="text-[13px] text-red-500 mt-2 font-medium">Application Rejected</p>}
                  {isResubmissionRequested && <p className="text-[13px] text-slate-500 mt-2 font-medium">Pending</p>}
                </div>
              </div>
            </div>

            {/* Application Summary Card */}
            <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 p-6">
              <h3 className="font-bold text-slate-900 mb-6 flex items-center text-[15px]">
                Application Summary
              </h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2.5 text-slate-600 text-[13px] font-medium">
                    <FileText className="w-4 h-4 text-slate-400 stroke-[1.5]" /> Total Documents
                  </div>
                  <span className="font-bold text-sm text-slate-900">{totalDocs}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2.5 text-slate-600 text-[13px] font-medium">
                    <CheckCircle2 className="w-4 h-4 text-slate-400 stroke-[1.5]" /> Verified Documents
                  </div>
                  <span className="font-bold text-sm text-green-600">{verifiedDocsCount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2.5 text-slate-600 text-[13px] font-medium">
                    <FileText className="w-4 h-4 text-slate-400 stroke-[1.5]" /> Documents Requiring Action
                  </div>
                  <span className="font-bold text-sm text-red-600">{rejectedDocsCount}</span>
                </div>
                <div className="flex justify-between items-center pb-5 border-b border-slate-100">
                  <div className="flex items-center gap-2.5 text-slate-600 text-[13px] font-medium">
                    <FileText className="w-4 h-4 text-slate-400 stroke-[1.5]" /> Pending Review
                  </div>
                  <span className="font-bold text-sm text-slate-900">{pendingDocsCount}</span>
                </div>
                
                <div className="flex justify-between items-center pt-2">
                  <span className="text-[13px] text-slate-500 font-medium">Application ID</span>
                  <span className="text-sm font-bold text-slate-900">{request.application_id}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[13px] text-slate-500 font-medium">Business Name</span>
                  <span className="text-sm font-bold text-slate-900">{request.business_name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[13px] text-slate-500 font-medium">Submitted On</span>
                  <span className="text-sm font-bold text-slate-900">
                    {new Date(request.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>

            {/* Need Help Card */}
            <div className="bg-[#F4F8FF] rounded-2xl border border-blue-100/50 p-6 flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                <Headset className="w-6 h-6 text-[#2563EB]" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-slate-900 mb-1 text-[15px]">Need Help?</h4>
                <p className="text-[13px] text-slate-600 leading-relaxed mb-4 font-medium">
                  If you have any questions or need assistance, our support team is here to help you.
                </p>
                <Button variant="outline" className="w-full bg-white text-[#2563EB] border-[#2563EB]/20 shadow-sm hover:bg-blue-50 hover:text-blue-700 h-10 text-[13px] font-bold rounded-lg transition-colors">
                  Contact Support
                </Button>
              </div>
            </div>

            </>
          )}
          </div>
        </div>
        
        <div className="w-full max-w-[1200px] flex items-center justify-center text-[13px] text-slate-500 pb-8 mt-2 space-x-6 font-medium">
          <span>© 2026 Loklyst. All rights reserved.</span>
          <span className="text-slate-300">|</span>
          <a href="#" className="hover:text-slate-800 transition-colors">Privacy Policy</a>
          <span className="text-slate-300">|</span>
          <a href="#" className="hover:text-slate-800 transition-colors">Terms of Service</a>
        </div>
      </div>
    </div>
  )
}
