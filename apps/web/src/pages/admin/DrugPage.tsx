import React, { useState } from 'react';
import {
    Table, Button, Input, Space, Tag, Badge, Tooltip, Card, Statistic,
    Row, Col, Modal, Form, InputNumber, Select, message, Descriptions
} from 'antd';
import type { TableProps } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    InfoCircleOutlined,
    AlertOutlined,
    MedicineBoxOutlined,
    BarcodeOutlined
} from '@ant-design/icons';

interface Drug {
    key: string;
    id: string;
    name: string;
    generalName: string;
    category: string;
    spec: string;
    price: number;
    stock: number;
    manufacturer: string;
    status: 'active' | 'out_of_stock' | 'discontinued';
    updatedAt: string;
}

const initialDrugs: Drug[] = [
    {
        key: '1',
        id: 'DRUG0001',
        name: '阿司匹林肠溶片',
        generalName: '阿司匹林',
        category: '心血管系统',
        spec: '100mg*30片',
        price: 15.50,
        stock: 2000,
        manufacturer: '拜耳医药',
        status: 'active',
        updatedAt: '2023-10-25'
    },
    {
        key: '2',
        id: 'DRUG0002',
        name: '头孢拉定胶囊',
        generalName: '头孢拉定',
        category: '抗生素',
        spec: '0.25g*24粒',
        price: 22.00,
        stock: 50,
        manufacturer: '中美史克',
        status: 'out_of_stock',
        updatedAt: '2023-10-20'
    },
    {
        key: '3',
        id: 'DRUG0003',
        name: '布洛芬缓释胶囊',
        generalName: '布洛芬',
        category: '解热镇痛',
        spec: '0.3g*20粒',
        price: 35.80,
        stock: 500,
        manufacturer: '芬必得',
        status: 'active',
        updatedAt: '2023-10-28'
    },
];

const DrugPage: React.FC = () => {
    const [drugs, setDrugs] = useState<Drug[]>(initialDrugs);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [viewRecord, setViewRecord] = useState<Drug | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [form] = Form.useForm();

    const handleAdd = () => {
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleSave = () => {
        form.validateFields().then(values => {
            const newDrug = {
                ...values,
                key: Date.now().toString(),
                id: `DRUG${Math.floor(Math.random() * 10000)}`,
                stock: values.stock || 0,
                status: values.stock === 0 ? 'out_of_stock' : 'active',
                updatedAt: new Date().toISOString().split('T')[0]
            };
            setDrugs([newDrug, ...drugs]);
            message.success('药品录入成功');
            setIsModalOpen(false);
        });
    };

    const columns: TableProps<Drug>['columns'] = [
        {
            title: '药品编码',
            dataIndex: 'id',
            key: 'id',
            width: 120,
            render: (text) => <span className="font-mono text-gray-500">{text}</span>
        },
        {
            title: '药品名称',
            dataIndex: 'name',
            key: 'name',
            width: 200,
            render: (text, record) => (
                <div>
                    <div className="font-medium text-blue-600">{text}</div>
                    <div className="text-xs text-gray-400">通用名：{record.generalName}</div>
                </div>
            ),
        },
        {
            title: '分类',
            dataIndex: 'category',
            key: 'category',
            width: 120,
            render: (text) => <Tag>{text}</Tag>
        },
        {
            title: '规格',
            dataIndex: 'spec',
            key: 'spec',
            width: 120,
        },
        {
            title: '生产厂家',
            dataIndex: 'manufacturer',
            key: 'manufacturer',
            width: 150,
            ellipsis: true,
        },
        {
            title: '单价',
            dataIndex: 'price',
            key: 'price',
            width: 100,
            align: 'right',
            render: (price) => <span className="font-semibold">¥{price.toFixed(2)}</span>,
        },
        {
            title: '当前库存',
            dataIndex: 'stock',
            key: 'stock',
            width: 120,
            align: 'center',
            render: (stock) => {
                if (stock <= 50) return <Badge count={stock} color="#ff4d4f" showZero />;
                if (stock < 200) return <span className="text-yellow-600 font-medium">{stock}</span>;
                return <span className="text-green-600">{stock}</span>;
            }
        },
        {
            title: '状态',
            key: 'status',
            dataIndex: 'status',
            width: 100,
            render: (status) => {
                if (status === 'active') return <Tag color="success">正常</Tag>;
                if (status === 'out_of_stock') return <Tag icon={<AlertOutlined />} color="warning">缺货</Tag>;
                return <Tag color="error">停用</Tag>;
            },
        },
        {
            title: '操作',
            key: 'action',
            fixed: 'right',
            width: 120,
            render: (_, record) => (
                <Space size="small">
                    <Tooltip title="编辑">
                        <Button type="text" size="small" icon={<EditOutlined />} className="text-blue-600" />
                    </Tooltip>
                    <Tooltip title="详情">
                        <Button type="text" size="small" icon={<InfoCircleOutlined />} onClick={() => {
                            setViewRecord(record);
                            setIsDetailOpen(true);
                        }} />
                    </Tooltip>
                </Space>
            ),
        },
    ];

    return (
        <div className="space-y-4">
            {/* 统计概览 */}
            <Row gutter={16}>
                <Col span={6}>
                    <Card bordered={false} size="small">
                        <Statistic title="药品总数 (SKU)" value={1203} prefix={<MedicineBoxOutlined />} />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card bordered={false} size="small">
                        <Statistic
                            title="库存预警商品"
                            value={12}
                            valueStyle={{ color: '#cf1322' }}
                            prefix={<AlertOutlined />}
                        />
                    </Card>
                </Col>
                <Col span={12}>
                    <Card bordered={false} size="small" className="flex items-center justify-between">
                        <div className="flex gap-4 w-full">
                            <Input.Search placeholder="搜索药品名称/编码/厂家" enterButton="搜索" size="large" />
                            <Button type="primary" size="large" icon={<PlusOutlined />} onClick={handleAdd}>其他入库</Button>
                        </div>
                    </Card>
                </Col>
            </Row>

            <Table columns={columns} dataSource={drugs} scroll={{ x: 1000 }} />

            {/* 新增/编辑 Modal */}
            <Modal title="录入药品" open={isModalOpen} onOk={handleSave} onCancel={() => setIsModalOpen(false)} width={700}>
                <Form form={form} layout="vertical">
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="name" label="药品名称" rules={[{ required: true }]}>
                                <Input placeholder="商品名，如：阿司匹林肠溶片" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="generalName" label="通用名" rules={[{ required: true }]}>
                                <Input placeholder="化学名，如：阿司匹林" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="category" label="分类" rules={[{ required: true }]}>
                                <Select placeholder="选择分类">
                                    <Select.Option value="抗生素">抗生素</Select.Option>
                                    <Select.Option value="心血管">心血管</Select.Option>
                                    <Select.Option value="维生素">维生素</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="spec" label="规格" rules={[{ required: true }]}>
                                <Input placeholder="如：0.25g*12片" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="price" label="零售价" rules={[{ required: true }]}>
                                <InputNumber prefix="¥" className="w-full" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="manufacturer" label="生产厂家" rules={[{ required: true }]}>
                        <Input prefix={<BarcodeOutlined />} />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="stock" label="初始库存">
                                <InputNumber className="w-full" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="minStock" label="预警阈值">
                                <InputNumber className="w-full" defaultValue={50} />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>

            {/* 详情 Modal */}
            <Modal title="药品详情" open={isDetailOpen} onCancel={() => setIsDetailOpen(false)} footer={null}>
                {viewRecord && (
                    <Descriptions bordered column={1}>
                        <Descriptions.Item label="药品名称">{viewRecord.name}</Descriptions.Item>
                        <Descriptions.Item label="通用名">{viewRecord.generalName}</Descriptions.Item>
                        <Descriptions.Item label="价格">¥{viewRecord.price}</Descriptions.Item>
                        <Descriptions.Item label="库存">{viewRecord.stock}</Descriptions.Item>
                        <Descriptions.Item label="厂家">{viewRecord.manufacturer}</Descriptions.Item>
                        <Descriptions.Item label="更新时间">{viewRecord.updatedAt}</Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>
        </div>
    );
};

export default DrugPage;
