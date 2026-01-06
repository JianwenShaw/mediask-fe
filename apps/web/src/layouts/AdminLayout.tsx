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
        token: { colorBgContainer, borderRadiusLG, colorBgLayout },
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
                className="border-r border-gray-200 shadow-sm z-10"
                width={240}
            >
                <div className="flex items-center justify-center h-16 border-b border-gray-100 transition-all duration-200 overflow-hidden">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-md">
                            M
                        </div>
                        {!collapsed && (
                            <span className="font-bold text-lg text-slate-800 tracking-tight whitespace-nowrap">
                                MediAsk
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
                        {/* 顶部搜索框 (占位) */}
                        <Input
                            placeholder="搜索功能或页面..."
                            prefix={<SearchOutlined className="text-gray-400" />}
                            bordered={false}
                            className="bg-gray-100/50 hover:bg-gray-100 focus:bg-white transition-colors w-64 rounded-full px-4 hidden md:flex"
                        />
                    </div>

                    <Space size="large">
                        <Tooltip title="文档中心">
                            <Button type="text" icon={<QuestionCircleOutlined />} className="text-gray-500" />
                        </Tooltip>
                        <Tooltip title="通知">
                            <Badge count={5} size="small" offset={[-5, 5]}>
                                <Button type="text" icon={<BellOutlined />} className="text-gray-500" />
                            </Badge>
                        </Tooltip>
                        <Tooltip title="GitHub">
                            <Button type="text" icon={<GithubOutlined />} className="text-gray-500" />
                        </Tooltip>
                        <Dropdown menu={userMenu} placement="bottomRight" arrow>
                            <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1.5 rounded-lg transition-colors">
                                <Avatar
                                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
                                    style={{ backgroundColor: '#1677ff' }}
                                    icon={<UserOutlined />}
                                />
                                <div className="hidden sm:block text-sm">
                                    <div className="font-medium text-gray-700">Admin User</div>
                                    <div className="text-xs text-gray-400">System Administrator</div>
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
                    MediAsk Intelligent Medical System ©{new Date().getFullYear()} Created by MediAsk Team
                </Footer>
            </Layout>
        </Layout>
    );
};

export default AdminLayout;
