import { createBrowserRouter } from "react-router";
import AdminLayout from "../layouts/AdminLayout";
import HospitalPage from "../pages/admin/HospitalPage";
import DoctorPage from "../pages/admin/DoctorPage";
import DrugPage from "../pages/admin/DrugPage";
import KnowledgePage from "../pages/admin/KnowledgePage";
import DashboardPage from "../pages/admin/DashboardPage";

// Doctor Pages
import DoctorLayout from "../layouts/DoctorLayout";
import DoctorDashboardPage from "../pages/doctor/DashboardPage";
import DoctorPatientPage from "../pages/doctor/PatientPage";
import DoctorConsultationPage from "../pages/doctor/ConsultationPage";
import DoctorSchedulePage from "../pages/doctor/SchedulePage";
import DoctorKnowledgePage from "../pages/doctor/KnowledgePage";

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
    {
        path: "/doctor",
        element: <DoctorLayout />,
        children: [
            {
                index: true,
                element: <Navigate to="/doctor/dashboard" replace />,
            },
            {
                path: "dashboard",
                element: <DoctorDashboardPage />,
            },
            {
                path: "patients",
                element: <DoctorPatientPage />,
            },
            {
                path: "consultations",
                element: <DoctorConsultationPage />,
            },
            {
                path: "schedule",
                element: <DoctorSchedulePage />,
            },
            {
                path: "knowledge",
                element: <DoctorKnowledgePage />,
            },
        ],
    },
]);
