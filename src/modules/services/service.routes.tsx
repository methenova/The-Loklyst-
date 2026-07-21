import type { RouteObject } from "react-router-dom"
import { ServiceDashboard } from "./pages/ServiceDashboard"

export const serviceRoutes: RouteObject[] = [
  {
    index: true,
    element: <ServiceDashboard />,
  },
]
