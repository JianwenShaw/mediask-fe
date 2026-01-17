import React from 'react';
import { Card, Statistic, Row, Col, List, Avatar, Timeline, Button, Tag, Progress, Space, Table, Typography, Badge } from 'antd';
import {
    ArrowUpOutlined,
    UserOutlined,
    MedicineBoxOutlined,
    CalendarOutlined,
    BellOutlined,
    RightOutlined,
    TeamOutlined,
    FileTextOutlined,
    SafetyCertificateOutlined,
    CloudServerOutlined,
    RiseOutlined
} from '@ant-design/icons';
import { Link } from 'react-router';
import { Area, Pie } from '@ant-design/charts';

const { Title, Text } = Typography;

const DashboardPage: React.FC = () => {
    // --- Mock Data ---
    const activities = [
        {
            title: '王医生 (心血管内科) 完成了 VIP 患者问诊',
            time: '5分钟前',
            icon: <UserOutlined />,
            color: '#1890ff',
            status: 'success'
        },
        {
            title: '系统监测到 API 响应延迟 > 500ms',
            time: '12分钟前',
            icon: <BellOutlined />,
            color: '#faad14',
            status: 'warning'
        },
        {
            title: '新增 3 种抗生素类药品录入',
            time: '35分钟前',
            icon: <MedicineBoxOutlined />,
            color: '#52c41a',
            status: 'processing'
        },
        {
            title: '张护士长 提交了本月排班表',
            time: '1小时前',
            icon: <CalendarOutlined />,
            color: '#722ed1',
            status: 'processing'
        },
    ];

    const notices = [
        { title: '关于系统服务器例行维护的通知', date: '2023-11-15', type: '紧急' },
        { title: '新版电子病历编辑器操作手册 v2.0', date: '2023-11-10', type: '文档' },
        { title: '11月份全院医生考勤统计公示', date: '2023-11-01', type: '公告' },
    ];

    const appointments = [
        { key: '1', patient: '张伟', doctor: '李医生', dept: '骨科', time: '09:00', status: 'completed' },
        { key: '2', patient: '王芳', doctor: '张专家', dept: '心内科', time: '09:30', status: 'processing' },
        { key: '3', patient: '李娜', doctor: '王主任', dept: '儿科', time: '10:00', status: 'waiting' },
        { key: '4', patient: '赵强', doctor: '刘医师', dept: '神经外科', time: '10:30', status: 'waiting' },
        { key: '5', patient: '孙敏', doctor: '陈医生', dept: '皮肤科', time: '11:00', status: 'waiting' },
    ];

    const appointmentColumns = [
        { title: '患者姓名', dataIndex: 'patient', key: 'patient', render: (text: string) => <span className="font-medium">{text}</span> },
        { title: '预约医生', dataIndex: 'doctor', key: 'doctor' },
        { title: '科室', dataIndex: 'dept', key: 'dept', render: (text: string) => <Tag color="blue">{text}</Tag> },
        { title: '时间', dataIndex: 'time', key: 'time' },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                const map: Record<string, any> = {
                    completed: { color: 'green', text: '已完成' },
                    processing: { color: 'blue', text: '进行中' },
                    waiting: { color: 'orange', text: '候诊中' }
                };
                return <Badge status={map[status]?.color as any} text={map[status]?.text} />;
            }
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                <div>
                    <Title level={3} style={{ marginBottom: 0 }}>工作台</Title>
                    <Text type="secondary">欢迎回来，管理员。这里是今日的运营概况。</Text>
                </div>
                <Space>
                    <Button icon={<CloudServerOutlined />}>系统状态</Button>
                    <Button type="primary" icon={<RiseOutlined />}>数据报表</Button>
                </Space>
            </div>

            {/* 核心指标区域 */}
            <Row gutter={[24, 24]}>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="shadow-sm hover:shadow-md transition-shadow">
                        <Statistic
                            title={<span className="text-gray-500">今日挂号量</span>}
                            value={1128}
                            precision={0}
                            valueStyle={{ color: '#3f8600', fontWeight: 'bold' }}
                            prefix={<ArrowUpOutlined />}
                            suffix="人次"
                        />
                        <div className="mt-3 text-xs text-gray-400">较昨日上涨 12.5%</div>
                        <Progress percent={70} showInfo={false} strokeColor="#3f8600" size="small" className="mt-2" />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="shadow-sm hover:shadow-md transition-shadow">
                        <Statistic
                            title={<span className="text-gray-500">当前在线医生</span>}
                            value={42}
                            precision={0}
                            valueStyle={{ color: '#1677ff', fontWeight: 'bold' }}
                            prefix={<TeamOutlined />}
                            suffix="/ 50"
                        />
                        <div className="mt-3 text-xs text-gray-400">接诊率 84%</div>
                        <Progress percent={84} showInfo={false} strokeColor="#1677ff" size="small" className="mt-2" />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="shadow-sm hover:shadow-md transition-shadow">
                        <Statistic
                            title={<span className="text-gray-500">今日处方流转</span>}
                            value={530}
                            precision={0}
                            valueStyle={{ color: '#cf1322', fontWeight: 'bold' }}
                            prefix={<MedicineBoxOutlined />}
                            suffix="单"
                        />
                        <div className="mt-3 text-xs text-gray-400">电子处方占比 98%</div>
                        <Progress percent={98} showInfo={false} strokeColor="#cf1322" size="small" className="mt-2" />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="shadow-sm hover:shadow-md transition-shadow">
                        <Statistic
                            title={<span className="text-gray-500">AI 预问诊服务</span>}
                            value={2893}
                            precision={0}
                            valueStyle={{ color: '#722ed1', fontWeight: 'bold' }}
                            prefix={<SafetyCertificateOutlined />}
                            suffix="次"
                        />
                        <div className="mt-3 text-xs text-gray-400">日均服务时长 3.5分钟</div>
                        <Progress percent={45} showInfo={false} strokeColor="#722ed1" size="small" className="mt-2" />
                    </Card>
                </Col>
            </Row>

            {/* 本周数据概览 */}
            <Row gutter={[24, 24]}>
                <Col xs={24} lg={16}>
                    <Card title="本周接诊流量趋势" bordered={false} className="shadow-sm">
                        <Area
                            data={[
                                { day: '周一', value: 450 },
                                { day: '周二', value: 600 },
                                { day: '周三', value: 300 },
                                { day: '周四', value: 750 },
                                { day: '周五', value: 500 },
                                { day: '周六', value: 800 },
                                { day: '周日', value: 650 },
                            ]}
                            xField="day"
                            yField="value"
                            height={240}
                            smooth
                            areaStyle={() => {
                                return {
                                    fill: 'l(270) 0:#1677ff 0.5:#90cbf9 1:rgba(255, 255, 255, 0.2)',
                                };
                            }}
                            line={{
                                color: '#1677ff',
                                size: 3,
                            }}
                            point={{
                                size: 5,
                                shape: 'circle',
                                style: {
                                    fill: 'white',
                                    stroke: '#1677ff',
                                    lineWidth: 2,
                                },
                            }}
                            xAxis={{
                                range: [0, 1],
                                tickLine: null,
                                label: {
                                    style: { fill: '#aaa' }
                                }
                            }}
                            yAxis={{
                                grid: {
                                    line: {
                                        style: {
                                            stroke: '#f0f0f0',
                                            lineDash: [4, 4],
                                        },
                                    },
                                },
                            }}
                            tooltip={{
                                showMarkers: true,
                                showCrosshairs: true,
                                formatter: (data: any) => {
                                    return { name: '接诊数', value: `${data.value}人次` };
                                },
                            }}
                            animation={{
                                appear: {
                                    animation: 'wave-in',
                                    duration: 1500,
                                },
                            }}
                        />
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card title="科室接诊占比" bordered={false} className="shadow-sm h-full">
                        <Pie
                            appendPadding={10}
                            data={[
                                { type: '心血管内科', value: 35 },
                                { type: '呼吸内科', value: 25 },
                                { type: '儿科', value: 20 },
                                { type: '其他科室', value: 20 },
                            ]}
                            angleField="value"
                            colorField="type"
                            radius={0.8}
                            innerRadius={0.6}
                            height={200}
                            label={{
                                type: 'inner',
                                offset: '-50%',
                                content: '{value}%',
                                style: {
                                    textAlign: 'center',
                                    fontSize: 14,
                                },
                            }}
                            statistic={{
                                title: false,
                                content: {
                                    style: {
                                        whiteSpace: 'pre-wrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                    },
                                    content: '占比',
                                },
                            }}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={[24, 24]}>
                {/* 左侧动态 */}
                <Col xs={24} lg={16}>
                    <Space direction="vertical" size="large" className="w-full">
                        <Card
                            title="实时今日候诊概况"
                            extra={<Link to="/admin/appointments" className="text-blue-500 hover:text-blue-700">查看全部</Link>}
                            bordered={false}
                            className="shadow-sm"
                        >
                            <Table
                                columns={appointmentColumns}
                                dataSource={appointments}
                                pagination={false}
                                size="small"
                                rowKey="key"
                            />
                        </Card>

                        <Card
                            title="系统实时动态"
                            bordered={false}
                            className="shadow-sm"
                        >
                            <List
                                itemLayout="horizontal"
                                dataSource={activities}
                                renderItem={(item) => (
                                    <List.Item>
                                        <List.Item.Meta
                                            avatar={<Avatar icon={item.icon} style={{ backgroundColor: item.color }} />}
                                            title={<span className="font-medium text-gray-700">{item.title}</span>}
                                            description={item.time}
                                        />
                                        <Tag color={item.status === 'success' ? 'success' : item.status === 'warning' ? 'warning' : 'processing'}>
                                            {item.status.toUpperCase()}
                                        </Tag>
                                    </List.Item>
                                )}
                            />
                        </Card>
                    </Space>
                </Col>

                {/* 右侧功能区 */}
                <Col xs={24} lg={8}>
                    <Space direction="vertical" size="large" className="w-full">
                        <Card title="快捷入口" bordered={false} className="shadow-sm">
                            <div className="grid grid-cols-2 gap-4">
                                <Link to="/admin/doctors" className="flex flex-col items-center justify-center p-4 bg-blue-50 text-blue-600 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors border border-blue-100">
                                    <UserOutlined className="text-2xl mb-2" />
                                    <span className="text-sm font-medium">医生排班</span>
                                </Link>
                                <Link to="/admin/drugs" className="flex flex-col items-center justify-center p-4 bg-emerald-50 text-emerald-600 rounded-lg cursor-pointer hover:bg-emerald-100 transition-colors border border-emerald-100">
                                    <MedicineBoxOutlined className="text-2xl mb-2" />
                                    <span className="text-sm font-medium">药品入库</span>
                                </Link>
                                <Link to="/admin/notices" className="flex flex-col items-center justify-center p-4 bg-purple-50 text-purple-600 rounded-lg cursor-pointer hover:bg-purple-100 transition-colors border border-purple-100">
                                    <FileTextOutlined className="text-2xl mb-2" />
                                    <span className="text-sm font-medium">发布公告</span>
                                </Link>
                                <Link to="/admin/appointments" className="flex flex-col items-center justify-center p-4 bg-orange-50 text-orange-600 rounded-lg cursor-pointer hover:bg-orange-100 transition-colors border border-orange-100">
                                    <CalendarOutlined className="text-2xl mb-2" />
                                    <span className="text-sm font-medium">预约管理</span>
                                </Link>
                            </div>
                        </Card>

                        <Card title="系统公告" bordered={false} extra={<Link to="/admin/notices" className="text-gray-400 hover:text-blue-500"><RightOutlined /></Link>} className="shadow-sm">
                            <Timeline
                                items={notices.map(item => ({
                                    color: item.type === '紧急' ? 'red' : 'blue',
                                    children: (
                                        <div className="pb-2">
                                            <div className="font-medium text-gray-700">{item.title}</div>
                                            <div className="text-xs text-gray-400 mt-1 flex justify-between">
                                                <span>{item.date}</span>
                                                <Tag className="ml-2 m-0" bordered={false} color={item.type === '紧急' ? 'error' : 'default'}>{item.type}</Tag>
                                            </div>
                                        </div>
                                    )
                                }))}
                            />
                        </Card>

                        <Card title="服务器监控 (7天)" bordered={false} className="shadow-sm">
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span>CPU 使用率</span>
                                        <span className="text-blue-500 font-bold">24%</span>
                                    </div>
                                    <Progress percent={24} size="small" status="active" />
                                </div>
                                <div>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span>内存 使用率</span>
                                        <span className="text-purple-500 font-bold">65%</span>
                                    </div>
                                    <Progress percent={65} size="small" status="active" strokeColor="#722ed1" />
                                </div>
                                <div>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span>存储 占用</span>
                                        <span className="text-green-500 font-bold">42%</span>
                                    </div>
                                    <Progress percent={42} size="small" strokeColor="#52c41a" />
                                </div>
                            </div>
                        </Card>
                    </Space>
                </Col>
            </Row>
        </div>
    );
};

export default DashboardPage;
