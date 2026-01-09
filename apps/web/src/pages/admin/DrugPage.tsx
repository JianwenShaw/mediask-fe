import React, { useState } from 'react';
import {
    Table, Button, Input, Space, Tag, Modal, Form,
    InputNumber, Select, Descriptions, Badge, Tooltip,
    Layout, Menu, Progress, Card, Row, Col, Statistic, Empty
} from 'antd';
import type { TableProps, MenuProps } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    SearchOutlined,
    MedicineBoxOutlined,
    WarningOutlined,
    AppstoreOutlined,
    BarcodeOutlined,
    ExperimentOutlined,
    FileExcelOutlined,
    CloudUploadOutlined,
    HeartOutlined,
    ScheduleOutlined,
    TagOutlined
} from '@ant-design/icons';

const { Sider } = Layout;

// --- Types ---
interface Drug {
    key: string;
    id: string;
    name: string;
    generalName: string;
    code: string;
    category: string;
    spec: string; // 规格
    price: number;
    stock: number;
    unit: string;
    status: 'in_stock' | 'low_stock' | 'out_of_stock';
    manufacturer: string;
    updatedAt: string;
}

// --- Mock Data ---
const initialDrugs: Drug[] = [
    {
        key: '1',
        id: 'DRUG0001',
        name: '阿莫西林胶囊',
        generalName: '阿莫西林',
        code: '86900000',
        category: 'antibiotics',
        spec: '0.25g*24粒',
        price: 15.50,
        stock: 1200,
        unit: '盒',
        status: 'in_stock',
        manufacturer: '白云山制药',
        updatedAt: '2023-10-25'
    },
    {
        key: '2',
        id: 'DRUG0002',
        name: '布洛芬缓释胶囊',
        generalName: '布洛芬',
        code: '86900001',
        category: 'cold_fever',
        spec: '0.3g*20粒',
        price: 28.00,
        stock: 45,
        unit: '盒',
        status: 'low_stock',
        manufacturer: '芬必得',
        updatedAt: '2023-10-28'
    },
    {
        key: '3',
        id: 'DRUG0003',
        name: '盐酸二甲双胍片',
        generalName: '二甲双胍',
        code: '86900002',
        category: 'chronic',
        spec: '0.5g*48片',
        price: 35.20,
        stock: 800,
        unit: '瓶',
        status: 'in_stock',
        manufacturer: '格华止',
        updatedAt: '2023-10-25'
    },
    {
        key: '4',
        id: 'DRUG0004',
        name: '连花清瘟胶囊',
        generalName: '连花清瘟',
        code: '86900003',
        category: 'cold_fever',
        spec: '0.35g*24粒',
        price: 14.80,
        stock: 0,
        unit: '盒',
        status: 'out_of_stock',
        manufacturer: '以岭药业',
        updatedAt: '2023-10-20'
    },
    {
        key: '5',
        id: 'DRUG0005',
        name: '阿司匹林肠溶片',
        generalName: '阿司匹林',
        code: '86900004',
        category: 'cardiovascular',
        spec: '100mg*30片',
        price: 12.00,
        stock: 350,
        unit: '盒',
        status: 'in_stock',
        manufacturer: '拜耳医药',
        updatedAt: '2023-10-25'
    }
];

// --- Category Menu Items ---
const categoryItems: MenuProps['items'] = [
    { key: 'all', label: '全部药品', icon: <AppstoreOutlined /> },
    { key: 'antibiotics', label: '抗生素类', icon: <ExperimentOutlined /> },
    { key: 'cold_fever', label: '感冒解热', icon: <MedicineBoxOutlined /> },
    { key: 'chronic', label: '慢性病药', icon: <ScheduleOutlined /> },
    { key: 'cardiovascular', label: '心脑血管', icon: <HeartOutlined /> },
    { key: 'otc', label: '非处方药(OTC)', icon: <TagOutlined /> },
];

const DrugPage: React.FC = () => {
    const [drugs, setDrugs] = useState<Drug[]>(initialDrugs);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [form] = Form.useForm();
    const [editingKey, setEditingKey] = useState<string | null>(null);
    const [viewRecord, setViewRecord] = useState<Drug | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    // --- Stats ---
    const totalDrugs = drugs.length;
    const lowStockCount = drugs.filter(d => d.stock < 50 && d.stock > 0).length;
    const outOfStockCount = drugs.filter(d => d.stock === 0).length;

    // --- Search & Filter ---
    const filteredDrugs = drugs.filter(item => {
        const matchesSearch = item.name.includes(searchText) || item.code.includes(searchText) || item.generalName.includes(searchText);
        const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const handleAdd = () => {
        setEditingKey(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (record: Drug) => {
        setEditingKey(record.key);
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    const handleOk = () => {
        form.validateFields().then(values => {
            const stock = values.stock;
            let status: Drug['status'] = 'in_stock';
            if (stock === 0) status = 'out_of_stock';
            else if (stock < 50) status = 'low_stock';

            if (editingKey) {
                setDrugs(prev => prev.map(item => item.key === editingKey ? { ...item, ...values, status, updatedAt: new Date().toISOString().split('T')[0] } : item));
            } else {
                const newDrug: Drug = {
                    ...values,
                    key: Date.now().toString(),
                    id: `DRUG${Math.floor(Math.random() * 10000)}`,
                    status,
                    updatedAt: new Date().toISOString().split('T')[0]
                };
                setDrugs([newDrug, ...drugs]);
            }
            setIsModalOpen(false);
        });
    };

    // --- Columns ---
    const columns: TableProps<Drug>['columns'] = [
        {
            title: '药品信息',
            key: 'info',
            width: 240,
            render: (_, record) => (
                <div className="flex flex-col">
                    <span className="font-medium text-gray-800">{record.name}</span>
                    <span className="text-xs text-gray-500">通用名: {record.generalName}</span>
                    <span className="text-xs text-gray-400">SKU: {record.code}</span>
                </div>
            )
        },
        {
            title: '分类',
            dataIndex: 'category',
            key: 'category',
            width: 100,
            render: (cat: string) => {
                const map: any = { antibiotics: '抗生素', cold_fever: '感冒解热', chronic: '慢性病', cardiovascular: '心脑血管' };
                return <Tag>{map[cat] || cat}</Tag>;
            }
        },
        {
            title: '规格/单位',
            key: 'spec',
            width: 140,
            render: (_, record) => <span>{record.spec} / {record.unit}</span>
        },
        {
            title: '单价',
            dataIndex: 'price',
            key: 'price',
            width: 100,
            render: (price) => <span className="font-semibold text-gray-700">¥ {price.toFixed(2)}</span>
        },
        {
            title: '库存状态',
            key: 'stock',
            width: 180,
            render: (_, record) => {
                let percent = Math.min((record.stock / 1000) * 100, 100);
                let color = '#52c41a';
                if (record.stock === 0) { percent = 0; color = '#ff4d4f'; }
                else if (record.stock < 50) { percent = Math.max(percent, 10); color = '#faad14'; } // Make it visible

                return (
                    <Tooltip title={`当前库存: ${record.stock}`}>
                        <div className="w-full">
                            <div className="flex justify-between text-xs mb-1">
                                <span className={`${record.status === 'out_of_stock' ? 'text-red-500 font-bold' : ''}`}>
                                    {record.stock}
                                </span>
                                <span className="text-gray-400">/ 1000</span>
                            </div>
                            <Progress percent={percent} showInfo={false} strokeColor={color} size="small" />
                        </div>
                    </Tooltip>
                );
            }
        },
        {
            title: '生产厂家',
            dataIndex: 'manufacturer',
            key: 'manufacturer',
            width: 120,
            ellipsis: true,
        },
        {
            title: '操作',
            key: 'action',
            width: 120,
            render: (_, record) => (
                <Space>
                    <Button type="text" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                    <Button type="text" size="small" icon={<SearchOutlined />} onClick={() => {
                        setViewRecord(record);
                        setIsDetailOpen(true);
                    }} />
                    <Button type="text" danger size="small" icon={<DeleteOutlined />} />
                </Space>
            ),
        }
    ];

    return (
        <div className="h-full flex flex-col gap-4">
            {/* 顶部统计区 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card bordered={false} className="shadow-sm">
                    <Statistic title="药品总数" value={totalDrugs} prefix={<MedicineBoxOutlined />} valueStyle={{ color: '#1677ff' }} />
                </Card>
                <Card bordered={false} className="shadow-sm">
                    <Statistic title="库存紧张 (<50)" value={lowStockCount} prefix={<WarningOutlined />} valueStyle={{ color: '#faad14' }} />
                </Card>
                <Card bordered={false} className="shadow-sm">
                    <Statistic title="缺货药品" value={outOfStockCount} prefix={<BarcodeOutlined />} valueStyle={{ color: '#ff4d4f' }} />
                </Card>
                <Card bordered={false} className="shadow-sm flex items-center justify-center">
                    <Button type="primary" size="large" icon={<PlusOutlined />} onClick={handleAdd} className="w-full h-full">
                        新增药品入库
                    </Button>
                </Card>
            </div>

            {/* 主内容区：侧边栏 + 表格 */}
            <div className="flex-1 bg-white rounded-lg shadow-sm overflow-hidden flex border border-gray-100 min-h-[500px]">
                <div className="w-56 border-r border-gray-100 bg-gray-50 flex flex-col">
                    <div className="p-4 font-bold text-gray-500 text-xs uppercase tracking-wider">药品分类目录</div>
                    <Menu
                        mode="inline"
                        selectedKeys={[selectedCategory]}
                        style={{ borderRight: 0, background: 'transparent' }}
                        items={categoryItems}
                        onSelect={({ key }) => setSelectedCategory(key)}
                        className="flex-1"
                    />
                </div>

                <div className="flex-1 flex flex-col">
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white">
                        <Space>
                            <Input
                                prefix={<SearchOutlined className="text-gray-400" />}
                                placeholder="搜索药品名称或SKU编码"
                                className="w-64"
                                value={searchText}
                                onChange={e => setSearchText(e.target.value)}
                                allowClear
                            />
                            <Button icon={<CloudUploadOutlined />}>批量导入</Button>
                            <Button icon={<FileExcelOutlined />}>导出清单</Button>
                        </Space>
                        <Space>
                            <span className="text-gray-400 text-sm">共找到 {filteredDrugs.length} 条记录</span>
                        </Space>
                    </div>

                    <div className="flex-1 overflow-auto p-4">
                        <Table
                            columns={columns}
                            dataSource={filteredDrugs}
                            rowKey="key"
                            pagination={{ pageSize: 8, showQuickJumper: true }}
                        />
                    </div>
                </div>
            </div>

            {/* 编辑/新增 模态框 */}
            <Modal
                title={editingKey ? "编辑药品信息" : "药品入库录入"}
                open={isModalOpen}
                onOk={handleOk}
                onCancel={() => setIsModalOpen(false)}
                width={700}
            >
                <Form form={form} layout="vertical">
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="name" label="药品通用名" rules={[{ required: true }]}>
                                <Input placeholder="如：阿莫西林胶囊" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="code" label="SKU/条形码" rules={[{ required: true }]}>
                                <Input placeholder="扫码或输入" suffix={<BarcodeOutlined />} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="category" label="分类" rules={[{ required: true }]}>
                                <Select options={[
                                    { value: 'antibiotics', label: '抗生素' },
                                    { value: 'cold_fever', label: '感冒解热' },
                                    { value: 'chronic', label: '慢性病' },
                                    { value: 'cardiovascular', label: '心脑血管' },
                                    { value: 'otc', label: 'OTC' }
                                ]} />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="price" label="零售价 (元)" rules={[{ required: true }]}>
                                <InputNumber style={{ width: '100%' }} prefix="¥" precision={2} />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="stock" label="库存数量" rules={[{ required: true }]}>
                                <InputNumber style={{ width: '100%' }} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="spec" label="规格" rules={[{ required: true }]}>
                                <Input placeholder="如：0.25g*24粒" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="unit" label="单位" rules={[{ required: true }]}>
                                <Select options={[
                                    { value: '盒', label: '盒' },
                                    { value: '瓶', label: '瓶' },
                                    { value: '支', label: '支' },
                                    { value: '板', label: '板' },
                                ]} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="manufacturer" label="生产厂家">
                        <Input placeholder="输入厂家全称" />
                    </Form.Item>
                </Form>
            </Modal>

            {/* 详情 模态框 */}
            <Modal title="药品档案详情" open={isDetailOpen} onCancel={() => setIsDetailOpen(false)} footer={null}>
                {viewRecord && (
                    <Descriptions bordered column={1} labelStyle={{ width: '120px' }}>
                        <Descriptions.Item label="药品名称">
                            <span className="font-bold text-lg">{viewRecord.name}</span>
                        </Descriptions.Item>
                        <Descriptions.Item label="通用名">{viewRecord.generalName}</Descriptions.Item>
                        <Descriptions.Item label="唯一编码">{viewRecord.id}</Descriptions.Item>
                        <Descriptions.Item label="SKU条码">{viewRecord.code}</Descriptions.Item>
                        <Descriptions.Item label="销售价格">¥{viewRecord.price.toFixed(2)}</Descriptions.Item>
                        <Descriptions.Item label="当前库存">
                            <Space>
                                {viewRecord.stock} {viewRecord.unit}
                                {viewRecord.stock < 50 && <Tag color="warning">库存紧张</Tag>}
                            </Space>
                        </Descriptions.Item>
                        <Descriptions.Item label="生产厂家">{viewRecord.manufacturer}</Descriptions.Item>
                        <Descriptions.Item label="更新时间">{viewRecord.updatedAt}</Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>
        </div>
    );
};

export default DrugPage;
