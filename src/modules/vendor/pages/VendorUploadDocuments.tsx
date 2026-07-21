import { useState, useEffect } from "react"
import { Box, UploadCloud, File, CheckCircle2 } from "lucide-react"
import { useNavigate, useSearchParams } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"

type DocumentType = "gst" | "pan" | "aadhaar"

export function VendorUploadDocuments() {
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const [uploadedDocs, setUploadedDocs] = useState<Record<DocumentType, boolean>>({
    gst: false,
    pan: false,
    aadhaar: false,
  })

  const [searchParams] = useSearchParams()
  const email = searchParams.get("email")
  const [vendorId, setVendorId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      if (!email) return;
      const { data: user } = await supabase.from('vendor_users').select('vendor_id').eq('email', email).single();
      if (!user) return;
      setVendorId(user.vendor_id);
      
      const { data: docs } = await supabase.from('vendor_documents').select('document_type').eq('vendor_id', user.vendor_id);
      
      if (docs && docs.length > 0) {
        const docStatus: Record<DocumentType, boolean> = {
          gst: false,
          pan: false,
          aadhaar: false,
        };
        
        docs.forEach(doc => {
          if (doc.document_type === 'gst' || doc.document_type === 'pan' || doc.document_type === 'aadhaar') {
            docStatus[doc.document_type as DocumentType] = true;
          }
        });
        
        setUploadedDocs(docStatus);
      }
    }
    loadData();
  }, [email]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: DocumentType) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!vendorId) {
      setError("Vendor account not found. Please restart sign-up.")
      return
    }

    try {
      setError(null)
      
      // 1. Upload to storage
      const fileExt = file.name.split('.').pop()
      const filePath = `${vendorId}/${type}-${Date.now()}.${fileExt}`
      
      const { error: uploadError } = await supabase.storage
        .from('vendor_documents')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      // 2. Insert into vendor_documents table
      const { error: dbError } = await supabase.from('vendor_documents').insert({
        vendor_id: vendorId,
        document_type: type,
        file_path: filePath,
        status: 'pending'
      })

      if (dbError) throw dbError

      setUploadedDocs(prev => ({ ...prev, [type]: true }))
    } catch (err: any) {
      console.error("Upload error:", err)
      setError(`Failed to upload ${type.toUpperCase()}: ${err.message || 'Unknown error'}`)
    }
  }

  const allUploaded = uploadedDocs.gst && uploadedDocs.pan && uploadedDocs.aadhaar

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    
    // Require all documents for now, or bypass if needed
    // if (!allUploaded) return;

    if (!email) {
      setError("No email address provided. Please restart sign-up.")
      return
    }

    try {
      setIsLoading(true)
      
      // Redirect to the next step
      navigate(`/vendor/bank-details?email=${encodeURIComponent(email)}`)
    } catch (err) {
      console.error(err)
      setIsLoading(false)
    }
  }

  const DocumentUploadRow = ({ 
    type, 
    title, 
    description 
  }: { 
    type: DocumentType, 
    title: string, 
    description: string 
  }) => {
    const isUploaded = uploadedDocs[type]

    return (
      <div className={`p-4 border rounded-lg flex items-center justify-between transition-colors ${isUploaded ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-white'}`}>
        <div className="flex items-center space-x-4">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isUploaded ? 'bg-green-100 text-green-600' : 'bg-blue-50 text-[#00638a]'}`}>
            {isUploaded ? <CheckCircle2 className="w-5 h-5" /> : <File className="w-5 h-5" />}
          </div>
          <div>
            <h3 className={`font-medium ${isUploaded ? 'text-green-800' : 'text-slate-900'}`}>{title} <span className="text-red-500">*</span></h3>
            <p className="text-sm text-slate-500">{description}</p>
          </div>
        </div>
        <div>
          <input 
            type="file" 
            id={`upload-${type}`} 
            className="hidden" 
            onChange={(e) => handleFileUpload(e, type)}
            accept=".pdf,.jpg,.jpeg,.png"
          />
          <label 
            htmlFor={`upload-${type}`}
            className={`cursor-pointer inline-flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              isUploaded 
                ? 'text-green-700 bg-green-100 hover:bg-green-200' 
                : 'text-[#00638a] bg-blue-50 hover:bg-blue-100 border border-blue-200'
            }`}
          >
            {isUploaded ? 'Replace File' : (
              <>
                <UploadCloud className="w-4 h-4 mr-2" />
                Upload
              </>
            )}
          </label>
        </div>
      </div>
    )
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

      <div className="z-10 w-full max-w-2xl flex flex-col items-center px-4">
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
            <div className="flex flex-col items-center text-center mb-8">
              <h1 className="text-2xl font-semibold text-slate-900 mb-2">
                Upload Required Documents
              </h1>
              <p className="text-sm text-slate-500">
                Please upload the following documents to verify your business identity.
              </p>
            </div>

            {error && (
              <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm text-center">
                {error}
              </div>
            )}

            <form onSubmit={onSubmit} className="space-y-6">
              
              <div>
                <h2 className="text-lg font-semibold text-slate-900 mb-4 border-b pb-2">Common Documents</h2>
                
                <div className="space-y-4">
                  <DocumentUploadRow 
                    type="gst" 
                    title="GST Certificate" 
                    description="Upload a valid copy of your GST registration certificate." 
                  />
                  
                  <DocumentUploadRow 
                    type="pan" 
                    title="PAN Card" 
                    description="Upload the PAN card associated with the business." 
                  />
                  
                  <DocumentUploadRow 
                    type="aadhaar" 
                    title="Aadhaar Card of Owner" 
                    description="Upload the front and back of the owner's Aadhaar card." 
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 space-y-3">
                <Button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full bg-[#00638a] hover:bg-[#005273] text-white h-10 font-semibold rounded-md disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isLoading ? "SAVING..." : "COMPLETE UPLOAD"}
                </Button>
                
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => navigate(`/vendor/bank-details?email=${encodeURIComponent(email || '')}`)}
                  className="w-full h-10 font-semibold rounded-md border-gray-200 text-gray-600 hover:bg-gray-50"
                >
                  SKIP FOR NOW (DEV)
                </Button>

                <p className="text-xs text-center text-slate-400 mt-1">
                  Supported formats: PDF, JPG, PNG. Max file size: 5MB per file.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
