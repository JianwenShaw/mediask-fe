import React, { useState } from 'react';
import {
    Table, Button, Input, Space, Tag, Card, Tabs, Modal, Form,
    Descriptions, message, Popconfirm, Select, Switch, Row, Col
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
    BankOutlined
} from '@ant-design/icons';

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
}

// --- Mock Data ---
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
    }
];

const HospitalPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('1');
    const [departments, setDepartments] = useState<Department[]>(initialDepartments);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');
    const [editingKey, setEditingKey] = useState<string | null>(null);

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
                    id: `DEPT${Math.floor(Math.random() * 1000)}`, // Mock ID
                    status: 'active'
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
            title: '科室编码',
            dataIndex: 'code',
            key: 'code',
            width: 100,
        },
        {
            title: '科室名称',
            dataIndex: 'name',
            key: 'name',
            render: (text) => <span className="text-blue-600 font-medium cursor-pointer">{text}</span>,
        },
        {
            title: '负责人',
            dataIndex: 'manager',
            key: 'manager',
            width: 100,
        },
        {
            title: '位置',
            dataIndex: 'location',
            key: 'location',
            width: 120,
        },
        {
            title: '描述',
            dataIndex: 'description',
            key: 'description',
            ellipsis: true,
        },
        {
            title: '状态',
            key: 'status',
            dataIndex: 'status',
            width: 100,
            render: (status) => (
                <Tag color={status === 'active' ? 'success' : 'default'}>
                    {status === 'active' ? '启用中' : '已停用'}
                </Tag>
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
        <Card bordered={false} className="shadow-sm">
            <div className="relative">
                <Button type="primary" icon={<EditOutlined />} className="absolute right-0 top-0">编辑信息</Button>
                <Descriptions title="MediAsk 智能互联网医院" bordered column={{ xxl: 2, xl: 2, lg: 2, md: 1, sm: 1, xs: 1 }} labelStyle={{ width: '120px' }}>
                    <Descriptions.Item label="医院等级"><Tag color="blue">三级甲等</Tag></Descriptions.Item>
                    <Descriptions.Item label="成立时间">1998-05-12</Descriptions.Item>
                    <Descriptions.Item label="法人代表">李院长</Descriptions.Item>
                    <Descriptions.Item label="联系电话">010-88888888</Descriptions.Item>
                    <Descriptions.Item label="医院地址">北京市朝阳区科技园区智慧路88号</Descriptions.Item>
                    <Descriptions.Item label="官方网站"><a>https://www.mediask-hospital.com</a></Descriptions.Item>
                    <Descriptions.Item label="医院简介" span={2}>
                        MediAsk 智能互联网医院是依托前沿人工智能技术建立的现代化医疗机构。
                        我们致力于通过 AI 辅助诊断、全流程数字化服务，为患者提供高效、精准、温馨的医疗体验。
                        医院拥有先进的医疗设备和专家团队，重点建设了心血管、神经外科等国家级重点专科。
                    </Descriptions.Item>
                </Descriptions>
            </div>
            <div className="mt-6 flex gap-4">
                <Card size="small" title="职工统计" className="w-1/3 bg-gray-50">
                    <div className="text-2xl font-bold">1,240 <span className="text-sm font-normal text-gray-500">人</span></div>
                </Card>
                <Card size="small" title="床位总数" className="w-1/3 bg-gray-50">
                    <div className="text-2xl font-bold">800 <span className="text-sm font-normal text-gray-500">张</span></div>
                </Card>
                <Card size="small" title="年门诊量" className="w-1/3 bg-gray-50">
                    <div className="text-2xl font-bold">120 <span className="text-sm font-normal text-gray-500">万次</span></div>
                </Card>
            </div>
        </Card>
    );

    return (
        <div className="space-y-4">
            <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                type="card"
                items={[
                    {
                        key: '1',
                        label: <span><BankOutlined /> 科室管理</span>,
                        children: (
                            <div className="bg-white p-4 rounded-b-lg shadow-sm border-t-0">
                                <div className="flex justify-between items-center mb-4">
                                    <Space>
                                        <Input
                                            prefix={<SearchOutlined className="text-gray-400" />}
                                            placeholder="搜索科室/编码/负责人"
                                            style={{ width: 300 }}
                                            value={searchText}
                                            onChange={e => setSearchText(e.target.value)}
                                            allowClear
                                        />
                                        <Select defaultValue="all" style={{ width: 120 }} options={[
                                            { value: 'all', label: '全部状态' },
                                            { value: 'active', label: '启用中' },
                                            { value: 'inactive', label: '已停用' }
                                        ]} />
                                    </Space>
                                    <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增科室</Button>
                                </div>
                                <Table columns={columns} dataSource={filteredDepartments} pagination={{ pageSize: 8 }} />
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
