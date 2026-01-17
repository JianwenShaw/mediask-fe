// apps/web/src/layouts/DoctorLayout.tsx
import React from 'react';
import BaseDashboardLayout from './BaseDashboardLayout';
import { DOCTOR_MENU_ITEMS, DOCTOR_BREADCRUMB_MAP } from '../config/menus';

const DoctorLayout: React.FC = () => {
    return (
        <BaseDashboardLayout
            menuItems={DOCTOR_MENU_ITEMS}
            breadcrumbMap={DOCTOR_BREADCRUMB_MAP}
            rootPath="doctor"
            title="Doctor Station"
            extraHeaderContent={
                <div className="hidden md:flex items-center gap-2 text-gray-500 bg-gray-50 px-3 py-1.5 rounded-md border border-gray-100">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-sm font-medium">接诊中</span>
                </div>
            }
        />
    );
};

export default DoctorLayout;
