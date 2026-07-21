import type { RouteObject } from "react-router-dom"
import { SignIn } from "./pages/SignIn"

export const authRoutes: RouteObject[] = [
  {
    index: true,
    element: <SignIn />,
  }
]
