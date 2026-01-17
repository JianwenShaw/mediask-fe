// apps/web/src/layouts/AdminLayout.tsx
import React from 'react';
import BaseDashboardLayout from './BaseDashboardLayout';
import { ADMIN_MENU_ITEMS, ADMIN_BREADCRUMB_MAP } from '../config/menus';
import { Space, Input, Button } from 'antd';
import { SearchOutlined, GithubOutlined } from '@ant-design/icons';

const AdminLayout: React.FC = () => {
    return (
        <BaseDashboardLayout
            menuItems={ADMIN_MENU_ITEMS}
            breadcrumbMap={ADMIN_BREADCRUMB_MAP}
            rootPath="admin"
            title="MediAsk Admin"
            extraHeaderContent={
                <Space>
                    <Input
                        prefix={<SearchOutlined className="text-gray-400" />}
                        placeholder="全局搜索..."
                        bordered={false}
                        className="bg-gray-100 rounded-full hover:bg-gray-200 focus:bg-white focus:shadow duration-300 w-64"
                    />
                    <Button icon={<GithubOutlined />} type="text" href="https://github.com/mediask" target="_blank" />
                </Space>
            }
        />
    );
};

export default AdminLayout;
