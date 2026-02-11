import React from 'react';
import { Card, Row, Col, Statistic, Progress, Table, Tag, Badge, List, Avatar, Tooltip } from 'antd';
import { Area } from '@ant-design/charts';
import {
    UserOutlined,
    ClockCircleOutlined,
    MedicineBoxOutlined,
    RiseOutlined,
    FallOutlined,
    TeamOutlined,
    AlertOutlined,
    SolutionOutlined,
    BankOutlined,
    HeartOutlined
} from '@ant-design/icons';

// --- Mock Data ---

// 1. Core Metrics
const kpiData = {
    visits: { total: 1245, trend: 12.5, type: 'up' },
    waitTime: { avg: 24, trend: 5.2, type: 'up' }, // minutes
    prescription: { count: 892, amount: 145000 },
    satisfaction: { score: 9.2, trend: 0.1, type: 'up' }
};

// 2. Real-time Traffic (Hourly)
const trafficData = [
    { time: '08:00', type: '已接诊', value: 45 }, { time: '08:00', type: '挂号', value: 60 },
    { time: '09:00', type: '已接诊', value: 85 }, { time: '09:00', type: '挂号', value: 120 },
    { time: '10:00', type: '已接诊', value: 130 }, { time: '10:00', type: '挂号', value: 150 },
    { time: '11:00', type: '已接诊', value: 145 }, { time: '11:00', type: '挂号', value: 110 },
    { time: '12:00', type: '已接诊', value: 60 }, { time: '12:00', type: '挂号', value: 40 },
    { time: '13:00', type: '已接诊', value: 75 }, { time: '13:00', type: '挂号', value: 80 },
    { time: '14:00', type: '已接诊', value: 120 }, { time: '14:00', type: '挂号', value: 140 },
    { time: '15:00', type: '已接诊', value: 110 }, { time: '15:00', type: '挂号', value: 100 },
];

// 3. Department Status (Dense Table Data)
const deptStatusData = [
    { key: 1, name: '心血管内科', waiting: 42, rooms: '8/8', avgTime: 18, status: 'crowded' },
    { key: 2, name: '呼吸内科', waiting: 35, rooms: '6/6', avgTime: 15, status: 'busy' },
    { key: 3, name: '儿科门诊', waiting: 58, rooms: '10/10', avgTime: 25, status: 'jammed' },
    { key: 4, name: '普外科', waiting: 12, rooms: '4/5', avgTime: 10, status: 'idle' },
    { key: 5, name: '皮肤科', waiting: 28, rooms: '5/5', avgTime: 12, status: 'busy' },
    { key: 6, name: '消化内科', waiting: 30, rooms: '6/6', avgTime: 16, status: 'busy' },
    { key: 7, name: '急诊医学', waiting: 8, rooms: '4/4', avgTime: 5, status: 'idle' },
];

// 4. Doctor Resources
const activeDoctors = [
    { name: 'Dr. Zhang', dept: 'Cardiology', status: 'In Cons.', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zhang' },
    { name: 'Dr. Li', dept: 'Pediatrics', status: 'In Cons.', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Li' },
    { name: 'Dr. Wang', dept: 'Surgery', status: 'Available', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Wang' },
    { name: 'Dr. Chen', dept: 'Dermatology', status: 'Break', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Chen' },
];

const HospitalOperationDashboard: React.FC = () => {

    // Chart Configs
    const trafficConfig = {
        data: trafficData,
        xField: 'time',
        yField: 'value',
        seriesField: 'type',
        isStack: false,
        smooth: true,
        areaStyle: { fillOpacity: 0.6 },
        color: ['#1890ff', '#52c41a'],
        height: 280,
        legend: { position: 'top-left' as const },
    };

    const columns = [
        {
            title: '科室名称',
            dataIndex: 'name',
            key: 'name',
            render: (text: string) => <span className="font-bold text-gray-700">{text}</span>,
        },
        {
            title: '候诊队列',
            dataIndex: 'waiting',
            key: 'waiting',
            render: (val: number) => (
                <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-base">{val}</span>
                    <span className="text-xs text-gray-400">人</span>
                </div>
            ),
            sorter: (a: any, b: any) => a.waiting - b.waiting,
        },
        {
            title: '诊室负荷',
            dataIndex: 'rooms',
            key: 'rooms',
            render: (val: string) => <Tag>{val}</Tag>
        },
        {
            title: '平均耗时',
            dataIndex: 'avgTime',
            key: 'avgTime',
            render: (val: number) => <span>{val} min</span>
        },
        {
            title: '实时状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                let color = 'green';
                let text = '畅通';
                if (status === 'busy') { color = 'gold'; text = '繁忙'; }
                if (status === 'crowded') { color = 'orange'; text = '拥挤'; }
                if (status === 'jammed') { color = 'red'; text = '严重拥堵'; }
                return <Badge status={color as any} text={text} />;
            }
        }
    ];

    return (
        <div className="space-y-6 animate-fade-in bg-gray-50/50 p-4 -m-4">

            {/* 1. Kpi Banners - Professional Medical Metrics */}
            <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="h-full shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">今日门诊接诊量</div>
                                <div className="text-3xl font-bold text-gray-800 font-feature-settings-tnum">{kpiData.visits.total}</div>
                            </div>
                            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                                <UserOutlined style={{ fontSize: '24px' }} />
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                            <Tag color="green" className="border-0 bg-green-50 text-green-700 flex items-center gap-1 px-2 rounded-full">
                                <RiseOutlined /> {kpiData.visits.trend}%
                            </Tag>
                            <span className="text-xs text-gray-400">较昨日同时段</span>
                        </div>
                        <Progress percent={78} showInfo={false} strokeColor="#1890ff" trailColor="#f0f0f0" size="small" className="mt-3 mb-0" />
                        <div className="flex justify-between mt-1 text-[10px] text-gray-400">
                            <span>Target: 1,600</span>
                            <span>78%</span>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="h-full shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">平均候诊时长</div>
                                <div className="text-3xl font-bold text-gray-800 font-feature-settings-tnum">
                                    {kpiData.waitTime.avg} <span className="text-sm font-normal text-gray-400">min</span>
                                </div>
                            </div>
                            <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                                <ClockCircleOutlined style={{ fontSize: '24px' }} />
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                            <Tag color="red" className="border-0 bg-red-50 text-red-700 flex items-center gap-1 px-2 rounded-full">
                                <RiseOutlined /> {kpiData.waitTime.trend}%
                            </Tag>
                            <span className="text-xs text-gray-400">候诊压力上升</span>
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-50 flex justify-between items-center text-xs">
                            <span className="text-gray-500">拥堵预警线</span>
                            <span className="font-bold text-orange-500">30 min</span>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="h-full shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">电子处方流转</div>
                                <div className="text-3xl font-bold text-gray-800 font-feature-settings-tnum">{kpiData.prescription.count}</div>
                            </div>
                            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                                <SolutionOutlined style={{ fontSize: '24px' }} />
                            </div>
                        </div>
                        <div className="mt-4 text-xs text-gray-500">
                            今日总金额: <span className="font-bold text-gray-800 ml-1">¥{(kpiData.prescription.amount / 1000).toFixed(1)}k</span>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                            <div className="bg-gray-50 rounded px-2 py-1 text-center">
                                <div className="text-[10px] text-gray-400">通过率</div>
                                <div className="text-xs font-bold text-green-600">98.5%</div>
                            </div>
                            <div className="bg-gray-50 rounded px-2 py-1 text-center">
                                <div className="text-[10px] text-gray-400">拦截数</div>
                                <div className="text-xs font-bold text-red-500">12</div>
                            </div>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="h-full shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="text-gray-500 text-xs font-medium uppercase tracking-wider mb-1">患者满意度指数</div>
                                <div className="text-3xl font-bold text-gray-800 font-feature-settings-tnum">{kpiData.satisfaction.score}</div>
                            </div>
                            <div className="p-2 bg-pink-50 rounded-lg text-pink-600">
                                <HeartOutlined style={{ fontSize: '24px' }} />
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                            <span className="text-xs text-gray-500">NPS Score</span>
                            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-pink-300 to-pink-500 w-[92%]"></div>
                            </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-50 text-xs text-gray-500 flex justify-between">
                            <span>收到好评: 842</span>
                            <span>投诉: 3</span>
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* 2. Main Visual Area: Traffic & Department Status */}
            <Row gutter={[16, 16]}>

                {/* Traffic Trend */}
                <Col xs={24} lg={16}>
                    <Card
                        title={<div className="flex items-center gap-2"><RiseOutlined className="text-blue-500" /><span className="text-sm font-bold">医院实时流量监控 & 预测</span></div>}
                        extra={<Tag color="blue">实时刷新</Tag>}
                        bordered={false}
                        className="shadow-sm rounded-xl h-full"
                    >
                        <Area {...trafficConfig} />
                    </Card>
                </Col>

                {/* Doctor/Staff Status */}
                <Col xs={24} lg={8}>
                    <Card
                        title={<div className="flex items-center gap-2"><TeamOutlined className="text-teal-500" /><span className="text-sm font-bold">值班医生在线状态</span></div>}
                        bordered={false}
                        className="shadow-sm rounded-xl h-full"
                        bodyStyle={{ padding: '0 12px' }}
                    >
                        <List
                            dataSource={activeDoctors}
                            renderItem={(item) => (
                                <List.Item className="border-b border-gray-50 last:border-0 py-4">
                                    <List.Item.Meta
                                        avatar={<Avatar src={item.avatar} size="large" className="border border-gray-200" />}
                                        title={<span className="font-bold text-gray-700">{item.name}</span>}
                                        description={<span className="text-xs text-gray-400">{item.dept}</span>}
                                    />
                                    <div>
                                        {item.status === 'In Cons.' && <Tag color="processing" className="m-0 min-w-[70px] text-center">接诊中</Tag>}
                                        {item.status === 'Available' && <Tag color="success" className="m-0 min-w-[70px] text-center">空闲</Tag>}
                                        {item.status === 'Break' && <Tag color="default" className="m-0 min-w-[70px] text-center">休息中</Tag>}
                                    </div>
                                </List.Item>
                            )}
                        />
                        <div className="p-3 text-center border-t border-gray-100 mt-2">
                            <a className="text-xs text-blue-500 hover:text-blue-600">查看排班全表 &rarr;</a>
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* 3. High Density Data Table: Departments */}
            <Row gutter={[16, 16]}>
                <Col span={24}>
                    <Card
                        title={<div className="flex items-center gap-2"><BankOutlined className="text-purple-500" /><span className="text-sm font-bold">各科室运行压力监控大盘</span></div>}
                        extra={
                            <div className="flex gap-2">
                                <span className="flex items-center text-[10px] text-gray-400 gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> 畅通</span>
                                <span className="flex items-center text-[10px] text-gray-400 gap-1"><span className="w-2 h-2 rounded-full bg-orange-500"></span> 拥挤</span>
                                <span className="flex items-center text-[10px] text-gray-400 gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> 阻塞</span>
                            </div>
                        }
                        bordered={false}
                        className="shadow-sm rounded-xl"
                        bodyStyle={{ padding: 0 }}
                    >
                        <Table
                            columns={columns}
                            dataSource={deptStatusData}
                            pagination={false}
                            size="middle"
                            rowClassName="hover:bg-gray-50 transition-colors cursor-pointer"
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default HospitalOperationDashboard;
