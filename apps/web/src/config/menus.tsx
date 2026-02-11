import React from 'react';
import {
    BankOutlined,
    UserOutlined,
    MedicineBoxOutlined,
    ReadOutlined,
    DashboardOutlined,
    MessageOutlined,
    CalendarOutlined,
    BarChartOutlined,
    SafetyCertificateOutlined,
    FileTextOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';

export const ADMIN_MENU_ITEMS: MenuProps['items'] = [
    {
        key: '/admin/dashboard',
        icon: <DashboardOutlined />,
        label: '工作台',
    },
    {
        key: '/admin/hospitals',
        icon: <BankOutlined />,
        label: '医院科室管理',
    },
    {
        key: '/admin/doctors',
        icon: <UserOutlined />,
        label: '医生管理',
    },
    {
        key: '/admin/schedule',
        icon: <CalendarOutlined />,
        label: '排班管理',
    },
    {
        key: '/admin/drugs',
        icon: <MedicineBoxOutlined />,
        label: '药品字典',
    },
    {
        key: '/admin/knowledge',
        icon: <ReadOutlined />,
        label: '知识库管理',
    },
    {
        key: '/admin/statistics',
        icon: <BarChartOutlined />,
        label: '数据统计',
    },
    {
        key: '/admin/audit',
        icon: <SafetyCertificateOutlined />,
        label: '审计日志',
    },
];

export const DOCTOR_MENU_ITEMS: MenuProps['items'] = [
    {
        key: '/doctor/dashboard',
        icon: <DashboardOutlined />,
        label: '工作台',
    },
    {
        key: '/doctor/patients',
        icon: <UserOutlined />,
        label: '患者管理',
    },
    {
        key: '/doctor/consultations',
        icon: <MessageOutlined />,
        label: '在线问诊',
    },
    {
        key: '/doctor/schedule',
        icon: <CalendarOutlined />,
        label: '我的排班',
    },
    // {
    //     key: '/doctor/knowledge',
    //     icon: <ReadOutlined />,
    //     label: '医学知识库',
    // },
    {
        key: '/doctor/emr',
        icon: <FileTextOutlined />,
        label: '电子病历',
    },
    {
        key: '/doctor/prescription',
        icon: <MedicineBoxOutlined />,
        label: '电子处方',
    },
];

export const ADMIN_BREADCRUMB_MAP: Record<string, string> = {
    dashboard: '工作台',
    hospitals: '医院科室管理',
    doctors: '医生管理',
    drugs: '药品字典',
    knowledge: '知识库管理',
    admin: '管理系统'
};

export const DOCTOR_BREADCRUMB_MAP: Record<string, string> = {
    dashboard: '工作台',
    patients: '患者管理',
    consultations: '在线问诊',
    schedule: '我的排班',
    knowledge: '医学知识库',
    emr: '电子病历',
    prescription: '电子处方',
    doctor: '医生工作站'
};
