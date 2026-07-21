import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Box } from "lucide-react"
import { useNavigate, useSearchParams } from "react-router-dom"

import { supabase } from "@/lib/supabase"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

const formSchema = z.object({
  businessName: z.string().min(2, {
    message: "Business Name must be at least 2 characters.",
  }),
  businessDescription: z.string().min(10, {
    message: "Description must be at least 10 characters.",
  }),
  gstNumber: z.string().optional().or(z.literal("")),
  panNumber: z.string().length(10, {
    message: "Enter a valid 10-character PAN Number.",
  }),
  businessEmail: z.string().email({
    message: "Please enter a valid email address.",
  }),
  businessContactNumber: z.string().min(10, {
    message: "Enter a valid contact number.",
  }),
  website: z.string().url({
    message: "Please enter a valid URL.",
  }).optional().or(z.literal("")),
})

export function VendorBusinessInfo() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const email = searchParams.get("email")

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      businessName: "",
      businessDescription: "",
      gstNumber: "",
      panNumber: "",
      businessEmail: "",
      businessContactNumber: "",
      website: "",
    },
  })

  useEffect(() => {
    async function loadExistingData() {
      if (!email) return;
      const { data: user } = await supabase.from('vendor_users').select('vendor_id').eq('email', email).single();
      if (!user) return;
      
      const { data: biz } = await supabase.from('vendor_businesses')
        .select('*')
        .eq('vendor_id', user.vendor_id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
        
      if (biz) {
        form.reset({
          businessName: biz.business_name || "",
          businessDescription: biz.business_description || "",
          gstNumber: biz.gst_number || "",
          panNumber: "", 
          businessEmail: biz.business_email || "",
          businessContactNumber: biz.business_phone || "",
          website: biz.website_url || "",
        });
      }
    }
    loadExistingData();
  }, [email, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!email) {
      setError("No email address provided. Please restart the sign-up process.")
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      
      // 1. Get the vendor_id associated with this email
      const { data: user, error: userError } = await supabase
        .from('vendor_users')
        .select('vendor_id')
        .eq('email', email)
        .single()
        
      if (userError || !user) {
        console.error("User lookup error:", userError)
        setError("Could not find your account. Please restart the sign-up process.")
        setIsLoading(false)
        return
      }

      // 2. Insert the business details
      const { error: businessError } = await supabase
        .from('vendor_businesses')
        .insert({
          vendor_id: user.vendor_id,
          business_name: values.businessName,
          business_description: values.businessDescription,
          gst_number: values.gstNumber || null,
          business_email: values.businessEmail,
          business_phone: values.businessContactNumber,
          website_url: values.website || null,
          status: 'pending'
        })
        
      if (businessError) {
        console.error("Business info error:", businessError)
        setError("Failed to save business details. Please try again.")
        setIsLoading(false)
        return
      }

      setIsLoading(false)
      // Redirect to the next step
      navigate(`/vendor/documents?email=${encodeURIComponent(email)}`)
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

      <div className="z-10 w-full max-w-xl flex flex-col items-center px-4">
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
                Business Details
              </h1>
              <p className="text-sm text-slate-500">
                Please provide your business information to continue.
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
                  name="businessName"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-medium text-slate-900">
                        Business Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Acme Corporation" 
                          className="h-10 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#00638a]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="businessDescription"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-medium text-slate-900">
                        Business Description <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Tell us about your business..." 
                          className="min-h-[100px] border-gray-200 focus-visible:ring-1 focus-visible:ring-[#00638a] resize-none"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormField
                    control={form.control}
                    name="gstNumber"
                    render={({ field }) => (
                      <FormItem className="space-y-1.5">
                        <FormLabel className="text-sm font-medium text-slate-900">
                          GST Number <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="22AAAAA0000A1Z5" 
                            className="h-10 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#00638a]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="panNumber"
                    render={({ field }) => (
                      <FormItem className="space-y-1.5">
                        <FormLabel className="text-sm font-medium text-slate-900">
                          PAN Number <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="ABCDE1234F" 
                            className="h-10 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#00638a]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormField
                    control={form.control}
                    name="businessEmail"
                    render={({ field }) => (
                      <FormItem className="space-y-1.5">
                        <FormLabel className="text-sm font-medium text-slate-900">
                          Business Email <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="contact@acme.com" 
                            type="email"
                            className="h-10 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#00638a]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="businessContactNumber"
                    render={({ field }) => (
                      <FormItem className="space-y-1.5">
                        <FormLabel className="text-sm font-medium text-slate-900">
                          Business Contact Number <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="+91 9876543210" 
                            className="h-10 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#00638a]"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-medium text-slate-900">
                        Website <span className="text-gray-500 font-normal">(Optional)</span>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="https://www.acme.com" 
                          type="url"
                          className="h-10 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#00638a]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-4">
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-[#00638a] hover:bg-[#005273] text-white h-10 font-semibold rounded-md disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isLoading ? "SAVING..." : "CONTINUE"}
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
