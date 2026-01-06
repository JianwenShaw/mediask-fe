import { createBrowserRouter } from "react-router";
import AdminLayout from "../layouts/AdminLayout";
import HospitalPage from "../pages/admin/HospitalPage";
import DoctorPage from "../pages/admin/DoctorPage";
import DrugPage from "../pages/admin/DrugPage";
import KnowledgePage from "../pages/admin/KnowledgePage";
import DashboardPage from "../pages/admin/DashboardPage";
import { Navigate } from "react-router";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <Navigate to="/admin/dashboard" replace />,
    },
    {
        path: "/admin",
        element: <AdminLayout />,
        children: [
            {
                index: true,
                element: <Navigate to="/admin/dashboard" replace />,
            },
            {
                path: "dashboard",
                element: <DashboardPage />,
            },
            {
                path: "hospitals",
                element: <HospitalPage />,
            },
            {
                path: "doctors",
                element: <DoctorPage />,
            },
            {
                path: "drugs",
                element: <DrugPage />,
            },
            {
                path: "knowledge",
                element: <KnowledgePage />,
            },
        ],
    },
]);
