import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Box, Eye, EyeOff } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { Checkbox } from "@/components/ui/checkbox"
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

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  phone: z.string().min(10, {
    message: "Please enter a valid 10-digit mobile number.",
  }),
  password: z.string().min(8, {
    message: "Password must be at least 8 characters.",
  }),
  confirmPassword: z.string(),
  terms: z.boolean().refine((val) => val === true, {
    message: "You must agree to the terms and conditions.",
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
})

export function VendorSignUp() {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setIsLoading(true)
      setError(null)
      
      // 1. Create Vendor
      const slug = values.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(Math.random() * 10000)
      const { data: vendor, error: vendorError } = await supabase
        .from('vendors')
        .insert({
          name: values.name + "'s Business",
          slug: slug,
          email: values.email,
          status: 'pending',
          is_active: false
        })
        .select()
        .single()

      if (vendorError || !vendor) {
        console.error("Vendor creation error:", vendorError)
        setError("Failed to create vendor account. Please try again.")
        setIsLoading(false)
        return
      }

      // 2. Create Owner Role for this vendor
      const { data: role, error: roleError } = await supabase
        .from('vendor_roles')
        .insert({
          vendor_id: vendor.id,
          name: 'Owner',
          slug: 'owner',
          description: 'Full access to everything',
          status: 'active'
        })
        .select()
        .single()

      if (roleError || !role) {
        console.error("Role creation error:", roleError)
        setError("Failed to set up permissions. Please try again.")
        setIsLoading(false)
        return
      }

      // 3. Create Vendor User
      const { error: userError } = await supabase
        .from('vendor_users')
        .insert({
          vendor_id: vendor.id,
          role_id: role.id,
          name: values.name,
          email: values.email,
          phone: values.phone,
          password: values.password, // Storing directly for demo
          status: 'active'
        })

      if (userError) {
        console.error("User creation error:", userError)
        setError("Failed to create user profile. Please try again.")
        setIsLoading(false)
        return
      }
      
      // Success
      setIsLoading(false)
      navigate(`/vendor/verify?email=${encodeURIComponent(values.email)}`)
      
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
            <div className="flex flex-col items-center text-center mb-8">
              <h1 className="text-2xl font-semibold text-slate-900 mb-2">
                Create a Vendor Account
              </h1>
              <p className="text-sm text-slate-500">
                Sign up to start managing your services
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
                {error}
              </div>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-medium text-slate-900">
                        Full Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="John Doe" 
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
                  name="email"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-medium text-slate-900">
                        Email address <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="email@example.com" 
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
                  name="phone"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-medium text-slate-900">
                        Mobile number <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="9876543210" 
                          type="tel"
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
                  name="password"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-medium text-slate-900">
                        Password <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            placeholder="Create a password" 
                            type={showPassword ? "text" : "password"} 
                            className="h-10 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#00638a] pr-10"
                            {...field} 
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-medium text-slate-900">
                        Confirm Password <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            placeholder="Confirm your password" 
                            type={showConfirmPassword ? "text" : "password"} 
                            className="h-10 border-gray-200 focus-visible:ring-1 focus-visible:ring-[#00638a] pr-10"
                            {...field} 
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="terms"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md py-2">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="data-[state=checked]:bg-[#00638a] data-[state=checked]:border-[#00638a] mt-0.5"
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel className="text-sm font-medium text-slate-700 font-normal">
                          I agree to the <Link to="/terms" className="text-[#00638a] hover:underline">Terms and Conditions</Link>
                        </FormLabel>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />

                <div className="pt-2">
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-[#00638a] hover:bg-[#005273] text-white h-10 font-semibold rounded-md disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isLoading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
                  </Button>
                </div>

                <div className="mt-6 text-center text-sm text-slate-500 pt-4 border-t border-gray-100">
                  Already have an account?{" "}
                  <Link to="/vendor/login" className="text-[#00638a] hover:underline font-medium">
                    Log in
                  </Link>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  )
}
