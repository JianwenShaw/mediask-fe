import React, { useState } from 'react';
import {
    Card,
    Table,
    Button,
    Input,
    Select,
    InputNumber,
    Space,
    Tag,
    Typography,
    Divider,
    message,
    Modal,
    Tooltip,
    Alert
} from 'antd';
import {
    PlusOutlined,
    DeleteOutlined,
    MedicineBoxOutlined,
    SearchOutlined,
    WarningOutlined,
    CheckCircleOutlined,
    PrinterOutlined,
    SendOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;
const { Search } = Input;

interface DrugItem {
    id: string;
    key: string;
    name: string;
    spec: string; // 规格
    dosage: string; // 用量
    frequency: string; // 频次
    route: string; // 用法
    quantity: number;
    unit: string;
    price: number;
    stock: number;
    warnings?: string[];
}

const MOCK_DRUG_DB = [
    { id: 'D001', name: '阿莫西林胶囊', spec: '0.25g*24粒', unit: '盒', price: 15.5, stock: 120, warnings: ['青霉素过敏者禁用'] },
    { id: 'D002', name: '布洛芬缓释胶囊', spec: '0.3g*20粒', unit: '盒', price: 22.0, stock: 85 },
    { id: 'D003', name: '头孢拉定胶囊', spec: '0.25g*24粒', unit: '盒', price: 18.0, stock: 200, warnings: ['饮酒前后禁用'] },
    { id: 'D004', name: '连花清瘟胶囊', spec: '0.35g*24粒', unit: '盒', price: 14.8, stock: 500 },
    { id: 'D005', name: '阿司匹林肠溶片', spec: '100mg*30片', unit: '盒', price: 12.5, stock: 320, warnings: ['胃溃疡患者慎用', '有出血倾向者慎用'] },
];

const PrescriptionPage: React.FC = () => {
    const [selectedDrugs, setSelectedDrugs] = useState<DrugItem[]>([]);
    const [drugModalVisible, setDrugModalVisible] = useState(false);
    const [searchText, setSearchText] = useState('');

    const handleAddDrug = (drug: any) => {
        if (selectedDrugs.find(d => d.id === drug.id)) {
            message.warning('该药品已在处方中');
            return;
        }

        // Interaction Check Mock
        if (drug.name.includes('阿司匹林') && selectedDrugs.some(d => d.name.includes('布洛芬'))) {
            message.error('配伍禁忌警告：阿司匹林与布洛芬联用可能增加出血风险！');
            // In a real app, might block or ask for confirmation
        }

        const newItem: DrugItem = {
            ...drug,
            key: drug.id,
            dosage: '1',
            frequency: 'qd', // 1/day
            route: 'po', // oral
            quantity: 1,
        };
        setSelectedDrugs([...selectedDrugs, newItem]);
        message.success(`已添加 ${drug.name}`);
    };

    const handleRemoveDrug = (key: string) => {
        setSelectedDrugs(selectedDrugs.filter(item => item.key !== key));
    };

    const updateDrugItem = (key: string, field: keyof DrugItem, value: any) => {
        setSelectedDrugs(prev => prev.map(item => item.key === key ? { ...item, [field]: value } : item));
    };

    const calculateTotal = () => {
        return selectedDrugs.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0).toFixed(2);
    };

    const columns: ColumnsType<DrugItem> = [
        {
            title: '药品名称',
            dataIndex: 'name',
            key: 'name',
            render: (text, record) => (
                <div>
                    <div className="font-bold">{text}</div>
                    <div className="text-xs text-gray-400">{record.spec}</div>
                    {record.warnings && record.warnings.length > 0 && (
                        <div className="text-xs text-red-500 mt-1">
                            <WarningOutlined /> {record.warnings.join('; ')}
                        </div>
                    )}
                </div>
            )
        },
        {
            title: '单次剂量',
            key: 'dosage',
            render: (_, record) => (
                <Space>
                    <InputNumber
                        size="small"
                        min={0.1}
                        value={Number(record.dosage)}
                        onChange={v => updateDrugItem(record.key, 'dosage', v)}
                        style={{ width: 60 }}
                    />
                    <span className="text-xs text-gray-500">片/粒</span>
                </Space>
            )
        },
        {
            title: '频次',
            key: 'frequency',
            render: (_, record) => (
                <Select
                    size="small"
                    value={record.frequency}
                    onChange={v => updateDrugItem(record.key, 'frequency', v)}
                    style={{ width: 100 }}
                    options={[
                        { label: 'qd (1/日)', value: 'qd' },
                        { label: 'bid (2/日)', value: 'bid' },
                        { label: 'tid (3/日)', value: 'tid' },
                        { label: 'qid (4/日)', value: 'qid' },
                    ]}
                />
            )
        },
        {
            title: '用法',
            key: 'route',
            render: (_, record) => (
                <Select
                    size="small"
                    value={record.route}
                    onChange={v => updateDrugItem(record.key, 'route', v)}
                    style={{ width: 90 }}
                    options={[
                        { label: '口服', value: 'po' },
                        { label: '静滴', value: 'ivgtt' },
                        { label: '外用', value: 'external' },
                    ]}
                />
            )
        },
        {
            title: '总量',
            key: 'quantity',
            render: (_, record) => (
                <Space>
                    <InputNumber
                        size="small"
                        min={1}
                        max={record.stock}
                        value={record.quantity}
                        onChange={v => updateDrugItem(record.key, 'quantity', v)}
                    />
                    <span className="text-gray-500">{record.unit}</span>
                </Space>
            )
        },
        {
            title: '金额',
            key: 'total',
            render: (_, record) => <span className="font-medium">¥{(record.price * record.quantity).toFixed(2)}</span>
        },
        {
            title: '操作',
            key: 'action',
            render: (_, record) => (
                <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleRemoveDrug(record.key)} />
            )
        }
    ];

    return (
        <div className="h-full flex flex-col gap-4">
            <Card title="电子处方" extra={<Tag color="blue">RP</Tag>} className="flex-1 shadow-sm flex flex-col">
                <div className="mb-4">
                    <Alert
                        message="请仔细核对患者过敏史：青霉素、磺胺类"
                        type="warning"
                        showIcon
                        style={{ marginBottom: 24 }}
                    />
                    <div className="flex justify-between items-center mb-4">
                        <Space>
                            <Button type="primary" dashed icon={<PlusOutlined />} onClick={() => setDrugModalVisible(true)}>添加药品</Button>
                            <Button icon={<MedicineBoxOutlined />}>常用处方模板</Button>
                        </Space>
                        <div className="text-lg">
                            总金额：<span className="text-red-600 font-bold text-2xl">¥{calculateTotal()}</span>
                        </div>
                    </div>

                    <Table
                        columns={columns}
                        dataSource={selectedDrugs}
                        pagination={false}
                        bordered
                        size="middle"
                        locale={{ emptyText: '暂无药品，请添加' }}
                    />
                </div>

                <div className="mt-auto pt-6 border-t border-gray-100 flex justify-end gap-4">
                    <Button size="large" icon={<PrinterOutlined />}>打印预览</Button>
                    <Button type="primary" size="large" icon={<SendOutlined />} onClick={() => message.success('处方已发送至药房')}>签署并发送</Button>
                </div>
            </Card>

            <Modal
                title="药品选择"
                open={drugModalVisible}
                onCancel={() => setDrugModalVisible(false)}
                footer={null}
                width={700}
            >
                <Input
                    placeholder="搜索药品名称/拼音首字母"
                    prefix={<SearchOutlined />}
                    className="mb-4"
                    value={searchText}
                    onChange={e => setSearchText(e.target.value)}
                />
                <Table
                    size="small"
                    dataSource={MOCK_DRUG_DB.filter(d => d.name.includes(searchText))}
                    rowKey="id"
                    columns={[
                        { title: '药品名称', dataIndex: 'name' },
                        { title: '规格', dataIndex: 'spec' },
                        { title: '库存', dataIndex: 'stock' },
                        { title: '单价', dataIndex: 'price', render: (p) => `¥${p}` },
                        {
                            title: '操作',
                            key: 'action',
                            render: (_, record) => (
                                <Button size="small" type="link" onClick={() => handleAddDrug(record)}>添加</Button>
                            )
                        }
                    ]}
                />
            </Modal>
        </div>
    );
};

export default PrescriptionPage;
