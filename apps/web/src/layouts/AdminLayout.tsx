import React, { useState } from 'react';
import { Layout, Menu, Dropdown, Avatar, Space, theme, Breadcrumb, Button, Input, Badge, Tooltip } from 'antd';
import { Outlet, useNavigate, useLocation, Link } from 'react-router';
import {
    BankOutlined,
    UserOutlined,
    MedicineBoxOutlined,
    ReadOutlined,
    DashboardOutlined,
    LogoutOutlined,
    SettingOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    BellOutlined,
    SearchOutlined,
    QuestionCircleOutlined,
    GithubOutlined
} from '@ant-design/icons';

const { Header, Sider, Content, Footer } = Layout;

const AdminLayout: React.FC = () => {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const {
        token: { colorBgContainer, colorBgLayout, colorPrimary },
    } = theme.useToken();

    const menuItems = [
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
            key: '/admin/drugs',
            icon: <MedicineBoxOutlined />,
            label: '药品字典',
        },
        {
            key: '/admin/knowledge',
            icon: <ReadOutlined />,
            label: '知识库管理',
        },
    ];

    const getBreadcrumbItems = () => {
        const pathSnippets = location.pathname.split('/').filter((i) => i);
        const breadcrumbItems = [
            {
                title: <Link to="/admin/dashboard">首页</Link>,
            },
        ];

        let url = '/admin';
        // 简单的面包屑映射，实际项目可能需要更复杂的路由表匹配
        const breadcrumbNameMap: Record<string, string> = {
            dashboard: '工作台',
            hospitals: '医院科室管理',
            doctors: '医生管理',
            drugs: '药品字典',
            knowledge: '知识库管理',
            admin: '管理系统'
        };

        pathSnippets.forEach((snippet, index) => {
            if (snippet === 'admin') return;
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
                key: 'settings',
                icon: <SettingOutlined />,
                label: '个人设置',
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
                width={260}
                className="border-r border-gray-100 shadow-sm z-20"
                style={{
                    position: 'fixed',
                    height: '100vh',
                    left: 0,
                    top: 0,
                    bottom: 0,
                }}
            >
                <div className="flex items-center justify-center h-16 border-b border-dashed border-gray-200 m-2 mt-0">
                    <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
                        <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg"
                            style={{ background: `linear-gradient(135deg, ${colorPrimary}, #3b82f6)` }}
                        >
                            M
                        </div>
                        {!collapsed && (
                            <span className="font-bold text-xl text-slate-800 tracking-tight transition-all duration-300">
                                MediAsk <span className="text-gray-400 font-light text-sm">Admin</span>
                            </span>
                        )}
                    </div>
                </div>
                <Menu
                    theme="light"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    onClick={({ key }) => navigate(key)}
                    className="border-none px-2 py-2"
                    items={menuItems.map(item => ({
                        ...item,
                        className: 'my-1 rounded-lg'
                    }))}
                />
            </Sider>
            <Layout
                style={{
                    marginLeft: collapsed ? 80 : 260,
                    background: '#f4f7fa', // More modern light grey
                    transition: 'all 0.2s',
                    minHeight: '100vh'
                }}
            >
                <Header
                    style={{
                        background: 'rgba(255, 255, 255, 0.8)',
                        backdropFilter: 'blur(8px)',
                        padding: '0 24px',
                        position: 'sticky',
                        top: 0,
                        zIndex: 10,
                        borderBottom: '1px solid rgba(0,0,0,0.03)'
                    }}
                    className="flex justify-between items-center"
                >
                    <div className="flex items-center gap-4">
                        <Button
                            type="text"
                            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            onClick={() => setCollapsed(!collapsed)}
                            style={{
                                fontSize: '16px',
                                width: 32,
                                height: 32,
                            }}
                        />
                        <Breadcrumb items={getBreadcrumbItems()} className="hidden sm:flex" />
                    </div>

                    <div className="flex items-center gap-2 sm:gap-4">
                        <div className="hidden md:block">
                            <Input
                                placeholder="搜索..."
                                prefix={<SearchOutlined className="text-gray-400" />}
                                bordered={false}
                                className="bg-gray-100/80 hover:bg-gray-100 focus:bg-white transition-all w-48 focus:w-64 rounded-full px-4"
                            />
                        </div>

                        <Space size="middle">
                            <Tooltip title="通知">
                                <Badge count={3} size="small" offset={[-2, 2]} color={colorPrimary}>
                                    <Button type="text" shape="circle" icon={<BellOutlined />} />
                                </Badge>
                            </Tooltip>

                            <Dropdown menu={userMenu} placement="bottomRight" arrow={{ pointAtCenter: true }}>
                                <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-50/80 p-1 pr-2 rounded-full transition-colors border border-transparent hover:border-gray-200">
                                    <Avatar
                                        src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
                                        style={{ backgroundColor: colorPrimary }}
                                        size="default"
                                    />
                                    <span className="hidden sm:block text-sm font-medium text-gray-700">Administrator</span>
                                </div>
                            </Dropdown>
                        </Space>
                    </div>
                </Header>

                <Content style={{ margin: '24px 24px 0', overflow: 'initial' }}>
                    {/* Removed the fixed white background wrapper to allow pages to control their canvas */}
                    <div className="fade-in-up">
                        <Outlet />
                    </div>
                </Content>

                <Footer style={{ textAlign: 'center', color: '#9ca3af', background: 'transparent' }}>
                    MediAsk System ©{new Date().getFullYear()}
                </Footer>
            </Layout>
        </Layout>
    );
};

export default AdminLayout;
