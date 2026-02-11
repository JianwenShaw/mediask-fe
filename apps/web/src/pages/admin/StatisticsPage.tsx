import React from 'react';
import {
    Card,
    Row,
    Col,
    Statistic,
    DatePicker,
    Select,
    Tabs,
    Table,
    Typography,
    Space
} from 'antd';
import {
    Area,
    Column,
    Pie,
    TinyLine,
    Progress as G2Progress
} from '@ant-design/charts';
import {
    ArrowUpOutlined,
    ArrowDownOutlined,
    UserOutlined,
    PayCircleOutlined,
    MedicineBoxOutlined,
    CalendarOutlined
} from '@ant-design/icons';

const { Title } = Typography;
const { RangePicker } = DatePicker;

// Mock Data
const visitData = [
    { date: '2024-01-01', value: 120, category: '门诊' },
    { date: '2024-01-02', value: 132, category: '门诊' },
    { date: '2024-01-03', value: 101, category: '门诊' },
    { date: '2024-01-04', value: 134, category: '门诊' },
    { date: '2024-01-05', value: 290, category: '门诊' },
    { date: '2024-01-06', value: 230, category: '门诊' },
    { date: '2024-01-07', value: 220, category: '门诊' },
    { date: '2024-01-01', value: 45, category: '急诊' },
    { date: '2024-01-02', value: 56, category: '急诊' },
    { date: '2024-01-03', value: 48, category: '急诊' },
    { date: '2024-01-04', value: 52, category: '急诊' },
    { date: '2024-01-05', value: 98, category: '急诊' },
    { date: '2024-01-06', value: 87, category: '急诊' },
    { date: '2024-01-07', value: 89, category: '急诊' },
];

const deptData = [
    { type: '心血管内科', value: 27 },
    { type: '儿科', value: 25 },
    { type: '神经外科', value: 18 },
    { type: '骨科', value: 15 },
    { type: '妇产科', value: 10 },
    { type: '其他', value: 5 },
];

const satisfactionData = [
    { type: '非常满意', value: 65, color: '#52c41a' },
    { type: '满意', value: 25, color: '#1890ff' },
    { type: '一般', value: 8, color: '#faad14' },
    { type: '不满意', value: 2, color: '#ff4d4f' },
];

const doctorWorkloadData = [
    { name: '王医生', visits: 320, score: 98 },
    { name: '李医生', visits: 280, score: 95 },
    { name: '张专家', visits: 250, score: 99 },
    { name: '刘医师', visits: 210, score: 92 },
    { name: '陈医生', visits: 190, score: 89 },
];

const StatisticsPage: React.FC = () => {
    // Configs for charts
    const areaConfig = {
        data: visitData,
        xField: 'date',
        yField: 'value',
        seriesField: 'category',
        smooth: true,
        areaStyle: { fillOpacity: 0.6 },
    };

    const pieConfig = {
        appendPadding: 10,
        data: deptData,
        angleField: 'value',
        colorField: 'type',
        radius: 0.8,
        label: {
            type: 'outer',
        },
        interactions: [{ type: 'element-active' }],
    };

    const columnConfig = {
        data: satisfactionData,
        isGroup: true,
        xField: 'type',
        yField: 'value',
        seriesField: 'type',
        colorField: 'type',
    };

    return (
        <div className="space-y-6">
            {/* Header Controls */}
            <Card bordered={false} className="shadow-sm">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <Title level={4} style={{ margin: 0 }}>数据统计中心</Title>
                    <Space>
                        <Select defaultValue="week" style={{ width: 100 }} options={[
                            { value: 'week', label: '本周' },
                            { value: 'month', label: '本月' },
                            { value: 'year', label: '全年' }
                        ]} />
                        <RangePicker />
                    </Space>
                </div>
            </Card>

            {/* Key Metrics */}
            <Row gutter={16}>
                <Col span={6}>
                    <Card bordered={false} className="shadow-sm">
                        <Statistic
                            title="今日就诊人次"
                            value={1128}
                            precision={0}
                            valueStyle={{ color: '#3f8600' }}
                            prefix={<UserOutlined />}
                            suffix="人"
                        />
                        <div className="mt-2 text-xs text-gray-500">
                            较昨日 <span className="text-green-500"><ArrowUpOutlined /> 12%</span>
                        </div>
                    </Card>
                </Col>
                <Col span={6}>
                    <Card bordered={false} className="shadow-sm">
                        <Statistic
                            title="今日营收总额"
                            value={93280}
                            precision={2}
                            valueStyle={{ color: '#cf1322' }}
                            prefix={<PayCircleOutlined />}
                            suffix="元"
                        />
                        <div className="mt-2 text-xs text-gray-500">
                            较昨日 <span className="text-red-500"><ArrowDownOutlined /> 5%</span>
                        </div>
                    </Card>
                </Col>
                <Col span={6}>
                    <Card bordered={false} className="shadow-sm">
                        <Statistic
                            title="药品出库量"
                            value={453}
                            precision={0}
                            valueStyle={{ color: '#1890ff' }}
                            prefix={<MedicineBoxOutlined />}
                            suffix="单"
                        />
                        <div className="mt-2 text-xs text-gray-500">
                            环比增长 <span className="text-green-500"><ArrowUpOutlined /> 8%</span>
                        </div>
                    </Card>
                </Col>
                <Col span={6}>
                    <Card bordered={false} className="shadow-sm">
                        <Statistic
                            title="预约挂号数"
                            value={256}
                            precision={0}
                            valueStyle={{ color: '#722ed1' }}
                            prefix={<CalendarOutlined />}
                        />
                        <div className="mt-2 text-xs text-gray-500">
                            号源剩余率 15%
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* Charts Area */}
            <Row gutter={16}>
                <Col span={16}>
                    <Card title="就诊流量趋势" bordered={false} className="shadow-sm mb-6">
                        <Area {...areaConfig} height={300} />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card title="科室接诊占比" bordered={false} className="shadow-sm mb-6">
                        <Pie {...pieConfig} height={300} />
                    </Card>
                </Col>
            </Row>

            <Row gutter={16}>
                <Col span={12}>
                    <Card title="医生工作量排行 (Top 5)" bordered={false} className="shadow-sm">
                        <Table
                            dataSource={doctorWorkloadData}
                            pagination={false}
                            rowKey="name"
                            columns={[
                                { title: '排名', render: (_t, _r, i) => i + 1, width: 60 },
                                { title: '医生姓名', dataIndex: 'name' },
                                { title: '接诊量', dataIndex: 'visits', sorter: (a, b) => a.visits - b.visits },
                                { title: '满意度', dataIndex: 'score', render: (val) => <span className="text-orange-500 font-bold">{val}%</span> }
                            ]}
                        />
                    </Card>
                </Col>
                <Col span={12}>
                    <Card title="患者满意度调查" bordered={false} className="shadow-sm">
                        <Column {...columnConfig} height={200} />
                        <div className="mt-6">
                            <Title level={5}>改善建议</Title>
                            <ul className="list-disc pl-5 text-gray-600 text-sm space-y-2">
                                <li>排队等待时间过长，建议增加高峰期窗口。</li>
                                <li>部分自助机界面反应迟钝，需维护。</li>
                                <li>候诊区座位不足。</li>
                            </ul>
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default StatisticsPage;
