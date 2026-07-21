import type { RouteObject } from "react-router-dom"
import { SuperAdminDashboard } from "./super_admin/SuperAdminDashboard"
import { VendorAdminDashboard } from "./vendor_admin/VendorAdminDashboard"
import { VendorRequestList } from "./vendor_admin/VendorRequestList"
import { VendorReviewApplication } from "./vendor_admin/VendorReviewApplication"
import { DeliveryAdminDashboard } from "./delivery_admin/DeliveryAdminDashboard"
import { FinanceAdminDashboard } from "./finance_admin/FinanceAdminDashboard"
import { RolesList } from "./pages/RolesList"

// Base path will be "/admin"
export const adminRoutes: RouteObject[] = [
  {
    index: true,
    element: <SuperAdminDashboard />,
  },
  {
    path: "roles",
    element: <RolesList />,
  },
  {
    path: "vendor",
    element: <VendorAdminDashboard />,
  },
  {
    path: "vendor/requests",
    element: <VendorRequestList />,
  },
  {
    path: "vendor/requests/:id",
    element: <VendorReviewApplication />,
  },
  {
    path: "delivery",
    element: <DeliveryAdminDashboard />,
  },
  {
    path: "finance",
    element: <FinanceAdminDashboard />,
  }
]
