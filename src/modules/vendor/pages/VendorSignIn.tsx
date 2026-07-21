import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Box, Eye, EyeOff } from "lucide-react"
import { Link } from "react-router-dom"
import { supabase } from "../../../lib/supabase"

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
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  password: z.string().min(1, {
    message: "Password is required.",
  }),
})

export function VendorSignIn() {
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setIsLoading(true)
      setError(null)

      // Look up vendor_user by email in the vendor_users table
      const { data: vendorUser, error: fetchError } = await supabase
        .from('vendor_users')
        .select('*, vendors(*)')
        .eq('email', values.email)
        .single()

      if (fetchError || !vendorUser) {
        setError("Invalid email or password.")
        return
      }

      if (values.password !== vendorUser.password) {
        setError("Invalid email or password.")
        return
      }

      // Extract the joined vendor object
      const vendor = vendorUser.vendors;
      
      // If for some reason the joined vendor is missing, fail safely
      if (!vendor) {
        setError("Vendor profile not found.")
        return
      }

      // Login successful — persist vendor info in sessionStorage
      const vendorToSave = { ...vendor, user_name: vendorUser.name, user_email: vendorUser.email };
      sessionStorage.setItem('vendor', JSON.stringify(vendorToSave))
      console.log("Vendor signed in:", vendor)
      
      if (vendor.status === 'active' || vendor.status === 'approved') {
        window.location.href = "/vendor"
      } else {
        window.location.href = `/vendor/verification-pending?email=${encodeURIComponent(vendorUser.email)}`
      }

    } catch (err) {
      console.error(err)
      setError("An unexpected error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#f7f9fc] relative overflow-hidden font-sans">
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
                Vendor Sign In
              </h1>
              <p className="text-sm text-slate-500">
                Log in to manage your vendor account
              </p>
            </div>

            {error && (
              <div className="mb-6 p-3 rounded text-sm bg-red-50 text-red-600 border border-red-200">
                {error}
              </div>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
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
                  name="password"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <FormLabel className="text-sm font-medium text-slate-900">
                          Password <span className="text-red-500">*</span>
                        </FormLabel>
                        <a href="#" className="text-sm text-[#00638a] hover:underline">
                          Forgot password?
                        </a>
                      </div>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            placeholder="Password" 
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

                <div className="pt-2">
                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-[#00638a] hover:bg-[#005273] text-white h-10 font-semibold rounded-md disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isLoading ? "SIGNING IN..." : "SIGN IN"}
                  </Button>
                </div>

                <div className="mt-6 text-center text-sm text-slate-500 pt-4 border-t border-gray-100">
                  Don't have an account?{" "}
                  <Link to="/vendor/signup" className="text-[#00638a] hover:underline font-medium">
                    Sign up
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
