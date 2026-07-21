import { createBrowserRouter } from "react-router-dom"
import Layout from "../components/shared/Layout"
import Home from "../pages/Home"
import { adminRoutes } from "../modules/admin/admin.routes"
import { authRoutes } from "../modules/auth/auth.routes"
import { AdminSignIn } from "../modules/admin/pages/AdminSignIn"
import { vendorRoutes } from "../modules/vendor/vendor.routes"
import { VendorSignIn } from "../modules/vendor/pages/VendorSignIn"
import { VendorSignUp } from "../modules/vendor/pages/VendorSignUp"
import { VendorVerifyContact } from "../modules/vendor/pages/VendorVerifyContact"
import { VendorBusinessInfo } from "../modules/vendor/pages/VendorBusinessInfo"
import { VendorUploadDocuments } from "../modules/vendor/pages/VendorUploadDocuments"
import { VendorBankDetails } from "../modules/vendor/pages/VendorBankDetails"
import { VendorBusinessAddress } from "../modules/vendor/pages/VendorBusinessAddress"
import { VendorReviewSubmit } from "../modules/vendor/pages/VendorReviewSubmit"
import { VendorVerificationPending } from "../modules/vendor/pages/VendorVerificationPending"

import { ServiceSignIn } from "../modules/services/pages/ServiceSignIn"

import { serviceRoutes } from "../modules/services/service.routes"

export const router = createBrowserRouter([
  {
    path: "/login",
    children: authRoutes,
  },
  {
    path: "/admin/login",
    element: <AdminSignIn />,
  },
  {
    path: "/service/login",
    element: <ServiceSignIn />,
  },
  {
    path: "/vendor/login",
    element: <VendorSignIn />,
  },
  {
    path: "/vendor/signup",
    element: <VendorSignUp />,
  },
  {
    path: "/vendor/verify",
    element: <VendorVerifyContact />,
  },
  {
    path: "/vendor/business-info",
    element: <VendorBusinessInfo />,
  },
  {
    path: "/vendor/documents",
    element: <VendorUploadDocuments />,
  },
  {
    path: "/vendor/bank-details",
    element: <VendorBankDetails />,
  },
  {
    path: "/vendor/business-address",
    element: <VendorBusinessAddress />,
  },
  {
    path: "/vendor/review",
    element: <VendorReviewSubmit />,
  },
  {
    path: "/vendor/verification-pending",
    element: <VendorVerificationPending />,
  },
  {
    path: "/",
    element: <Home />,
  },
  {
    element: <Layout />,
    children: [
      {
        path: "admin",
        children: adminRoutes,
      },
      {
        path: "vendor",
        children: vendorRoutes,
      },
      {
        path: "service",
        children: serviceRoutes,
      },
    ],
  },
])
