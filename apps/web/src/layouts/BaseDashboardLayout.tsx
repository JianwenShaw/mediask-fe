// apps/web/src/layouts/BaseDashboardLayout.tsx
import React, { useState } from 'react';
import { Layout, Menu, Dropdown, Avatar, Space, theme, Button, Badge, Tooltip, Breadcrumb } from 'antd';
import {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    BellOutlined,
    QuestionCircleOutlined,
    UserOutlined,
    SettingOutlined,
    LogoutOutlined
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation, Link } from 'react-router';
import type { MenuProps } from 'antd';
import { useAuthStore } from '../store/useAuthStore';
import { useLogout } from '../hooks/useAuth';

const { Header, Sider, Content, Footer } = Layout;

interface BaseDashboardLayoutProps {
    menuItems: MenuProps['items'];
    breadcrumbMap: Record<string, string>;
    rootPath: string; // e.g., 'admin' or 'doctor'
    title?: string;
    extraHeaderContent?: React.ReactNode;
}

const BaseDashboardLayout: React.FC<BaseDashboardLayoutProps> = ({
    menuItems,
    breadcrumbMap,
    rootPath,
    title = 'MediAsk',
    extraHeaderContent
}) => {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuthStore();
    const logoutMutation = useLogout();
    const {
        token: { colorBgContainer, colorBgLayout },
    } = theme.useToken();

    const handleLogout = async () => {
        // 获取 refreshTokenId
        const refreshTokenId = window.localStorage.getItem('refreshTokenId');

        // 调用后端登出接口（可选：传入 refreshTokenId 仅登出当前设备）
        try {
            await logoutMutation.mutateAsync({ refreshTokenId: refreshTokenId || undefined });
        } catch {
            // 即使接口失败也清除本地状态
        }

        // 清除 localStorage 中的所有 token
        window.localStorage.removeItem('token');
        window.localStorage.removeItem('refreshToken');
        window.localStorage.removeItem('refreshTokenId');
        window.localStorage.removeItem('tokenType');
        window.localStorage.removeItem('accessTokenExpiresAt');

        logout();
        navigate('/login');
    };

    const getBreadcrumbItems = () => {
        const pathSnippets = location.pathname.split('/').filter((i) => i);
        const breadcrumbItems = [
            {
                title: <Link to={`/${rootPath}/dashboard`}>首页</Link>,
            },
        ];

        pathSnippets.map((snippet, index) => {
            if (snippet === rootPath) return null;

            const url = `/${pathSnippets.slice(0, index + 1).join('/')}`;
            const isLast = index === pathSnippets.length - 1;

            return {
                title: isLast ? (
                    <span>{breadcrumbMap[snippet] || snippet}</span>
                ) : (
                    <Link to={url}>{breadcrumbMap[snippet] || snippet}</Link>
                ),
            };
        }).filter(Boolean).forEach(item => {
            if (item) breadcrumbItems.push(item);
        });

        return breadcrumbItems;
    };

    const userMenu: MenuProps = {
        items: [
            {
                key: 'profile',
                icon: <UserOutlined />,
                label: '个人资料',
            },
            {
                key: 'settings',
                icon: <SettingOutlined />,
                label: '系统设置',
            },
            {
                type: 'divider',
            },
            {
                key: 'logout',
                icon: <LogoutOutlined />,
                label: '退出登录',
                danger: true,
                onClick: handleLogout,
            },
        ],
    };

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider trigger={null} collapsible collapsed={collapsed} theme="light" width={220} style={{
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                zIndex: 10
            }}>
                <div style={{
                    height: 64,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderBottom: '1px solid #f0f0f0'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        overflow: 'hidden',
                        padding: '0 16px',
                        transition: 'all 0.3s'
                    }}>
                        <div style={{
                            width: 32,
                            height: 32,
                            background: '#1890ff',
                            borderRadius: 6,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#fff',
                            fontWeight: 'bold',
                            fontSize: 18,
                            flexShrink: 0
                        }}>M</div>
                        {!collapsed && (
                            <span style={{
                                fontSize: 18,
                                fontWeight: 600,
                                color: '#1f1f1f',
                                whiteSpace: 'nowrap'
                            }}>{title}</span>
                        )}
                    </div>
                </div>
                <Menu
                    theme="light"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onClick={({ key }) => navigate(key)}
                    style={{ borderRight: 0, padding: '8px 0' }}
                />
            </Sider>
            <Layout style={{ background: colorBgLayout }}>
                <Header style={{
                    padding: '0 24px',
                    background: colorBgContainer,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: '0 1px 4px rgba(0,21,41,0.02)',
                    zIndex: 9
                }}>
                    <Space size={20}>
                        <Button
                            type="text"
                            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            onClick={() => setCollapsed(!collapsed)}
                            style={{ fontSize: '16px', width: 46, height: 46 }}
                        />
                        <Breadcrumb items={getBreadcrumbItems()} />
                    </Space>

                    <Space size={20}>
                        {extraHeaderContent}

                        <Tooltip title="使用帮助">
                            <Button type="text" shape="circle" icon={<QuestionCircleOutlined />} />
                        </Tooltip>

                        <Tooltip title="消息通知">
                            <Badge count={5} size="small" offset={[-5, 5]}>
                                <Button type="text" shape="circle" icon={<BellOutlined />} />
                            </Badge>
                        </Tooltip>

                        <Dropdown menu={userMenu} placement="bottomRight" arrow>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                padding: '4px 8px',
                                borderRadius: 6,
                                transition: 'background 0.3s'
                            }} className="hover:bg-gray-50">
                                <Avatar
                                    style={{ backgroundColor: '#1890ff', verticalAlign: 'middle' }}
                                    icon={<UserOutlined />}
                                    src={user?.avatar}
                                />
                                <div style={{ marginLeft: 8, display: 'flex', flexDirection: 'column', lineHeight: '1.2' }} className="hidden sm:flex">
                                    <span style={{ fontWeight: 500, color: '#333' }}>
                                        {user?.name || 'User'}
                                    </span>
                                    <span style={{ fontSize: 12, color: '#999', textTransform: 'capitalize' }}>
                                        {user?.role}
                                    </span>
                                </div>
                            </div>
                        </Dropdown>
                    </Space>
                </Header>

                <Content style={{
                    margin: '24px 24px 0',
                    overflow: 'initial',
                    minHeight: 280,
                }}>
                    <div style={{
                        animation: 'fadeIn 0.3s ease-in-out',
                    }}>
                        <Outlet />
                    </div>
                </Content>

                <Footer style={{ textAlign: 'center', color: '#888' }}>
                    MediAsk Medical System ©{new Date().getFullYear()} Created by MediAsk Team
                </Footer>
            </Layout>
        </Layout>
    );
};

export default BaseDashboardLayout;
