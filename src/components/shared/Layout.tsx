import { Outlet, Link, useLocation, useNavigate } from "react-router-dom"
import { useTheme } from "../ui/ThemeProvider"
import {
  LayoutDashboard,
  Users,
  FileText,
  Receipt,
  ShoppingCart,
  Package,
  FileCheck,
  Folder,
  Calculator,
  Target,
  DollarSign,
  BookOpen,
  UserCheck,
  TrendingUp,
  GraduationCap,
  ChevronDown,
  Search,
  Moon,
  Sun,
  PanelLeft,
  Settings,
  Briefcase,
  Megaphone,
  Truck,
  LifeBuoy
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function Layout() {
  const { setTheme, theme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  
  const isVendor = location.pathname.startsWith('/vendor')
  const isService = location.pathname.startsWith('/service')
  const basePath = isVendor ? '/vendor' : isService ? '/service' : '/admin'
  
  const adminNavItems = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard, hasSubmenu: true },
    { name: "Vendor Request List", href: "/admin/vendor/requests", icon: FileText, hasSubmenu: false },
  ]

  const vendorNavItems = [
    { name: "Dashboard", href: "/vendor", icon: LayoutDashboard, hasSubmenu: true },
    { name: "Business", href: "/vendor/business", icon: Briefcase, hasSubmenu: true },
    { name: "Products", href: "/vendor/products", icon: Package, hasSubmenu: true },
    { name: "Orders", href: "/vendor/orders", icon: ShoppingCart, hasSubmenu: true },
    { name: "Customers", href: "/vendor/customers", icon: Users, hasSubmenu: true },
    { name: "Marketing", href: "/vendor/marketing", icon: Megaphone, hasSubmenu: true },
    { name: "Delivery", href: "/vendor/delivery", icon: Truck, hasSubmenu: true },
    { name: "Finance", href: "/vendor/finance", icon: DollarSign, hasSubmenu: true },
    { name: "Employees", href: "/vendor/employees", icon: UserCheck, hasSubmenu: true },
    { name: "Reports", href: "/vendor/reports", icon: FileText, hasSubmenu: true },
    { name: "Settings", href: "/vendor/settings", icon: Settings, hasSubmenu: false },
    { name: "Support", href: "/vendor/support", icon: LifeBuoy, hasSubmenu: false },
  ]

  const serviceNavItems = [
    { name: "Dashboard", href: "/service", icon: LayoutDashboard, hasSubmenu: true },
    { name: "Business", href: "/service/business", icon: Briefcase, hasSubmenu: true },
    { name: "Services", href: "/service/services", icon: Package, hasSubmenu: true },
    { name: "Requests", href: "/service/requests", icon: ShoppingCart, hasSubmenu: true },
    { name: "Customers", href: "/service/customers", icon: Users, hasSubmenu: true },
    { name: "Marketing", href: "/service/marketing", icon: Megaphone, hasSubmenu: true },
    { name: "Finance", href: "/service/finance", icon: DollarSign, hasSubmenu: true },
    { name: "Employees", href: "/service/employees", icon: UserCheck, hasSubmenu: true },
    { name: "Reports", href: "/service/reports", icon: FileText, hasSubmenu: true },
    { name: "Settings", href: "/service/settings", icon: Settings, hasSubmenu: false },
    { name: "Support", href: "/service/support", icon: LifeBuoy, hasSubmenu: false },
  ]

  const navItems = isVendor ? vendorNavItems : isService ? serviceNavItems : adminNavItems

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col border-r bg-background sm:flex">
        <div className="flex h-20 items-center justify-center px-4">
          <h1 className="text-2xl font-bold text-foreground">Loklyst</h1>
        </div>
        
        <div className="px-4 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search menu..."
              className="w-full bg-background pl-9"
            />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1 scrollbar-thin">
          {navItems.map((item) => {
            // Check if current path starts with the item's href for active state
            // Special handling for Dashboard to not match everything
            const isActive = item.href === basePath 
              ? location.pathname === basePath || location.pathname === `${basePath}/`
              : location.pathname.startsWith(item.href)

            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center justify-between rounded-sm px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#e6f0f9] text-[#0f62a8] border-l-[3px] border-[#0f62a8]"
                    : "text-[#4b5563] hover:bg-muted hover:text-foreground border-l-[3px] border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={`h-[18px] w-[18px] ${isActive ? 'text-[#0f62a8]' : ''}`} />
                  {item.name}
                </div>
                {item.hasSubmenu && (
                  <ChevronDown className="h-4 w-4 opacity-50" />
                )}
              </Link>
            )
          })}
        </nav>
      </aside>
      
      <div className="flex flex-col sm:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/50 backdrop-blur-xl px-4 sm:h-16 sm:px-6">
          <Sheet>
            <SheetTrigger asChild>
              <Button size="icon" variant="outline" className="sm:hidden">
                <PanelLeft className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <div className="flex h-20 items-center justify-center border-b px-4">
                <h1 className="text-xl font-bold text-foreground">Loklyst</h1>
              </div>
              <div className="px-4 py-4">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search menu..."
                    className="w-full bg-background pl-9"
                  />
                </div>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 space-y-1">
                {navItems.map((item) => {
                  const isActive = item.href === basePath 
                    ? location.pathname === basePath || location.pathname === `${basePath}/`
                    : location.pathname.startsWith(item.href)

                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`flex items-center justify-between rounded-sm px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[#e6f0f9] text-[#0f62a8] border-l-[3px] border-[#0f62a8]"
                          : "text-[#4b5563] hover:bg-muted hover:text-foreground border-l-[3px] border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className={`h-[18px] w-[18px] ${isActive ? 'text-[#0f62a8]' : ''}`} />
                        {item.name}
                      </div>
                      {item.hasSubmenu && (
                        <ChevronDown className="h-4 w-4 opacity-50" />
                      )}
                    </Link>
                  )
                })}
              </nav>
            </SheetContent>
          </Sheet>
          
          <div className="flex w-full items-center justify-end gap-4 md:ml-auto md:gap-2 lg:gap-4">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full overflow-hidden"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full overflow-hidden ring-1 ring-border/50">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="https://i.pravatar.cc/150?u=a042581f4e29026704d" alt="@user" />
                    <AvatarFallback>OM</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 mt-2 glass">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer">Profile</DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer">Settings</DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer">Billing</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer text-destructive" onClick={() => navigate(`${basePath}/login`)}>Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 md:gap-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
