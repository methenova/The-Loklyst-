import type { RouteObject } from "react-router-dom"
import { VendorDashboard } from "./pages/VendorDashboard"

// Base path will be "/vendor"
export const vendorRoutes: RouteObject[] = [
  {
    index: true,
    element: <VendorDashboard />,
  }
]
