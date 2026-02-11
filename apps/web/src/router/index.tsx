import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from "react-router";
import { Spin } from 'antd';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import RouteError from '../components/common/RouteError';

// Lazy load layouts
const AdminLayout = lazy(() => import("../layouts/AdminLayout"));
const DoctorLayout = lazy(() => import("../layouts/DoctorLayout"));

// Lazy load Admin Pages
const HospitalPage = lazy(() => import("../pages/admin/HospitalPage"));
const DoctorPage = lazy(() => import("../pages/admin/DoctorPage"));
const DrugPage = lazy(() => import("../pages/admin/DrugPage"));
const AdminKnowledgePage = lazy(() => import("../pages/admin/KnowledgePage"));
const AdminSchedulePage = lazy(() => import("../pages/admin/SchedulePage"));
const AdminAuditPage = lazy(() => import("../pages/admin/AuditPage"));
const AdminStatisticsPage = lazy(() => import("../pages/admin/StatisticsPage"));
const DashboardPage = lazy(() => import("../pages/admin/DashboardPage"));

// Lazy load Doctor Pages
const DoctorDashboardPage = lazy(() => import("../pages/doctor/DashboardPage"));
const DoctorPatientPage = lazy(() => import("../pages/doctor/PatientPage"));
const DoctorConsultationPage = lazy(() => import("../pages/doctor/ConsultationPage"));
const DoctorSchedulePage = lazy(() => import("../pages/doctor/SchedulePage"));
// const DoctorKnowledgePage = lazy(() => import("../pages/doctor/KnowledgePage"));
const DoctorEMRPage = lazy(() => import("../pages/doctor/EMRPage"));
const DoctorPrescriptionPage = lazy(() => import("../pages/doctor/PrescriptionPage"));

// Loading Component
const PageLoading = () => (
    <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        minHeight: 400
    }}>
        <Spin size="large" />
    </div>
);

// Suspense Wrapper
const SuspenseLayout = ({ children }: { children: React.ReactNode }) => (
    <Suspense fallback={<PageLoading />}>
        {children}
    </Suspense>
);

export const router = createBrowserRouter([
    {
        path: "/login",
        element: <LoginPage />,
    },
    {
        path: "/register",
        element: <RegisterPage />,
    },
    {
        path: "/",
        element: <Navigate to="/admin/dashboard" replace />,
    },
    {
        path: "/admin",
        errorElement: <RouteError />,
        element: (
            <ProtectedRoute allowedRoles={['admin']}>
                <SuspenseLayout><AdminLayout /></SuspenseLayout>
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: <Navigate to="/admin/dashboard" replace />,
            },
            {
                path: "dashboard",
                element: <SuspenseLayout><DashboardPage /></SuspenseLayout>,
            },
            {
                path: "hospitals",
                element: <SuspenseLayout><HospitalPage /></SuspenseLayout>,
            },
            {
                path: "doctors",
                element: <SuspenseLayout><DoctorPage /></SuspenseLayout>,
            },
            {
                path: "drugs",
                element: <SuspenseLayout><DrugPage /></SuspenseLayout>,
            },
            {
                path: "knowledge",
                element: <SuspenseLayout><AdminKnowledgePage /></SuspenseLayout>,
            },
            {
                path: "schedule",
                element: <SuspenseLayout><AdminSchedulePage /></SuspenseLayout>,
            },
            {
                path: "audit",
                element: <SuspenseLayout><AdminAuditPage /></SuspenseLayout>,
            },
            {
                path: "statistics",
                element: <SuspenseLayout><AdminStatisticsPage /></SuspenseLayout>,
            },
        ],
    },
    {
        path: "/doctor",
        errorElement: <RouteError />,
        element: (
            <ProtectedRoute allowedRoles={['doctor']}>
                <SuspenseLayout><DoctorLayout /></SuspenseLayout>
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: <Navigate to="/doctor/dashboard" replace />,
            },
            {
                path: "dashboard",
                element: <SuspenseLayout><DoctorDashboardPage /></SuspenseLayout>,
            },
            {
                path: "patients",
                element: <SuspenseLayout><DoctorPatientPage /></SuspenseLayout>,
            },
            {
                path: "consultations",
                element: <SuspenseLayout><DoctorConsultationPage /></SuspenseLayout>,
            },
            {
                path: "schedule",
                element: <SuspenseLayout><DoctorSchedulePage /></SuspenseLayout>,
            },
            // {
            //     path: "knowledge",
            //     element: <SuspenseLayout><DoctorKnowledgePage /></SuspenseLayout>,
            // },
            {
                path: "emr",
                element: <SuspenseLayout><DoctorEMRPage /></SuspenseLayout>,
            },
            {
                path: "prescription",
                element: <SuspenseLayout><DoctorPrescriptionPage /></SuspenseLayout>,
            },
        ],
    },
]);
