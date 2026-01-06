import React, { useState } from 'react';
import { Layout, Menu, Dropdown, Avatar, Space, theme, Breadcrumb, Button, Badge, Tooltip } from 'antd';
import { Outlet, useNavigate, useLocation, Link } from 'react-router';
import {
    CalendarOutlined,
    UserOutlined,
    MessageOutlined,
    ReadOutlined,
    DashboardOutlined,
    LogoutOutlined,
    SettingOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    BellOutlined,
    QuestionCircleOutlined,
} from '@ant-design/icons';

const { Header, Sider, Content, Footer } = Layout;

const DoctorLayout: React.FC = () => {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const {
        token: { colorBgContainer, borderRadiusLG, colorBgLayout },
    } = theme.useToken();

    const menuItems = [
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
        {
            key: '/doctor/knowledge',
            icon: <ReadOutlined />,
            label: '医学知识库',
        },
    ];

    const getBreadcrumbItems = () => {
        const pathSnippets = location.pathname.split('/').filter((i) => i);
        const breadcrumbItems = [
            {
                title: <Link to="/doctor/dashboard">首页</Link>,
            },
        ];

        let url = '/doctor';
        const breadcrumbNameMap: Record<string, string> = {
            dashboard: '工作台',
            patients: '患者管理',
            consultations: '在线问诊',
            schedule: '我的排班',
            knowledge: '医学知识库',
            doctor: '医生工作站'
        };

        pathSnippets.forEach((snippet, index) => {
            if (snippet === 'doctor') return;
            url += `/${snippet}`;
            const isLast = index === pathSnippets.length - 1;
            breadcrumbItems.push({
                title: isLast ? (
                    <span>{breadcrumbNameMap[snippet] || snippet}</span>
                ) : (
                    <Link to={url}>{breadcrumbNameMap[snippet] || snippet}</Link>
                ),
            });
        });

        return breadcrumbItems;
    };

    const userMenu = {
        items: [
            {
                key: 'profile',
                icon: <UserOutlined />,
                label: '个人资料',
            },
            {
                key: 'settings',
                icon: <SettingOutlined />,
                label: '偏好设置',
            },
            {
                type: 'divider',
            } as const,
            {
                key: 'logout',
                icon: <LogoutOutlined />,
                danger: true,
                label: '退出登录',
            },
        ],
    };

    return (
        <Layout className="min-h-screen">
            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                theme="light"
                className="border-r border-gray-200 shadow-sm z-10"
                width={240}
            >
                <div className="flex items-center justify-center h-16 border-b border-gray-100 transition-all duration-200 overflow-hidden">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-md">
                            D
                        </div>
                        {!collapsed && (
                            <span className="font-bold text-lg text-slate-800 tracking-tight whitespace-nowrap">
                                Doctor Station
                            </span>
                        )}
                    </div>
                </div>
                <Menu
                    theme="light"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    onClick={({ key }) => navigate(key)}
                    className="border-none mt-2 px-2"
                    items={menuItems.map(item => ({
                        ...item,
                        className: 'rounded-md mb-1'
                    }))}
                />
            </Sider>
            <Layout style={{ background: colorBgLayout }}>
                <Header
                    style={{
                        background: colorBgContainer,
                        padding: '0 24px',
                    }}
                    className="flex justify-between items-center sticky top-0 z-10 shadow-sm"
                >
                    <div className="flex items-center gap-4">
                        <Button
                            type="text"
                            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            onClick={() => setCollapsed(!collapsed)}
                            style={{
                                fontSize: '16px',
                                width: 48,
                                height: 48,
                            }}
                        />
                        <div className="hidden md:flex items-center gap-2 text-gray-500 bg-gray-50 px-3 py-1.5 rounded-md border border-gray-100">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                            <span className="text-sm font-medium">接诊中</span>
                        </div>
                    </div>

                    <Space size="large">
                        <Tooltip title="帮助中心">
                            <Button type="text" icon={<QuestionCircleOutlined />} className="text-gray-500" />
                        </Tooltip>
                        <Tooltip title="待办事项">
                            <Badge count={2} size="small" offset={[-5, 5]}>
                                <Button type="text" icon={<BellOutlined />} className="text-gray-500" />
                            </Badge>
                        </Tooltip>
                        <Dropdown menu={userMenu} placement="bottomRight" arrow>
                            <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1.5 rounded-lg transition-colors">
                                <Avatar
                                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=DrSmith"
                                    style={{ backgroundColor: '#52c41a' }}
                                    icon={<UserOutlined />}
                                />
                                <div className="hidden sm:block text-sm">
                                    <div className="font-medium text-gray-700">Dr. Smith</div>
                                    <div className="text-xs text-gray-400">心内科 · 主治医师</div>
                                </div>
                            </div>
                        </Dropdown>
                    </Space>
                </Header>

                <Content className="m-6 flex flex-col gap-4">
                    <Breadcrumb items={getBreadcrumbItems()} />

                    <div
                        style={{
                            padding: 24,
                            minHeight: 360,
                            background: colorBgContainer,
                            borderRadius: borderRadiusLG,
                            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.02)'
                        }}
                    >
                        <Outlet />
                    </div>
                </Content>

                <Footer style={{ textAlign: 'center', color: '#999', padding: '0 0 24px 0' }}>
                    MediAsk Doctor Station ©{new Date().getFullYear()}
                </Footer>
            </Layout>
        </Layout>
    );
};

export default DoctorLayout;
