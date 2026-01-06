import React from 'react';
import { Card, Statistic, Row, Col, List, Avatar, Timeline, Button, Tag, Progress, Space } from 'antd';
import {
    ArrowUpOutlined,
    UserOutlined,
    MedicineBoxOutlined,
    CalendarOutlined,
    BellOutlined,
    RightOutlined,
    TeamOutlined,
    FileTextOutlined
} from '@ant-design/icons';
import { Link } from 'react-router';

const DashboardPage: React.FC = () => {
    // Mock Data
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

    return (
        <div className="space-y-6">
            {/* 核心指标区域 */}
            <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} hoverable className="h-full">
                        <Statistic
                            title="今日挂号量"
                            value={1128}
                            precision={0}
                            valueStyle={{ color: '#3f8600' }}
                            prefix={<ArrowUpOutlined />}
                            suffix="人次"
                        />
                        <div className="mt-2 text-xs text-gray-400">较昨日上涨 12.5%</div>
                        <Progress percent={70} showInfo={false} strokeColor="#3f8600" size="small" className="mt-2" />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} hoverable className="h-full">
                        <Statistic
                            title="当前在线医生"
                            value={42}
                            precision={0}
                            valueStyle={{ color: '#1677ff' }}
                            prefix={<TeamOutlined />}
                            suffix="/ 50"
                        />
                        <div className="mt-2 text-xs text-gray-400">接诊率 84%</div>
                        <Progress percent={84} showInfo={false} strokeColor="#1677ff" size="small" className="mt-2" />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} hoverable className="h-full">
                        <Statistic
                            title="今日处方流转"
                            value={530}
                            precision={0}
                            valueStyle={{ color: '#cf1322' }}
                            prefix={<MedicineBoxOutlined />}
                            suffix="单"
                        />
                        <div className="mt-2 text-xs text-gray-400">电子处方占比 98%</div>
                        <Progress percent={98} showInfo={false} strokeColor="#cf1322" size="small" className="mt-2" />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} hoverable className="h-full">
                        <Statistic
                            title="AI 预问诊服务"
                            value={2893}
                            prefix={<ArrowUpOutlined />}
                            valueStyle={{ color: '#722ed1' }}
                            suffix="次"
                        />
                        <div className="mt-2 text-xs text-gray-400">日均服务时长 3.5分钟</div>
                        <Progress percent={45} showInfo={false} strokeColor="#722ed1" size="small" className="mt-2" />
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]}>
                {/* 左侧动态 */}
                <Col xs={24} lg={16}>
                    <Card
                        title="实时动态"
                        extra={<Link to="/admin/audit" className="text-blue-500 text-sm">查看更多</Link>}
                        bordered={false}
                        className="h-full"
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
                </Col>

                {/* 右侧功能区 */}
                <Col xs={24} lg={8}>
                    <Space direction="vertical" size="large" className="w-full">
                        <Card title="快捷入口" bordered={false}>
                            <div className="grid grid-cols-2 gap-4">
                                <Button type="primary" block icon={<UserOutlined />} ghost>医生排班</Button>
                                <Button type="primary" block icon={<MedicineBoxOutlined />} ghost>药品入库</Button>
                                <Button type="primary" block icon={<FileTextOutlined />} ghost>发布公告</Button>
                                <Button type="primary" block icon={<CalendarOutlined />} ghost>预约管理</Button>
                            </div>
                        </Card>

                        <Card title="系统公告" bordered={false} extra={<RightOutlined className="text-gray-400" />}>
                            <Timeline
                                items={notices.map(item => ({
                                    color: item.type === '紧急' ? 'red' : 'blue',
                                    children: (
                                        <div className="pb-1">
                                            <div className="font-medium text-gray-700">{item.title}</div>
                                            <div className="text-xs text-gray-400 mt-1">{item.date} <Tag className="ml-2" bordered={false}>{item.type}</Tag></div>
                                        </div>
                                    )
                                }))}
                            />
                        </Card>
                    </Space>
                </Col>
            </Row>
        </div>
    );
};

export default DashboardPage;
