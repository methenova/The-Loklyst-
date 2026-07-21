import { useState, useEffect } from "react"
import { Box, User, Briefcase, FileText, CheckCircle2, MapPin, Landmark, ShieldCheck } from "lucide-react"
import { useNavigate, useSearchParams } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { supabase } from "@/lib/supabase"

export function VendorReviewSubmit() {
  const [isLoading, setIsLoading] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [summaryData, setSummaryData] = useState<any>(null)
  const [rawData, setRawData] = useState<any>(null)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const email = searchParams.get("email")

  useEffect(() => {
    async function fetchData() {
      if (!email) return;
      
      try {
        const { data: userData } = await supabase.from('vendors').select('*').eq('email', email).single();
        const { data: userAuthData } = await supabase.from('vendor_users').select('*').eq('email', email).single();
        const vendorId = userAuthData?.vendor_id || userData?.id;

        if (!vendorId) return;

        const [
          { data: bizDataArr },
          { data: addressDataArr },
          { data: bankDataArr },
          { data: docsData }
        ] = await Promise.all([
          supabase.from('vendor_businesses').select('*').eq('vendor_id', vendorId).order('created_at', { ascending: false }).limit(1),
          supabase.from('vendor_addresses').select('*').eq('vendor_id', vendorId).eq('address_type', 'business').order('created_at', { ascending: false }).limit(1),
          supabase.from('vendor_bank_accounts').select('*').eq('vendor_id', vendorId).order('created_at', { ascending: false }).limit(1),
          supabase.from('vendor_documents').select('*').eq('vendor_id', vendorId)
        ])

        const bizData = bizDataArr?.[0];
        const addressData = addressDataArr?.[0];
        const bankData = bankDataArr?.[0];

        const docsList = docsData ? docsData.map((d: any) => {
          if (d.document_type === 'cancelled_cheque') return 'Cancelled Cheque';
          if (d.document_type === 'gst') return 'GST Certificate';
          if (d.document_type === 'pan') return 'PAN Card';
          if (d.document_type === 'aadhaar') return 'Aadhaar Card';
          return d.document_type;
        }) : [];

        setSummaryData({
          ownerInfo: {
            ownerName: userData?.name || "N/A",
            email: email,
            mobile: userAuthData?.phone || "N/A"
          },
          businessInfo: {
            businessName: bizData?.business_name || "N/A",
            category: bizData?.business_type || "N/A",
            gstNumber: bizData?.gst_number || "N/A",
            panNumber: "N/A" // PAN stored as document
          },
          businessAddress: {
            completeAddress: addressData ? `${addressData.address}, ${addressData.city}, ${addressData.state}, ${addressData.country} - ${addressData.pincode}` : "N/A",
            locationOnMap: addressData?.latitude && addressData?.longitude ? `Lat: ${addressData.latitude}, Lng: ${addressData.longitude}` : "N/A"
          },
          bankInformation: {
            accountHolderName: bankData?.account_holder_name || "N/A",
            bankName: bankData?.bank_name || "N/A",
            accountNumber: bankData?.account_number ? `XXXX XXXX ${String(bankData.account_number).slice(-4)}` : "N/A",
            ifscCode: bankData?.ifsc_code || "N/A"
          },
          uploadedDocuments: docsList.length > 0 ? docsList : ["None"]
        })

        setRawData({
          user: userData,
          auth: userAuthData,
          biz: bizData,
          address: addressData,
          bank: bankData,
          docs: docsData
        })

      } catch (err) {
        console.error("Error fetching review data", err);
      }
    }
    
    fetchData();
  }, [email])

  async function handleSubmit() {
    if (!isConfirmed || !rawData) return

    try {
      setIsLoading(true)
      
      const vendorId = rawData.user?.id || rawData.auth?.vendor_id;
      const appId = `APP-${(vendorId || Date.now().toString()).slice(0, 8).toUpperCase()}`;

      const requestPayload = {
        application_id: appId,
        status: 'pending',
        owner_name: rawData.user?.name || '',
        owner_email: rawData.user?.email || '',
        owner_mobile: rawData.auth?.phone || '',
        business_name: rawData.biz?.business_name || '',
        business_category: rawData.biz?.business_type || '',
        business_description: rawData.biz?.business_description || '',
        gst_number: rawData.biz?.gst_number || '',
        business_email: rawData.biz?.business_email || '',
        business_phone: rawData.biz?.business_phone || '',
        address_line1: rawData.address?.address || '',
        city: rawData.address?.city || '',
        state: rawData.address?.state || '',
        country: rawData.address?.country || '',
        pincode: rawData.address?.pincode || '',
        bank_account_name: rawData.bank?.account_holder_name || '',
        bank_name: rawData.bank?.bank_name || '',
        bank_account_number: rawData.bank?.account_number || '',
        bank_ifsc: rawData.bank?.ifsc_code || '',
        documents: rawData.docs || []
      };

      const { data: existingReq } = await supabase.from('vendor_requests').select('id').eq('owner_email', rawData.user?.email || '').single();

      let error;
      if (existingReq) {
        // Update existing request for resubmission
        const { error: updateError } = await supabase.from('vendor_requests').update({
          ...requestPayload,
          rejection_reason: null
        }).eq('id', existingReq.id);
        error = updateError;
      } else {
        // Insert new request
        const { error: insertError } = await supabase.from('vendor_requests').insert(requestPayload);
        error = insertError;
      }
      
      if (error) {
        throw error;
      }

      setIsLoading(false)
      navigate(`/vendor/verification-pending?email=${encodeURIComponent(email)}`)
    } catch (err) {
      console.error("Error submitting application:", err)
      setIsLoading(false)
      alert("Failed to submit application. Please try again.")
    }
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#f7f9fc] relative overflow-hidden font-sans py-12">
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: 'radial-gradient(#2563eb 1.5px, transparent 1.5px)',
          backgroundSize: '48px 48px'
        }}
      />

      <div className="z-10 w-full max-w-3xl flex flex-col items-center px-4">
        <div className="mb-6 flex items-center justify-center">
          <Box className="h-8 w-8 text-gray-800" strokeWidth={1.5} />
        </div>

        <div className="relative w-full">
          <div className="absolute -top-3 -left-3 w-8 h-8 border-t-2 border-l-2 border-[#00638a] rounded-tl-sm z-0" />
          <div className="absolute -bottom-3 -right-3 w-8 h-8 border-b-2 border-r-2 border-[#00638a] rounded-br-sm z-0" />

          <div className="bg-white rounded-md shadow-sm border border-gray-100 p-8 w-full relative z-10">
            <div className="flex flex-col items-center text-center mb-8">
              <h1 className="text-2xl font-semibold text-slate-900 mb-2">
                Review & Submit
              </h1>
              <p className="text-sm text-slate-500">
                Please review your comprehensive profile information before final submission.
              </p>
            </div>

            {summaryData ? (
            <div className="space-y-6">
              
              {/* Owner Information */}
              <div className="bg-slate-50 rounded-lg p-5 border border-slate-100">
                <div className="flex items-center space-x-2 mb-4 border-b border-slate-200 pb-2">
                  <User className="w-5 h-5 text-[#00638a]" />
                  <h2 className="text-lg font-semibold text-slate-900">Owner Information</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-4 text-sm">
                  <div>
                    <p className="text-slate-500 mb-0.5">Owner Name</p>
                    <p className="font-medium text-slate-900">{summaryData.ownerInfo.ownerName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-0.5">Email</p>
                    <p className="font-medium text-slate-900">{summaryData.ownerInfo.email}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-0.5">Mobile Number</p>
                    <p className="font-medium text-slate-900">{summaryData.ownerInfo.mobile}</p>
                  </div>
                </div>
              </div>

              {/* Business Information */}
              <div className="bg-slate-50 rounded-lg p-5 border border-slate-100">
                <div className="flex items-center space-x-2 mb-4 border-b border-slate-200 pb-2">
                  <Briefcase className="w-5 h-5 text-[#00638a]" />
                  <h2 className="text-lg font-semibold text-slate-900">Business Information</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-4 text-sm">
                  <div>
                    <p className="text-slate-500 mb-0.5">Business Name</p>
                    <p className="font-medium text-slate-900">{summaryData.businessInfo.businessName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-0.5">Category</p>
                    <p className="font-medium text-slate-900">{summaryData.businessInfo.category}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-0.5">GST Number</p>
                    <p className="font-medium text-slate-900">{summaryData.businessInfo.gstNumber || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-0.5">PAN Number</p>
                    <p className="font-medium text-slate-900">{summaryData.businessInfo.panNumber || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Business Address */}
              <div className="bg-slate-50 rounded-lg p-5 border border-slate-100">
                <div className="flex items-center space-x-2 mb-4 border-b border-slate-200 pb-2">
                  <MapPin className="w-5 h-5 text-[#00638a]" />
                  <h2 className="text-lg font-semibold text-slate-900">Business Address</h2>
                </div>
                <div className="grid grid-cols-1 gap-y-4 text-sm">
                  <div>
                    <p className="text-slate-500 mb-0.5">Complete Address</p>
                    <p className="font-medium text-slate-900">{summaryData.businessAddress.completeAddress}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-0.5">Location on Map</p>
                    <p className="font-medium text-slate-900">{summaryData.businessAddress.locationOnMap}</p>
                  </div>
                </div>
              </div>

              {/* Bank Information */}
              <div className="bg-slate-50 rounded-lg p-5 border border-slate-100">
                <div className="flex items-center space-x-2 mb-4 border-b border-slate-200 pb-2">
                  <Landmark className="w-5 h-5 text-[#00638a]" />
                  <h2 className="text-lg font-semibold text-slate-900">Bank Information</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-4 text-sm">
                  <div>
                    <p className="text-slate-500 mb-0.5">Account Holder Name</p>
                    <p className="font-medium text-slate-900">{summaryData.bankInformation.accountHolderName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-0.5">Bank Name</p>
                    <p className="font-medium text-slate-900">{summaryData.bankInformation.bankName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-0.5">Account Number (masked)</p>
                    <p className="font-medium text-slate-900">{summaryData.bankInformation.accountNumber}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-0.5">IFSC Code</p>
                    <p className="font-medium text-slate-900">{summaryData.bankInformation.ifscCode}</p>
                  </div>
                </div>
              </div>

              {/* Uploaded Documents */}
              <div className="bg-slate-50 rounded-lg p-5 border border-slate-100">
                <div className="flex items-center space-x-2 mb-4 border-b border-slate-200 pb-2">
                  <FileText className="w-5 h-5 text-[#00638a]" />
                  <h2 className="text-lg font-semibold text-slate-900">Uploaded Documents</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {summaryData.uploadedDocuments.map((doc, index) => (
                    <div key={index} className="flex items-center text-sm bg-white p-2 border border-slate-200 rounded-md">
                      <CheckCircle2 className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                      <span className="font-medium text-slate-700">{doc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Declaration Checkbox */}
              <div className="bg-blue-50/50 p-5 rounded-lg border border-blue-100 flex items-start space-x-3 mt-8">
                <Checkbox 
                  id="declaration" 
                  className="mt-1" 
                  checked={isConfirmed}
                  onCheckedChange={(checked) => setIsConfirmed(checked === true)}
                />
                <div className="leading-none">
                  <label
                    htmlFor="declaration"
                    className="text-sm font-semibold leading-relaxed peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-800 cursor-pointer"
                  >
                    Declaration
                  </label>
                  <p className="text-sm text-slate-600 mt-1.5 font-medium">
                    "I confirm that all information provided is accurate and valid."
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-gray-100">
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => navigate(`/vendor/business-info?email=${encodeURIComponent(email || '')}`)}
                  disabled={isLoading}
                  className="w-full h-11 font-semibold rounded-md border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  EDIT DETAILS
                </Button>
                
                <Button 
                  type="button" 
                  onClick={handleSubmit}
                  disabled={isLoading || !isConfirmed}
                  className="w-full bg-[#00638a] hover:bg-[#005273] text-white h-11 font-semibold rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isLoading ? "SUBMITTING..." : "SUBMIT FOR VERIFICATION"}
                </Button>
              </div>
            </div>
            ) : (
              <div className="flex justify-center p-8">
                <p className="text-slate-500">Loading your profile details...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
