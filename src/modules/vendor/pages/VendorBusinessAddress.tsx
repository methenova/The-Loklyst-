import { useState } from "react"
import { Box, MapPin } from "lucide-react"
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
import { Checkbox } from "@/components/ui/checkbox"

const addressSchema = z.object({
  addressLine1: z.string().min(3, "Address is required"),
  addressLine2: z.string().optional(),
  country: z.string().min(2, "Country is required"),
  state: z.string().min(2, "State is required"),
  city: z.string().min(2, "City is required"),
  pincode: z.string().min(5, "Valid pincode is required"),
  landmark: z.string().optional(),
  latitude: z.string().optional(),
  longitude: z.string().optional(),
  sameAsGst: z.boolean().default(false),
})

export function VendorBusinessAddress() {
  const [isLoading, setIsLoading] = useState(false)
  const [vendorId, setVendorId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const email = searchParams.get("email")

  const form = useForm<z.infer<typeof addressSchema>>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      addressLine1: "",
      addressLine2: "",
      country: "India",
      state: "",
      city: "",
      pincode: "",
      landmark: "",
      latitude: "",
      longitude: "",
      sameAsGst: false,
    },
  })

  useEffect(() => {
    async function loadData() {
      if (!email) return;
      const { data: user } = await supabase.from('vendor_users').select('vendor_id').eq('email', email).single();
      if (!user) return;
      setVendorId(user.vendor_id);
      
      const { data: address } = await supabase.from('vendor_addresses')
        .select('*')
        .eq('vendor_id', user.vendor_id)
        .eq('address_type', 'business')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
        
      if (address) {
        // Simple address parsing (since it's a combined string in DB)
        // In a real app we'd split properly, but here we just put the whole address in line1 for simplicity
        form.reset({
          addressLine1: address.address || "",
          addressLine2: "",
          country: address.country || "India",
          state: address.state || "",
          city: address.city || "",
          pincode: address.pincode || "",
          landmark: "",
          latitude: address.latitude ? address.latitude.toString() : "",
          longitude: address.longitude ? address.longitude.toString() : "",
          sameAsGst: false,
        });
      }
    }
    loadData();
  }, [email, form]);

  // Watch the checkbox to simulate auto-filling from GST
  const watchSameAsGst = form.watch("sameAsGst")

  const handleSameAsGstChange = (checked: boolean) => {
    form.setValue("sameAsGst", checked)
    if (checked) {
      // Simulate auto-filling from GST
      form.setValue("addressLine1", "123 Business Park")
      form.setValue("addressLine2", "Sector 42")
      form.setValue("city", "Mumbai")
      form.setValue("state", "Maharashtra")
      form.setValue("pincode", "400001")
    } else {
      // Clear fields if unchecked (optional logic)
      form.setValue("addressLine1", "")
      form.setValue("addressLine2", "")
      form.setValue("city", "")
      form.setValue("state", "")
      form.setValue("pincode", "")
    }
  }

  async function onSubmit(values: z.infer<typeof addressSchema>) {
    if (!vendorId) {
      setError("Vendor account not found. Please restart sign-up.")
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      
      const fullAddress = `${values.addressLine1} ${values.addressLine2 || ''} ${values.landmark ? `(Landmark: ${values.landmark})` : ''}`.trim()
      
      const { error: dbError } = await supabase.from('vendor_addresses').insert({
        vendor_id: vendorId,
        address_type: 'business',
        title: 'Business Address',
        address: fullAddress,
        city: values.city,
        state: values.state,
        country: values.country,
        pincode: values.pincode,
        latitude: values.latitude ? parseFloat(values.latitude) : null,
        longitude: values.longitude ? parseFloat(values.longitude) : null,
        is_default: true
      })

      if (dbError) throw dbError
      
      setIsLoading(false)
      navigate(`/vendor/review?email=${encodeURIComponent(email || '')}`)
    } catch (err: any) {
      console.error(err)
      setError(`Failed to save address: ${err.message || 'Unknown error'}`)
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
                Business Address
              </h1>
              <p className="text-sm text-slate-500">
                Where is your business located? This helps with delivery logistics.
              </p>
            </div>

            {error && (
              <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm text-center">
                {error}
              </div>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                
                {/* Same as GST Checkbox */}
                <div className="bg-slate-50 p-4 rounded-md border border-slate-200 flex items-center space-x-3 mb-2">
                  <Checkbox 
                    id="sameAsGst" 
                    checked={watchSameAsGst}
                    onCheckedChange={(checked) => handleSameAsGstChange(checked === true)}
                  />
                  <div className="leading-none">
                    <label
                      htmlFor="sameAsGst"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-800"
                    >
                      Same as GST Address?
                    </label>
                    <p className="text-xs text-slate-500 mt-1">
                      Check this to auto-fill your registered GST address.
                    </p>
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="addressLine1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Address Line 1 <span className="text-red-500">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="Flat, House no., Building, Company, Apartment" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="addressLine2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Address Line 2 (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Area, Street, Sector, Village" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Country <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="Country" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="State" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="City" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="pincode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pincode <span className="text-red-500">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="6-digit Pincode" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="landmark"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Landmark (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Near Apollo Hospital" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Google Maps Location */}
                <div className="p-4 border border-blue-100 bg-blue-50/50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-3">
                    <MapPin className="w-5 h-5 text-[#00638a]" />
                    <h3 className="text-sm font-semibold text-slate-800">Google Maps Location</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="latitude"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Latitude</FormLabel>
                          <FormControl>
                            <Input className="h-9" placeholder="e.g. 19.0760" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="longitude"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Longitude</FormLabel>
                          <FormControl>
                            <Input className="h-9" placeholder="e.g. 72.8777" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button type="button" variant="outline" className="w-full mt-3 h-9 text-xs">
                    USE CURRENT LOCATION
                  </Button>
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-[#00638a] hover:bg-[#005273] text-white h-11 font-semibold rounded-md"
                  >
                    {isLoading ? "SAVING..." : "REVIEW & SUBMIT"}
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
