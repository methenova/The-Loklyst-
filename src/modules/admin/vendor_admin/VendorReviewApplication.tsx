import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { ArrowLeft, Download, ZoomIn, CheckCircle2, XCircle, AlertCircle, Clock, Loader2 } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { supabase } from "@/lib/supabase"

export function VendorReviewApplication() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [rejectReason, setRejectReason] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [verification, setVerification] = useState({
    owner: false,
    business: false,
    address: false,
    bank: false,
    documents: false
  })
  
  const [request, setRequest] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchRequest() {
      if (!id) return;
      try {
        const { data, error } = await supabase.from('vendor_requests').select('*').eq('application_id', id).single()
        if (data) {
          setRequest(data)
          if (data.verification_status) {
            setVerification(data.verification_status)
          }
        }
      } catch (err) {
        console.error("Failed to fetch request", err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchRequest()
  }, [id])

  const allVerified = Object.values(verification).every(Boolean)
  const hasRejectedDocs = request?.documents?.some((doc: any) => doc.status === 'rejected')

  const toggleVerification = async (key: keyof typeof verification) => {
    const newVerification = { ...verification, [key]: !verification[key] }
    setVerification(newVerification)
    if (id) {
      try {
        await supabase.from('vendor_requests').update({ verification_status: newVerification }).eq('application_id', id)
      } catch (err) {
        console.error("Failed to update verification status:", err)
      }
    }
  }

  const handleApprove = async () => {
    if (!id || !request) return
    setIsSubmitting(true)
    try {
      // 1. Update the vendor_requests status
      await supabase.from('vendor_requests').update({ status: 'approved' }).eq('application_id', id)
      
      // 2. Also update the vendor profile status if needed
      // Find vendor by email
      const { data: userData } = await supabase.from('vendors').select('id').eq('email', request.owner_email).single()
      if (userData?.id) {
        await supabase.from('vendors').update({ status: 'approved' }).eq('id', userData.id)
      }
      
      // Update local state to show it's approved
      setRequest({ ...request, status: 'approved' })
      alert("Vendor approved successfully!")
    } catch (error) {
      console.error(error)
      alert("Failed to approve vendor")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReject = async () => {
    if (!id || !request || !rejectReason) return
    setIsSubmitting(true)
    try {
      await supabase.from('vendor_requests').update({ 
        status: 'rejected', 
        rejection_reason: rejectReason 
      }).eq('application_id', id)
      
      // Also update vendor status
      const { data: userData } = await supabase.from('vendors').select('id').eq('email', request.owner_email).single()
      if (userData?.id) {
        await supabase.from('vendors').update({ status: 'rejected' }).eq('id', userData.id)
      }
      
      setRequest({ ...request, status: 'rejected' })
      alert("Vendor rejected successfully.")
    } catch (error) {
      console.error(error)
      alert("Failed to reject vendor")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResubmission = async () => {
    if (!id || !request || (!rejectReason && !hasRejectedDocs)) return
    setIsSubmitting(true)
    try {
      const updateData: any = { status: 'action_required' }
      if (rejectReason) {
        updateData.rejection_reason = rejectReason
      }
      
      const { error: updateError } = await supabase.from('vendor_requests').update(updateData).eq('application_id', id)
      if (updateError) throw updateError
      
      const { data: userData } = await supabase.from('vendors').select('id').eq('email', request.owner_email).single()
      if (userData?.id) {
        await supabase.from('vendors').update({ status: 'action_required' }).eq('id', userData.id)
      }
      
      setRequest({ ...request, status: 'action_required', rejection_reason: rejectReason || request.rejection_reason })
      alert("Resubmission requested successfully.")
    } catch (error) {
      console.error(error)
      alert("Failed to request resubmission")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    )
  }

  if (!request) {
    return (
      <div className="flex flex-col h-screen items-center justify-center space-y-4">
        <p className="text-slate-500">Request not found.</p>
        <Button onClick={() => navigate("/admin/vendor/requests")}>Back to Requests</Button>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/admin/vendor/requests")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Review Application</h1>
            <p className="text-slate-500">Application ID: {request.application_id}</p>
          </div>
        </div>
        <Badge variant="outline" className={`px-3 py-1 text-sm ${
          request.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-200' :
          request.status === 'approved' ? 'bg-green-50 text-green-600 border-green-200' :
          'bg-red-50 text-red-600 border-red-200'
        }`}>
          {request.status === 'pending' ? 'Pending Verification' : 
           request.status === 'approved' ? 'Approved' : 'Rejected'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column: Information */}
        <div className="xl:col-span-2 space-y-6">
          
          {/* Owner Information */}
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-lg">1. Owner Information</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 mb-1">Owner Name</p>
                <p className="font-medium">{request.owner_name}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Email Address</p>
                <p className="font-medium">{request.owner_email}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Mobile Number</p>
                <p className="font-medium">{request.owner_mobile}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Registration Date</p>
                <p className="font-medium">{new Date(request.created_at).toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>

          {/* Business Information */}
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-lg">2. Business Information</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 mb-1">Business Name</p>
                <p className="font-medium">{request.business_name}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Business Category</p>
                <p className="font-medium">{request.business_category}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-slate-500 mb-1">Business Description</p>
                <p className="font-medium">{request.business_description}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">GST Number</p>
                <p className="font-medium">{request.gst_number || "N/A"}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">PAN Number</p>
                <p className="font-medium">{request.pan_number || "N/A"}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Business Email</p>
                <p className="font-medium">{request.business_email || "N/A"}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Business Contact Number</p>
                <p className="font-medium">{request.business_phone || "N/A"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Business Address */}
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-lg">3. Business Address</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="md:col-span-2">
                <p className="text-slate-500 mb-1">Address Line 1</p>
                <p className="font-medium">{request.address_line1}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-slate-500 mb-1">Address Line 2</p>
                <p className="font-medium">{request.address_line2 || "N/A"}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">City</p>
                <p className="font-medium">{request.city}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">State</p>
                <p className="font-medium">{request.state}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Country</p>
                <p className="font-medium">{request.country}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Pincode</p>
                <p className="font-medium">{request.pincode}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Landmark</p>
                <p className="font-medium">{request.landmark || "N/A"}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-slate-500 mb-1">Google Map Location</p>
                <a href="#" className="font-medium text-blue-600 hover:underline">{request.map_location || "N/A"}</a>
              </div>
            </CardContent>
          </Card>

          {/* Bank Information */}
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-lg">4. Bank Information</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-500 mb-1">Account Holder Name</p>
                <p className="font-medium">{request.bank_account_name}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Bank Name</p>
                <p className="font-medium">{request.bank_name}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Account Number</p>
                <p className="font-medium">{request.bank_account_number}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">IFSC Code</p>
                <p className="font-medium">{request.bank_ifsc}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">Branch Name</p>
                <p className="font-medium">{request.bank_branch || "N/A"}</p>
              </div>
              <div>
                <p className="text-slate-500 mb-1">UPI ID</p>
                <p className="font-medium">{request.bank_upi || "N/A"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Uploaded Documents */}
          <Card>
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-lg">5. Uploaded Documents</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <h3 className="text-sm font-semibold text-slate-700">Documents</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {request.documents && Array.isArray(request.documents) && request.documents.length > 0 ? request.documents.map((doc: any, idx: number) => {
                  const docName = doc.name || (doc.document_type ? doc.document_type.replace('_', ' ').toUpperCase() : 'Document');
                  const docPath = doc.file_path || doc.url || '';
                  const docStatus = doc.status || 'pending';
                  
                  return (
                  <div key={idx} className={`flex flex-col p-3 border rounded-lg gap-2 ${docStatus === 'verified' ? 'bg-green-50 border-green-200' : docStatus === 'rejected' ? 'bg-red-50 border-red-200' : 'bg-slate-50'}`}>
                    <div className="flex flex-col">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-sm font-medium">{docName}</p>
                          {docPath && <p className="text-xs text-slate-500 truncate w-48">{docPath.split('/').pop()}</p>}
                        </div>
                        {docStatus === 'verified' && <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">Verified</Badge>}
                        {docStatus === 'rejected' && <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200">Rejected</Badge>}
                        {docStatus === 'pending' && <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-200">Pending</Badge>}
                      </div>
                      
                      {docStatus === 'rejected' && doc.rejection_reason && (
                        <div className="text-xs text-red-600 bg-red-100/50 p-2 rounded mb-2">
                          <strong>Reason:</strong> {doc.rejection_reason}
                        </div>
                      )}
                      
                      <div className="flex space-x-2 mt-2 pt-2 border-t border-slate-100">
                        <Button variant="outline" size="sm" className="flex-1 h-8 text-xs text-[#00638a] hover:text-[#005273] border-[#00638a]/20 hover:bg-[#00638a]/5"
                          onClick={async () => {
                            if (!docPath) {
                              alert("No file path available for this document");
                              return;
                            }
                            
                            let bucket = doc.document_type === 'cancelled_cheque' ? 'vendor_bank_documents' : 'vendor_documents';
                            let { data, error } = await supabase.storage.from(bucket).createSignedUrl(docPath, 3600);
                            
                            // Fallback if it's in the other bucket
                            if (error) {
                              const otherBucket = bucket === 'vendor_documents' ? 'vendor_bank_documents' : 'vendor_documents';
                              const fallback = await supabase.storage.from(otherBucket).createSignedUrl(docPath, 3600);
                              if (!fallback.error) {
                                data = fallback.data;
                                error = null;
                              }
                            }
                            
                            if (error) {
                              alert("Could not load document: " + error.message);
                            } else if (data?.signedUrl) {
                              window.open(data.signedUrl, '_blank');
                            }
                          }}
                        >
                          <ZoomIn className="h-3.5 w-3.5 mr-1.5" />
                          View
                        </Button>
                        
                        <Button variant="outline" size="sm" className="flex-1 h-8 text-xs text-green-600 hover:text-green-700 border-green-200 hover:bg-green-50"
                          onClick={async () => {
                            const newDocs = [...request.documents];
                            newDocs[idx] = { ...newDocs[idx], status: 'verified', rejection_reason: null };
                            
                            try {
                              await supabase.from('vendor_requests').update({ documents: newDocs }).eq('application_id', id);
                              setRequest({ ...request, documents: newDocs });
                            } catch (err) {
                              console.error("Failed to update doc status", err);
                            }
                          }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                          Approve
                        </Button>
                        
                        <Button variant="outline" size="sm" className="flex-1 h-8 text-xs text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50"
                          onClick={async () => {
                            const reason = prompt("Enter rejection reason for this document:");
                            if (!reason) return;
                            
                            const newDocs = [...request.documents];
                            newDocs[idx] = { ...newDocs[idx], status: 'rejected', rejection_reason: reason };
                            
                            try {
                              await supabase.from('vendor_requests').update({ documents: newDocs }).eq('application_id', id);
                              setRequest({ ...request, documents: newDocs });
                            } catch (err) {
                              console.error("Failed to update doc status", err);
                            }
                          }}
                        >
                          <XCircle className="h-3.5 w-3.5 mr-1.5" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </div>
                  )
                }) : (
                  <p className="text-sm text-slate-500">No documents uploaded.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Actions */}
        <div className="space-y-6">
          <Card className="sticky top-6">
            <CardHeader>
              <CardTitle className="text-lg">Verification Checklist</CardTitle>
              <CardDescription>Verify all details before approval.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Checkbox 
                    id="chk-owner" 
                    checked={verification.owner} 
                    onCheckedChange={() => toggleVerification('owner')} 
                    disabled={request.status === 'approved' || request.status === 'rejected'}
                  />
                  <label htmlFor="chk-owner" className={`text-sm font-medium leading-none ${request.status === 'approved' || request.status === 'rejected' ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}>
                    Owner Details Verified
                  </label>
                </div>
                <div className="flex items-center space-x-3">
                  <Checkbox 
                    id="chk-business" 
                    checked={verification.business} 
                    onCheckedChange={() => toggleVerification('business')} 
                    disabled={request.status === 'approved' || request.status === 'rejected'}
                  />
                  <label htmlFor="chk-business" className={`text-sm font-medium leading-none ${request.status === 'approved' || request.status === 'rejected' ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}>
                    Business Details Verified
                  </label>
                </div>
                <div className="flex items-center space-x-3">
                  <Checkbox 
                    id="chk-address" 
                    checked={verification.address} 
                    onCheckedChange={() => toggleVerification('address')} 
                    disabled={request.status === 'approved' || request.status === 'rejected'}
                  />
                  <label htmlFor="chk-address" className={`text-sm font-medium leading-none ${request.status === 'approved' || request.status === 'rejected' ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}>
                    Address Verified
                  </label>
                </div>
                <div className="flex items-center space-x-3">
                  <Checkbox 
                    id="chk-bank" 
                    checked={verification.bank} 
                    onCheckedChange={() => toggleVerification('bank')} 
                    disabled={request.status === 'approved' || request.status === 'rejected'}
                  />
                  <label htmlFor="chk-bank" className={`text-sm font-medium leading-none ${request.status === 'approved' || request.status === 'rejected' ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}>
                    Bank Details Verified
                  </label>
                </div>
                <div className="flex items-center space-x-3">
                  <Checkbox 
                    id="chk-documents" 
                    checked={verification.documents} 
                    onCheckedChange={() => toggleVerification('documents')} 
                    disabled={request.status === 'approved' || request.status === 'rejected'}
                  />
                  <label htmlFor="chk-documents" className={`text-sm font-medium leading-none ${request.status === 'approved' || request.status === 'rejected' ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}>
                    Documents Verified
                  </label>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Rejection / Resubmission Reason</label>
                  <Select value={rejectReason} onValueChange={setRejectReason}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select reason..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Invalid GST Certificate">Invalid GST Certificate</SelectItem>
                      <SelectItem value="Invalid PAN Card">Invalid PAN Card</SelectItem>
                      <SelectItem value="Address Verification Failed">Address Verification Failed</SelectItem>
                      <SelectItem value="Bank Details Mismatch">Bank Details Mismatch</SelectItem>
                      <SelectItem value="Document Not Clear">Document Not Clear</SelectItem>
                      <SelectItem value="Missing Documents">Missing Documents</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  {rejectReason && (
                    <Textarea 
                      placeholder="Additional comments for the vendor..." 
                      className="mt-2 text-sm"
                      rows={3}
                    />
                  )}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                {allVerified ? (
                  <div className="bg-green-50 p-3 rounded-lg flex items-start space-x-2 mb-4">
                    <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-green-800">Ready for Approval</p>
                      <p className="text-xs text-green-600">All checklist items have been verified.</p>
                    </div>
                  </div>
                ) : hasRejectedDocs ? (
                  <div className="bg-red-50 p-3 rounded-lg flex items-start space-x-2 mb-4">
                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-red-800">Cannot Approve</p>
                      <p className="text-xs text-red-600">Please request resubmission for rejected documents.</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-50 p-3 rounded-lg flex items-start space-x-2 mb-4">
                    <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-amber-800">Verification Pending</p>
                      <p className="text-xs text-amber-600">Complete the checklist to unlock approval.</p>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Button 
                    className="w-full bg-green-600 hover:bg-green-700" 
                    disabled={!allVerified || isSubmitting || request.status === 'approved' || hasRejectedDocs}
                    onClick={handleApprove}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    {request.status === 'approved' ? 'Approved' : 'Approve Vendor'}
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="w-full text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                    disabled={(!rejectReason && !hasRejectedDocs) || isSubmitting || request.status === 'action_required'}
                    onClick={handleResubmission}
                  >
                    {request.status === 'action_required' ? 'Resubmission Requested' : 'Request Resubmission'}
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                    disabled={!rejectReason || isSubmitting || request.status === 'rejected'}
                    onClick={handleReject}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    {request.status === 'rejected' ? 'Rejected' : 'Reject Vendor'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
