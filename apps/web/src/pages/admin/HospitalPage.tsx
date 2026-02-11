import React, { useState } from 'react';
import {
    Table, Button, Input, Space, Tag, Card, Tabs, Modal, Form,
    Descriptions, message, Popconfirm, Select, Switch, Row, Col,
    Calendar, Badge, Avatar, List, Tooltip, Divider, Statistic
} from 'antd';
import type { TableProps } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    SearchOutlined,
    HomeOutlined,
    UserOutlined,
    EnvironmentOutlined,
    BankOutlined,
    TeamOutlined,
    ScheduleOutlined,
    PhoneOutlined,
    GlobalOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

// --- Types ---
interface Department {
    key: string;
    id: string;
    name: string;
    code: string;
    manager: string;
    status: 'active' | 'inactive';
    description: string;
    location: string;
    staffCount: number;
}

// --- Mock Data ---
const hospitalInfo = {
    name: 'MediAsk 智慧医疗中心',
    level: '三级甲等',
    address: '北京市朝阳区朝阳北路101号',
    phone: '010-88888888',
    description: 'MediAsk 智慧医疗中心是一所集医疗、教学、科研、预防、康复为一体的大型综合性医院。拥有先进的医疗设备和优秀的医疗团队，致力于为患者提供高质量的医疗服务。',
    images: [
        'https://images.unsplash.com/photo-1587351021759-3e566b9af923?auto=format&fit=crop&q=80&w=300&h=200',
        'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=300&h=200'
    ]
};

const initialDepartments: Department[] = [
    {
        key: '1',
        id: 'DEPT001',
        name: '心血管内科',
        code: 'CV01',
        manager: '张主任',
        status: 'active',
        description: '主治各类心血管疾病，包括冠心病、高血压等。',
        location: '门诊楼 3F',
        staffCount: 24
    },
    {
        key: '2',
        id: 'DEPT002',
        name: '神经外科',
        code: 'NS01',
        manager: '李主任',
        status: 'active',
        description: '神经系统外科手术治疗。',
        location: '住院部 5F',
        staffCount: 18
    },
    {
        key: '3',
        id: 'DEPT003',
        name: '儿科',
        code: 'PED01',
        manager: '王主任',
        status: 'active',
        description: '儿童常见病诊治及预防保健。',
        location: '儿科楼 1F',
        staffCount: 32
    },
    {
        key: '4',
        id: 'DEPT004',
        name: '急诊科',
        code: 'EM01',
        manager: '赵主任',
        status: 'active',
        description: '24小时急救服务。',
        location: '急诊楼 1F',
        staffCount: 45
    }
];

const HospitalPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('1');
    const [departments, setDepartments] = useState<Department[]>(initialDepartments);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');
    const [editingKey, setEditingKey] = useState<string | null>(null);
    const [hospitalEditVisible, setHospitalEditVisible] = useState(false);
    const [hospitalForm] = Form.useForm();
    const [currentHospital, setCurrentHospital] = useState(hospitalInfo);

    // --- Handlers ---
    const handleAdd = () => {
        setEditingKey(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (record: Department) => {
        setEditingKey(record.key);
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    const handleDelete = (key: string) => {
        const newDepts = departments.filter(item => item.key !== key);
        setDepartments(newDepts);
        message.success('科室已删除');
    };

    const handleOk = () => {
        form.validateFields().then(values => {
            if (editingKey) {
                setDepartments(dept => dept.map(d => d.key === editingKey ? { ...d, ...values } : d));
                message.success('更新成功');
            } else {
                const newDept: Department = {
                    ...values,
                    key: Date.now().toString(),
                    id: `DEPT${Math.floor(Math.random() * 1000)}`,
                    status: 'active',
                    staffCount: 0
                };
                setDepartments([...departments, newDept]);
                message.success('创建成功');
            }
            setIsModalOpen(false);
        });
    };

    // --- Search Logic ---
    const filteredDepartments = departments.filter(d =>
        d.name.includes(searchText) || d.code.includes(searchText) || d.manager.includes(searchText)
    );

    // --- Columns ---
    const columns: TableProps<Department>['columns'] = [
        {
            title: '科室信息',
            key: 'info',
            width: 250,
            render: (_: any, record: Department) => (
                <div className="flex flex-col">
                    <span className="font-medium text-base text-gray-800">{record.name}</span>
                    <span className="text-xs text-gray-400">编码: {record.code}</span>
                </div>
            )
        },
        {
            title: '负责人',
            dataIndex: 'manager',
            key: 'manager',
            width: 150,
            render: (text: string) => (
                <Space>
                    <Avatar size="small" icon={<UserOutlined />} className="bg-blue-100 text-blue-600" />
                    <span>{text}</span>
                </Space>
            )
        },
        {
            title: '人员',
            dataIndex: 'staffCount',
            key: 'staffCount',
            width: 100,
            render: (count: number) => <Tag icon={<TeamOutlined />} color="blue">{count} 人</Tag>
        },
        {
            title: '位置',
            dataIndex: 'location',
            key: 'location',
            width: 150,
            render: (text: string) => <Tag icon={<EnvironmentOutlined />}>{text}</Tag>
        },
        {
            title: '状态',
            key: 'status',
            dataIndex: 'status',
            width: 100,
            render: (status: string) => (
                <Badge status={status === 'active' ? 'success' : 'default'} text={status === 'active' ? '启用' : '停用'} />
            ),
        },
        {
            title: '操作',
            key: 'action',
            width: 150,
            render: (_, record) => (
                <Space size="middle">
                    <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
                    <Popconfirm title="确认删除该科室？" onConfirm={() => handleDelete(record.key)}>
                        <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    // --- Render Hospital Info ---
    const HospitalInfo = () => (
        <div className="space-y-6 animate-fade-in">
            {/* 顶部 Banner 区 (模拟) */}
            <div className="relative h-48 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-md overflow-hidden flex items-center px-8 text-white">
                <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10">
                    <BankOutlined style={{ fontSize: 300 }} />
                </div>
                <div className="z-10 w-full pr-36">
                    <div className="text-3xl font-bold mb-2">MediAsk 智能互联网医院</div>
                    <div className="text-blue-100 flex items-center gap-4 text-sm bg-white/10 p-2 rounded-lg backdrop-blur-sm inline-flex flex-wrap">
                        <span><GlobalOutlined /> https://www.mediask-hospital.com</span>
                        <Divider type="vertical" className="bg-blue-300 hidden sm:block" />
                        <span><PhoneOutlined /> 010-88888888</span>
                        <Divider type="vertical" className="bg-blue-300 hidden sm:block" />
                        <span><EnvironmentOutlined /> 北京市朝阳区科技园区智慧路88号</span>
                    </div>
                </div>
                <div className="absolute right-8 top-1/2 -translate-y-1/2 z-20">
                    <Button className="bg-white/20 border-none text-white hover:bg-white/30" icon={<EditOutlined />}>编辑资料</Button>
                </div>
            </div>

            <Row gutter={24}>
                <Col span={16}>
                    <Card title="医院简介" bordered={false} className="shadow-sm h-full">
                        <p className="leading-7 text-gray-600">
                            MediAsk 智能互联网医院是依托前沿人工智能技术建立的现代化医疗机构。
                            我们致力于通过 AI 辅助诊断、全流程数字化服务，为患者提供高效、精准、温馨的医疗体验。
                            医院拥有先进的医疗设备和专家团队，重点建设了心血管、神经外科等国家级重点专科。
                            未来三年，我们将致力于打造全流程无纸化、智能化的就医环境，实现 "信息多跑路，患者少跑腿" 的服务宗旨。
                        </p>
                        <Divider />
                        <Descriptions column={2}>
                            <Descriptions.Item label="医院等级"><Tag color="purple">三级甲等</Tag></Descriptions.Item>
                            <Descriptions.Item label="成立时间">1998-05-12</Descriptions.Item>
                            <Descriptions.Item label="法人代表">李院长</Descriptions.Item>
                            <Descriptions.Item label="经营性质">非营利性医疗机构</Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>
                <Col span={8}>
                    <div className="flex flex-col gap-4">
                        <Card bordered={false} className="shadow-sm bg-blue-50/50">
                            <Statistic title="全院职工总数" value={1240} suffix="人" valueStyle={{ color: '#1677ff' }} />
                        </Card>
                        <Card bordered={false} className="shadow-sm bg-green-50/50">
                            <Statistic title="开放床位" value={800} suffix="张" valueStyle={{ color: '#3f8600' }} />
                        </Card>
                        <Card bordered={false} className="shadow-sm bg-orange-50/50">
                            <Statistic title="年门诊量" value={120} suffix="万次" valueStyle={{ color: '#fa8c16' }} />
                        </Card>
                    </div>
                </Col>
            </Row>

            <Card title="全院值班概览 (本周)" bordered={false} className="shadow-sm">
                <Calendar fullscreen={false} onPanelChange={() => { }} />
            </Card>
        </div>
    );

    return (
        <div className="space-y-4">
            <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                type="card"
                className="bg-white p-4 rounded-lg shadow-sm"
                items={[
                    {
                        key: '1',
                        label: <span><BankOutlined /> 科室管理</span>,
                        children: (
                            <div className="pt-2">
                                <div className="flex justify-between items-center mb-6 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                    <Space size="middle">
                                        <span className="font-semibold text-gray-700">筛选：</span>
                                        <Input
                                            prefix={<SearchOutlined className="text-gray-400" />}
                                            placeholder="搜索科室/编码/负责人"
                                            className="w-64"
                                            value={searchText}
                                            onChange={e => setSearchText(e.target.value)}
                                            allowClear
                                        />
                                        <Select defaultValue="all" className="w-32" options={[
                                            { value: 'all', label: '全部状态' },
                                            { value: 'active', label: '启用中' },
                                            { value: 'inactive', label: '已停用' }
                                        ]} />
                                    </Space>
                                    <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增科室</Button>
                                </div>
                                <Table
                                    columns={columns}
                                    dataSource={filteredDepartments}
                                    pagination={{ pageSize: 6 }}
                                    rowKey="key"
                                />
                            </div>
                        ),
                    },
                    {
                        key: '2',
                        label: <span><HomeOutlined /> 医院基础信息</span>,
                        children: <HospitalInfo />,
                    },
                ]}
            />

            {/* 新增/编辑模态框 */}
            <Modal
                title={editingKey ? "编辑科室" : "新增科室"}
                open={isModalOpen}
                onOk={handleOk}
                onCancel={() => setIsModalOpen(false)}
                width={600}
            >
                <Form form={form} layout="vertical" name="deptForm" initialValues={{ status: 'active' }}>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="name" label="科室名称" rules={[{ required: true }]}>
                                <Input placeholder="例如：心血管内科" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="code" label="科室编码" rules={[{ required: true }]}>
                                <Input placeholder="例如：CV01" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="manager" label="负责人" rules={[{ required: true }]}>
                                <Input prefix={<UserOutlined />} placeholder="科主任姓名" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="location" label="地理位置" rules={[{ required: true }]}>
                                <Input prefix={<EnvironmentOutlined />} placeholder="楼层位置" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="description" label="科室描述">
                        <Input.TextArea rows={3} placeholder="简要描述科室职能和特色" />
                    </Form.Item>
                    <Form.Item name="status" label="状态" valuePropName="checked">
                        <Switch checkedChildren="启用" unCheckedChildren="停用" defaultChecked />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default HospitalPage;
