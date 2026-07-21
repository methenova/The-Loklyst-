import { useState } from "react"
import { Box, Landmark, UploadCloud, CheckCircle2 } from "lucide-react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { useEffect } from "react"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"

const bankDetailsSchema = z.object({
  accountHolderName: z.string().min(2, "Account holder name is required"),
  bankName: z.string().min(2, "Bank name is required"),
  accountNumber: z.string().min(5, "Account number is required"),
  confirmAccountNumber: z.string().min(5, "Confirm account number is required"),
  ifscCode: z.string().min(4, "IFSC code is required"),
  branchName: z.string().min(2, "Branch name is required"),
  upiId: z.string().optional(),
}).refine((data) => data.accountNumber === data.confirmAccountNumber, {
  message: "Account numbers do not match",
  path: ["confirmAccountNumber"],
})

export function VendorBankDetails() {
  const [isLoading, setIsLoading] = useState(false)
  const [chequeUploaded, setChequeUploaded] = useState(false)
  const [chequeFile, setChequeFile] = useState<File | null>(null)
  const [vendorId, setVendorId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const email = searchParams.get("email")

  const form = useForm<z.infer<typeof bankDetailsSchema>>({
    resolver: zodResolver(bankDetailsSchema),
    defaultValues: {
      accountHolderName: "",
      bankName: "",
      accountNumber: "",
      confirmAccountNumber: "",
      ifscCode: "",
      branchName: "",
      upiId: "",
    },
  })

  useEffect(() => {
    async function loadData() {
      if (!email) return;
      const { data: user } = await supabase.from('vendor_users').select('vendor_id').eq('email', email).single();
      if (!user) return;
      setVendorId(user.vendor_id);
      
      const { data: bank } = await supabase.from('vendor_bank_accounts')
        .select('*')
        .eq('vendor_id', user.vendor_id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
        
      if (bank) {
        form.reset({
          accountHolderName: bank.account_holder_name || "",
          bankName: bank.bank_name || "",
          accountNumber: bank.account_number || "",
          confirmAccountNumber: bank.account_number || "",
          ifscCode: bank.ifsc_code || "",
          branchName: "Main Branch", // Mocked for simplicity since not in DB currently
          upiId: "", // Not saved currently
        });
      }
      
      // Also check if document exists
      const { data: docs } = await supabase.from('vendor_documents')
        .select('*')
        .eq('vendor_id', user.vendor_id)
        .eq('document_type', 'cancelled_cheque')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
        
      if (docs) {
        setChequeUploaded(true);
      }
    }
    loadData();
  }, [email, form]);

  // Simulated auto-fill for Branch Name based on IFSC
  const onIfscChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase()
    form.setValue("ifscCode", value)
    
    if (value.length === 11) {
      // Simulate API call for branch
      setTimeout(() => {
        form.setValue("branchName", "Main Branch (Auto-filled)")
      }, 500)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setChequeFile(e.target.files[0])
      setChequeUploaded(true)
    }
  }

  async function onSubmit(values: z.infer<typeof bankDetailsSchema>) {
    if (!vendorId) {
      setError("Vendor account not found. Please restart sign-up.")
      return
    }

    if (!chequeFile && !chequeUploaded) {
      setError("Please upload a cancelled cheque or passbook image.")
      return
    }
    
    try {
      setIsLoading(true)
      setError(null)
      
      // 1. Upload Cheque if selected
      if (chequeFile) {
        const fileExt = chequeFile.name.split('.').pop()
        const filePath = `${vendorId}/cheque-${Date.now()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('vendor_bank_documents')
          .upload(filePath, chequeFile)

        if (!uploadError) {
          // Still keeping a record in vendor_documents database table for consistency
          // (or should we put it in vendor_bank_accounts? Let's keep it in vendor_documents table)
          await supabase.from('vendor_documents').insert({
            vendor_id: vendorId,
            document_type: 'cancelled_cheque',
            file_path: filePath,
            status: 'pending'
          })
        }
      }

      // 2. Insert Bank Details
      const { error: bankError } = await supabase.from('vendor_bank_accounts').insert({
        vendor_id: vendorId,
        account_holder_name: values.accountHolderName,
        bank_name: values.bankName,
        account_number: values.accountNumber,
        ifsc_code: values.ifscCode,
        swift_code: '', // Not collected in this form currently
        is_primary: true,
        status: 'pending'
      })

      if (bankError) throw bankError
      
      setIsLoading(false)
      navigate(`/vendor/business-address?email=${encodeURIComponent(email || '')}`)
    } catch (err: any) {
      console.error(err)
      setError(`Failed to save bank details: ${err.message || 'Unknown error'}`)
      setIsLoading(false)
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

      <div className="z-10 w-full max-w-2xl flex flex-col items-center px-4">
        <div className="mb-6 flex items-center justify-center">
          <Box className="h-8 w-8 text-gray-800" strokeWidth={1.5} />
        </div>

        <div className="relative w-full">
          <div className="absolute -top-3 -left-3 w-8 h-8 border-t-2 border-l-2 border-[#00638a] rounded-tl-sm z-0" />
          <div className="absolute -bottom-3 -right-3 w-8 h-8 border-b-2 border-r-2 border-[#00638a] rounded-br-sm z-0" />

          <div className="bg-white rounded-md shadow-sm border border-gray-100 p-8 w-full relative z-10">
            <div className="flex flex-col items-center text-center mb-8">
              <h1 className="text-2xl font-semibold text-slate-900 mb-2">
                Bank Details
              </h1>
              <p className="text-sm text-slate-500">
                Enter your banking information for payouts and settlements.
              </p>
            </div>

            {error && (
              <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm text-center">
                {error}
              </div>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                
                <FormField
                  control={form.control}
                  name="accountHolderName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Holder Name <span className="text-red-500">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="As per bank records" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="accountNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Account Number <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="Account Number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="confirmAccountNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Confirm Account Number <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="Re-enter Account Number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="ifscCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>IFSC Code <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g. HDFC0001234" 
                            {...field} 
                            onChange={(e) => {
                              field.onChange(e)
                              onIfscChange(e)
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="bankName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bank Name <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="Bank Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="branchName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Branch Name <span className="text-red-500">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="Branch Name (Auto-fills with IFSC)" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="upiId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>UPI ID (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. name@okhdfcbank" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* File Upload for Cheque */}
                <div className="pt-2">
                  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2 block">Cancelled Cheque / Passbook <span className="text-red-500">*</span></label>
                  <div className={`p-4 border rounded-lg flex items-center justify-between transition-colors ${chequeUploaded ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-slate-50'}`}>
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${chequeUploaded ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-[#00638a]'}`}>
                        {chequeUploaded ? <CheckCircle2 className="w-5 h-5" /> : <Landmark className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${chequeUploaded ? 'text-green-800' : 'text-slate-700'}`}>
                          {chequeUploaded ? 'Document Uploaded' : 'Upload File'}
                        </p>
                      </div>
                    </div>
                    <div>
                      <input 
                        type="file" 
                        id="upload-cheque" 
                        className="hidden" 
                        onChange={handleFileUpload}
                        accept=".pdf,.jpg,.jpeg,.png"
                      />
                      <label 
                        htmlFor="upload-cheque"
                        className={`cursor-pointer inline-flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                          chequeUploaded 
                            ? 'text-green-700 bg-green-100 hover:bg-green-200' 
                            : 'text-[#00638a] bg-blue-50 hover:bg-blue-100 border border-blue-200'
                        }`}
                      >
                        {chequeUploaded ? 'Replace' : 'Browse'}
                      </label>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-[#00638a] hover:bg-[#005273] text-white h-11 font-semibold rounded-md"
                  >
                    {isLoading ? "SAVING..." : "CONTINUE TO BUSINESS ADDRESS"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  )
}
