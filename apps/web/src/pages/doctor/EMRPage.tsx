import React, { useState } from 'react';
import {
    Card,
    Button,
    Form,
    Input,
    Select,
    DatePicker,
    Space,
    Tabs,
    Divider,
    Descriptions,
    Tag,
    Switch,
    Row,
    Col,
    Typography,
    Avatar,
    Timeline,
    List
} from 'antd';
import {
    UserOutlined,
    SaveOutlined,
    HistoryOutlined,
    FileTextOutlined,
    MedicineBoxOutlined,
    PrinterOutlined,
    ThunderboltOutlined,
    ClockCircleOutlined,
    RobotOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Title, Text } = Typography;

const PatientEMRPage: React.FC = () => {
    const [form] = Form.useForm();
    const [aiLoading, setAiLoading] = useState(false);

    // Mock data
    const patientInfo = {
        name: '张大山',
        gender: '男',
        age: 45,
        id: 'P20240211001',
        allergies: ['青霉素', '磺胺类'],
        visitType: '初诊',
        history: '高血压史3年，规律服药。'
    };

    const handleAiGenerate = () => {
        setAiLoading(true);
        setTimeout(() => {
            form.setFieldsValue({
                chiefComplaint: '头晕伴恶心2天，加重3小时。',
                hpi: '患者2天前无明显诱因出现头晕，伴有恶心，无呕吐。3小时前劳累后症状加重，遂来就诊。自测血压160/100mmHg。',
                diagnosis: '1. 高血压病3级（极高危）\n2. 高血压脑病？',
                advice: '1. 建议留观，监测血压。\n2. 完善头颅CT检查。\n3. 卡托普利 25mg 舌下含服。'
            });
            setAiLoading(false);
        }, 1500);
    };

    return (
        <div className="flex flex-col h-full gap-4">
            {/* Patient Header Bar */}
            <Card bordered={false} size="small" className="shadow-sm">
                <div className="flex justify-between items-center">
                    <Space size="large">
                        <Space>
                            <Avatar size="large" icon={<UserOutlined />} className="bg-blue-600" />
                            <div>
                                <div className="text-lg font-bold">{patientInfo.name} <Tag color="blue">{patientInfo.gender}</Tag> <Tag>{patientInfo.age}岁</Tag></div>
                                <div className="text-xs text-gray-400">ID: {patientInfo.id}</div>
                            </div>
                        </Space>
                        <Divider type="vertical" className="h-10" />
                        <div>
                            <div className="text-xs text-gray-500">过敏史</div>
                            <Space size={4}>
                                {patientInfo.allergies.map(a => <Tag color="red" key={a}>{a}</Tag>)}
                            </Space>
                        </div>
                        <Divider type="vertical" className="h-10" />
                        <div>
                            <div className="text-xs text-gray-500">既往史</div>
                            <div className="font-medium text-gray-700">{patientInfo.history}</div>
                        </div>
                    </Space>
                    <Space>
                        <Button icon={<HistoryOutlined />}>历史病历</Button>
                        <Button type="primary" icon={<PrinterOutlined />}>打印病历</Button>
                    </Space>
                </div>
            </Card>

            <Row gutter={16} className="flex-1">
                {/* Left: EMR Editor */}
                <Col span={17} className="h-full flex flex-col">
                    <Card
                        title="门诊病历编辑"
                        className="shadow-sm flex-1 flex flex-col"
                        extra={
                            <Space>
                                <Button
                                    icon={<RobotOutlined />}
                                    loading={aiLoading}
                                    onClick={handleAiGenerate}
                                    className="text-purple-600 border-purple-200 bg-purple-50"
                                >
                                    AI 辅助生成
                                </Button>
                                <Button type="primary" icon={<SaveOutlined />} onClick={() => form.submit()}>暂存</Button>
                                <Button type="primary" className="bg-green-600">提交归档</Button>
                            </Space>
                        }
                    >
                        <Form form={form} layout="vertical" className="h-full overflow-y-auto pr-2">
                            <Row gutter={16}>
                                <Col span={8}>
                                    <Form.Item label="就诊类型" name="visitType" initialValue="初诊">
                                        <Select options={[{ value: '初诊' }, { value: '复诊' }, { value: '急诊' }]} />
                                    </Form.Item>
                                </Col>
                                <Col span={8}>
                                    <Form.Item label="发病时间" name="onsetTime" initialValue={dayjs()}>
                                        <DatePicker showTime className="w-full" />
                                    </Form.Item>
                                </Col>
                                <Col span={8}>
                                    <Form.Item label="病历模板" name="template">
                                        <Select placeholder="选择模板快速填充" options={[
                                            { label: '高血压初诊模板', value: '1' },
                                            { label: '上呼吸道感染模板', value: '2' }
                                        ]} />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Form.Item label="主诉" name="chiefComplaint" rules={[{ required: true }]}>
                                <Input placeholder="主要症状及持续时间..." />
                            </Form.Item>

                            <Form.Item label="现病史" name="hpi" rules={[{ required: true }]}>
                                <TextArea rows={4} placeholder="发病情况、主要症状特点、伴随症状..." />
                            </Form.Item>

                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item label="既往史" name="pastHistory">
                                        <TextArea rows={2} placeholder="既往健康状况、疾病史..." />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item label="体格检查" name="physicalExam">
                                        <TextArea rows={2} placeholder="体温、脉搏、呼吸、血压..." />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Form.Item label="辅助检查" name="auxiliaryExam">
                                <TextArea rows={2} placeholder="实验室检查、影像学检查结果..." />
                            </Form.Item>

                            <Form.Item label="初步诊断" name="diagnosis" rules={[{ required: true }]}>
                                <TextArea rows={3} className="font-bold text-gray-800" placeholder="1. ..." />
                            </Form.Item>

                            <Form.Item label="处理意见" name="advice">
                                <TextArea rows={3} placeholder="治疗方案、医嘱..." />
                            </Form.Item>
                        </Form>
                    </Card>
                </Col>

                {/* Right: Tools & AI Assistant */}
                <Col span={7} className="h-full flex flex-col gap-4">
                    <Card title="AI 诊疗助手" className="shadow-sm flex-1" bodyStyle={{ padding: 0 }}>
                        <div className="flex flex-col h-full">
                            <Tabs defaultActiveKey="1" centered items={[
                                {
                                    key: '1',
                                    label: '知识推荐',
                                    children: (
                                        <div className="p-4">
                                            <div className="mb-4">
                                                <div className="text-xs text-gray-500 mb-1">疑似关联指南</div>
                                                <List
                                                    size="small"
                                                    dataSource={['中国高血压防治指南(2023)', '高血压急症诊治规范']}
                                                    renderItem={item => <List.Item className="text-xs text-blue-600 cursor-pointer hover:underline"><FileTextOutlined /> {item}</List.Item>}
                                                />
                                            </div>
                                            <div>
                                                <div className="text-xs text-gray-500 mb-2">推荐用药方案</div>
                                                <div className="flex flex-col gap-3">
                                                    <Card size="small" className="bg-blue-50 border-blue-100 shadow-none">
                                                        <div className="font-bold text-sm text-blue-800 mb-1">方案 A (推荐)</div>
                                                        <div className="text-xs text-gray-600">硝苯地平控释片 30mg qd</div>
                                                    </Card>
                                                    <Card size="small" className="bg-gray-50 border-gray-200 shadow-none">
                                                        <div className="font-bold text-sm text-gray-800 mb-1">方案 B</div>
                                                        <div className="text-xs text-gray-600">氨氯地平 5mg qd</div>
                                                    </Card>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                },
                                {
                                    key: '2',
                                    label: '历史病历',
                                    children: (
                                        <div className="p-4 h-full overflow-y-auto" style={{ maxHeight: '400px' }}>
                                            <Timeline
                                                items={[
                                                    { color: 'blue', children: <><div className="font-bold">2023-11-20</div><div className="text-xs">心内科 - 复诊</div></> },
                                                    { color: 'gray', children: <><div className="font-bold">2023-08-15</div><div className="text-xs">心内科 - 初诊</div></> },
                                                ]}
                                            />
                                        </div>
                                    )
                                }
                            ]} />
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default PatientEMRPage;
