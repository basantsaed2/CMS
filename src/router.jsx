import { createBrowserRouter } from "react-router-dom";
import AdminLayout from "./Layout/AdminLayout";
import { SidebarProvider } from "./components/ui/sidebar";
import ProtAuth from "./Auth/ProtAuth";
import LoginAdmin from "./Pages/Autherzation/LoginAdmin";
import NotFound from "./Pages/NotFound";
import ProtectedRoute from "./Auth/ProtectedRoute";
import AuthLayout from "./Layout/AuthLayout";
import Home from "./Pages/Admin/Home/Home";
import PaymentMethod from "./Pages/Admin/Setting/PaymentMethod/PaymentMethod";
import AddPaymentMethod from "./Pages/Admin/Setting/PaymentMethod/AddPaymentMethod";
import Plans from "./Pages/Admin/Plans/Plans";
import AddPlans from "./Pages/Admin/Plans/AddPlans";
import Categories from "./Pages/Admin/Categories/Categories";
import AddCategories from "./Pages/Admin/Categories/AddCategories";
import Templates from "./Pages/Admin/Templates/Templates";
import AddTemplates from "./Pages/Admin/Templates/AddTemplates";
import AddUser from "./Pages/Admin/Users/AddUser";
import Users from "./Pages/Admin/Users/Users";
import PromoCode from "./Pages/Admin/Setting/PromoCode/PromoCode";
import AddPromoCode from "./Pages/Admin/Setting/PromoCode/AddPromoCode";
import Subscriptions from "./Pages/Admin/Subscriptions/Subscriptions";
import Payments from "./Pages/Admin/Payments/Payments";
import Websites from "./Pages/Admin/Websites/Websites";

const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      {
        path: "login",
        element: (
          <ProtAuth>
            <LoginAdmin />
          </ProtAuth>
        ),
      },
    ],
  },
  {
    element: (
      <ProtectedRoute>
        <SidebarProvider>
          <AdminLayout />
        </SidebarProvider>
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "users",
        children: [
          { index: true, element: <Users /> },
          { path: "add", element: <AddUser /> },
        ],
      },
      {
        path: "plans",
        children: [
          { index: true, element: <Plans /> },
          { path: "add", element: <AddPlans /> },
        ],
      },
      {
        path: "categories",
        children: [
          { index: true, element: <Categories /> },
          { path: "add", element: <AddCategories /> },
        ],
      },
      {
        path: "templates",
        children: [
          { index: true, element: <Templates /> },
          { path: "add", element: <AddTemplates /> },
        ],
      },
      {
        path: "subscriptions",
        element: <Subscriptions />
      },
      {
        path: "payments",
        element: <Payments />
      },
      {
        path: "websites",
        element: <Websites />
      },
      {
        path: "setting",
        children: [
          {
            path: "payment_method",
            children: [
              { index: true, element: <PaymentMethod /> },
              { path: "add", element: <AddPaymentMethod /> },
            ],
          },
          {
            path: "promo_code",
            children: [
              { index: true, element: <PromoCode /> },
              { path: "add", element: <AddPromoCode /> },
            ],
          },
        ],
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
]);

export default router;