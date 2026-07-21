import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Box, Eye, EyeOff } from "lucide-react"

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
import { Checkbox } from "@/components/ui/checkbox"
import { supabase } from "../../../lib/supabase"

const formSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  password: z.string().min(1, {
    message: "Password is required.",
  }),
  rememberMe: z.boolean().default(false).optional(),
})

export function AdminSignIn() {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setIsLoading(true)
      setError(null)
      
      const { data: admin, error: fetchError } = await supabase
        .from('admins')
        .select('*')
        .eq('email', values.email)
        .single()
        
      if (fetchError || !admin) {
        console.error("Fetch error:", fetchError)
        setError("Invalid email or password.")
        return
      }

      // NOTE: In a production app, password hashing should be verified server-side 
      // (e.g., using Supabase Edge Functions or native Supabase Auth).
      // For this custom implementation, we do a direct check against the password_hash column.
      if (admin.password_hash !== values.password) {
        setError("Invalid email or password.")
        return
      }

      if (admin.status !== 'active') {
        setError("Your account is not active. Please contact support.")
        return
      }

      // Login successful
      console.log("Admin signed in successfully:", admin)
      
      // Update last_login_at
      const { error: updateError } = await supabase
        .from('admins')
        .update({ last_login_at: new Date().toISOString() })
        .eq('id', admin.id)
        
      if (updateError) {
        console.error("Failed to update last login time:", updateError)
      }

      // Fetch admin role to determine redirect URL
      const { data: roleData, error: roleError } = await supabase
        .from('admin_roles')
        .select('roles(name)')
        .eq('admin_id', admin.id)
        .limit(1)
        .single()
        
      let redirectUrl = "/admin"
      
      if (!roleError && roleData && roleData.roles) {
        // Handle both possible Supabase JS client types (object or array depending on relation)
        const roleName = Array.isArray(roleData.roles) 
          ? roleData.roles[0]?.name 
          : (roleData.roles as any).name
          
        if (roleName === 'vendor admin' || roleName === 'vendor_admin') {
          redirectUrl = "/admin/vendor"
        } else if (roleName === 'delivery admin' || roleName === 'delivery_admin') {
          redirectUrl = "/admin/delivery"
        } else if (roleName === 'finance admin' || roleName === 'finance_admin') {
          redirectUrl = "/admin/finance"
        }
      }

      window.location.href = redirectUrl
      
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
                Log in to your account
              </h1>
              <p className="text-sm text-slate-500">
                Enter your email and password below to log in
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

                <FormField
                  control={form.control}
                  name="rememberMe"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-2 space-y-0 pt-2">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="border-gray-300 data-[state=checked]:bg-[#00638a] data-[state=checked]:border-[#00638a]"
                        />
                      </FormControl>
                      <FormLabel className="text-sm font-normal text-slate-600 cursor-pointer">
                        Remember me
                      </FormLabel>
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

                <div className="text-center mt-6">
                  <p className="text-sm text-slate-500">
                    Don't have an account? <a href="#" className="text-[#00638a] font-medium hover:underline">Create one</a>
                  </p>
                </div>
              </form>
            </Form>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-sm text-slate-400">
          Copyright © DigiMirai
        </div>
      </div>
    </div>
  )
}
