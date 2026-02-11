import React, { useState } from 'react';
import {
    Card,
    Table,
    Tag,
    Space,
    Input,
    DatePicker,
    Button,
    Select,
    Typography,
    Tooltip
} from 'antd';
import {
    SearchOutlined,
    ReloadOutlined,
    ExportOutlined,
    EyeOutlined,
    UserOutlined,
    DesktopOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { Title } = Typography;

interface AuditLog {
    id: string;
    action: string;
    operator: string;
    target: string;
    ip: string;
    status: 'success' | 'failure';
    timestamp: string;
    details: string;
    module: string;
}

const MOCK_LOGS: AuditLog[] = Array.from({ length: 50 }).map((_, i) => ({
    id: `LOG${dayjs().valueOf() - i * 10000}`,
    action: ['用户登录', '创建订单', '修改病历', '删除排班', '导出报表'][i % 5],
    operator: ['admin', 'doctor_wang', 'nurse_li', 'admin_super'][i % 4],
    target: ['System', 'Order#1002', 'Patient#882', 'Schedule#20240201', 'Report_Daily'][i % 5],
    ip: `192.168.1.${100 + (i % 50)}`,
    status: i % 10 === 0 ? 'failure' : 'success',
    timestamp: dayjs().subtract(i * 30, 'minute').format('YYYY-MM-DD HH:mm:ss'),
    details: 'Operation completed successfully with resulting code 200',
    module: ['Auth', 'Business', 'EMR', 'Schedule', 'Report'][i % 5]
}));

const AuditPage: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [logs, setLogs] = useState<AuditLog[]>(MOCK_LOGS);
    const [searchText, setSearchText] = useState('');

    const handleSearch = () => {
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            const filtered = MOCK_LOGS.filter(log =>
                log.action.includes(searchText) ||
                log.operator.includes(searchText) ||
                log.module.includes(searchText)
            );
            setLogs(filtered);
            setLoading(false);
        }, 500);
    };

    const handleRefresh = () => {
        setLoading(true);
        setTimeout(() => {
            setLogs(MOCK_LOGS);
            setSearchText('');
            setLoading(false);
        }, 800);
    };

    const columns: ColumnsType<AuditLog> = [
        {
            title: '操作时间',
            dataIndex: 'timestamp',
            key: 'timestamp',
            width: 180,
            sorter: (a, b) => dayjs(a.timestamp).unix() - dayjs(b.timestamp).unix(),
        },
        {
            title: '模块',
            dataIndex: 'module',
            key: 'module',
            width: 120,
            render: (text) => <Tag color="geekblue">{text}</Tag>,
            filters: [
                { text: 'Auth', value: 'Auth' },
                { text: 'Business', value: 'Business' },
                { text: 'EMR', value: 'EMR' },
            ],
            onFilter: (value, record) => record.module === value,
        },
        {
            title: '操作人员',
            dataIndex: 'operator',
            key: 'operator',
            width: 150,
            render: (text) => (
                <Space>
                    <UserOutlined className="text-gray-400" />
                    <span>{text}</span>
                </Space>
            ),
        },
        {
            title: '操作内容',
            dataIndex: 'action',
            key: 'action',
            render: (text) => <span className="font-medium">{text}</span>,
        },
        {
            title: '操作对象',
            dataIndex: 'target',
            key: 'target',
            render: (text) => <Tag>{text}</Tag>,
        },
        {
            title: 'IP地址',
            dataIndex: 'ip',
            key: 'ip',
            width: 140,
            render: (text) => <span className="text-gray-500 text-sm"><DesktopOutlined /> {text}</span>
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            width: 100,
            render: (status) => (
                <Tag color={status === 'success' ? 'success' : 'error'}>
                    {status === 'success' ? '成功' : '失败'}
                </Tag>
            ),
        },
        {
            title: '操作',
            key: 'action',
            width: 80,
            render: (_, record) => (
                <Tooltip title="查看详情">
                    <Button type="text" icon={<EyeOutlined />} size="small" />
                </Tooltip>
            ),
        },
    ];

    return (
        <div className="space-y-4">
            <Card bordered={false} className="shadow-sm">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <Title level={4} style={{ margin: 0 }}>审计日志</Title>
                        <span className="text-gray-500 text-sm">记录系统内所有的敏感操作与安全事件</span>
                    </div>
                    <Space wrap>
                        <RangePicker />
                        <Input
                            placeholder="搜索操作/人员/模块"
                            prefix={<SearchOutlined className="text-gray-400" />}
                            style={{ width: 200 }}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            onPressEnter={handleSearch}
                        />
                        <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button>
                        <Button icon={<ReloadOutlined />} onClick={handleRefresh}>重置</Button>
                        <Button icon={<ExportOutlined />}>导出</Button>
                    </Space>
                </div>
            </Card>

            <Card bordered={false} className="shadow-sm" bodyStyle={{ padding: 0 }}>
                <Table
                    columns={columns}
                    dataSource={logs}
                    rowKey="id"
                    loading={loading}
                    pagination={{
                        defaultPageSize: 10,
                        showSizeChanger: true,
                        showTotal: (total) => `共 ${total} 条记录`
                    }}
                />
            </Card>
        </div>
    );
};

export default AuditPage;
