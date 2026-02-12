import React, { useMemo } from 'react';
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
import dayjs from 'dayjs';
import { useSchedules } from '../../hooks/useSchedule';
import type { ScheduleBase } from '../../services/schedule';
import { useAiMetricsDepartments, useAiMetricsOverview } from '../../hooks/useAi';

const { Title, Text } = Typography;

const DashboardPage: React.FC = () => {
    const today = dayjs().format('YYYY-MM-DD');
    const weekStart = dayjs().startOf('week').format('YYYY-MM-DD');
    const weekEnd = dayjs().endOf('week').format('YYYY-MM-DD');

    const todayScheduleQuery = useSchedules({ startDate: today, endDate: today, pageNum: 1, pageSize: 500 });
    const weekScheduleQuery = useSchedules({ startDate: weekStart, endDate: weekEnd, pageNum: 1, pageSize: 1000 });
    const aiOverviewQuery = useAiMetricsOverview({ date: today });
    const aiDepartmentsQuery = useAiMetricsDepartments({ date: today });

    const todaySchedules: ScheduleBase[] = useMemo(
        () => (todayScheduleQuery.data?.data?.list ?? []) as unknown as ScheduleBase[],
        [todayScheduleQuery.data?.data?.list]
    );
    const weekSchedules: ScheduleBase[] = useMemo(
        () => (weekScheduleQuery.data?.data?.list ?? []) as unknown as ScheduleBase[],
        [weekScheduleQuery.data?.data?.list]
    );

    const todayRegisterCount = useMemo(
        () => todaySchedules.reduce((sum, item) => sum + Math.max(0, item.totalSlots - item.availableSlots), 0),
        [todaySchedules]
    );

    const onlineDoctors = useMemo(() => {
        const set = new Set<number>();
        todaySchedules.forEach((item) => set.add(item.doctorId));
        return set.size;
    }, [todaySchedules]);

    const aiOverview = (aiOverviewQuery.data?.data ?? {}) as Record<string, unknown>;
    const aiServiceCount = Number(aiOverview['totalConsultations'] ?? aiOverview['consultCount'] ?? aiOverview['sessions'] ?? 0);
    const prescriptionCount = Number(aiOverview['prescriptionCount'] ?? aiOverview['rxCount'] ?? 0);

    const weekFlowData = useMemo(() => {
        const days = Array.from({ length: 7 }).map((_, index) => dayjs(weekStart).add(index, 'day'));
        return days.map((day) => {
            const dateStr = day.format('YYYY-MM-DD');
            const value = weekSchedules
                .filter((item) => item.scheduleDate === dateStr)
                .reduce((sum, item) => sum + Math.max(0, item.totalSlots - item.availableSlots), 0);
            return {
                day: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][day.day()],
                value,
            };
        });
    }, [weekSchedules, weekStart]);

    const deptPieData = useMemo(() => {
        const list = Array.isArray(aiDepartmentsQuery.data?.data) ? aiDepartmentsQuery.data?.data : [];
        const fromAi = list
            .map((item) => {
                const obj = item as Record<string, unknown>;
                return {
                    type: String(obj['departmentName'] ?? obj['name'] ?? '未知科室'),
                    value: Number(obj['consultCount'] ?? obj['count'] ?? obj['sessions'] ?? 0),
                };
            })
            .filter((item) => item.value > 0);
        if (fromAi.length > 0) return fromAi;

        const deptMap = new Map<string, number>();
        weekSchedules.forEach((item) => {
            const key = (item as unknown as Record<string, unknown>)['departmentName'];
            const deptName = typeof key === 'string' && key.trim() ? key : '其他科室';
            deptMap.set(deptName, (deptMap.get(deptName) ?? 0) + Math.max(0, item.totalSlots - item.availableSlots));
        });
        return Array.from(deptMap.entries()).map(([type, value]) => ({ type, value }));
    }, [aiDepartmentsQuery.data?.data, weekSchedules]);

    const activities = [
        {
            title: `今日排班场次 ${todaySchedules.length} 场，已预约 ${todayRegisterCount} 人次`,
            time: '实时',
            icon: <UserOutlined />,
            color: '#1890ff',
            status: 'success'
        },
        {
            title: `本周排班累计 ${weekSchedules.length} 场，活跃医生 ${onlineDoctors} 位`,
            time: '实时',
            icon: <BellOutlined />,
            color: '#faad14',
            status: 'warning'
        },
        {
            title: `AI 预问诊服务调用 ${aiServiceCount || 0} 次`,
            time: '实时',
            icon: <MedicineBoxOutlined />,
            color: '#52c41a',
            status: 'processing'
        },
        {
            title: `今日处方相关流水 ${prescriptionCount || 0} 单`,
            time: '实时',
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

    const appointments = useMemo(() => {
        return todaySchedules.slice(0, 10).map((item) => {
            const periodDesc = (item as unknown as Record<string, unknown>)['timePeriodDesc'];
            const deptName = (item as unknown as Record<string, unknown>)['departmentName'];
            return {
                key: String(item.id),
                patient: '--',
                doctor: item.doctorName || `医生${item.doctorId}`,
                dept: typeof deptName === 'string' && deptName ? deptName : '--',
                time: typeof periodDesc === 'string' && periodDesc ? periodDesc : '--',
                status: item.statusCode === 0 ? 'completed' : item.statusCode === 1 ? 'processing' : 'waiting',
            };
        });
    }, [todaySchedules]);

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
                            value={todayRegisterCount}
                            precision={0}
                            valueStyle={{ color: '#3f8600', fontWeight: 'bold' }}
                            prefix={<ArrowUpOutlined />}
                            suffix="人次"
                        />
                        <div className="mt-3 text-xs text-gray-400">来源：当日排班已预约号源</div>
                        <Progress percent={Math.min(100, todayRegisterCount > 0 ? 100 : 0)} showInfo={false} strokeColor="#3f8600" size="small" className="mt-2" />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="shadow-sm hover:shadow-md transition-shadow">
                        <Statistic
                            title={<span className="text-gray-500">当前在线医生</span>}
                            value={onlineDoctors}
                            precision={0}
                            valueStyle={{ color: '#1677ff', fontWeight: 'bold' }}
                            prefix={<TeamOutlined />}
                            suffix="位"
                        />
                        <div className="mt-3 text-xs text-gray-400">来源：当日排班去重医生数</div>
                        <Progress percent={Math.min(100, onlineDoctors > 0 ? 100 : 0)} showInfo={false} strokeColor="#1677ff" size="small" className="mt-2" />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="shadow-sm hover:shadow-md transition-shadow">
                        <Statistic
                            title={<span className="text-gray-500">今日处方流转</span>}
                            value={prescriptionCount || 0}
                            precision={0}
                            valueStyle={{ color: '#cf1322', fontWeight: 'bold' }}
                            prefix={<MedicineBoxOutlined />}
                            suffix="单"
                        />
                        <div className="mt-3 text-xs text-gray-400">来源：AI 指标总览</div>
                        <Progress percent={Math.min(100, prescriptionCount > 0 ? 100 : 0)} showInfo={false} strokeColor="#cf1322" size="small" className="mt-2" />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} className="shadow-sm hover:shadow-md transition-shadow">
                        <Statistic
                            title={<span className="text-gray-500">AI 预问诊服务</span>}
                            value={aiServiceCount || 0}
                            precision={0}
                            valueStyle={{ color: '#722ed1', fontWeight: 'bold' }}
                            prefix={<SafetyCertificateOutlined />}
                            suffix="次"
                        />
                        <div className="mt-3 text-xs text-gray-400">来源：AI 指标总览</div>
                        <Progress percent={Math.min(100, aiServiceCount > 0 ? 100 : 0)} showInfo={false} strokeColor="#722ed1" size="small" className="mt-2" />
                    </Card>
                </Col>
            </Row>

            {/* 本周数据概览 */}
            <Row gutter={[24, 24]}>
                <Col xs={24} lg={16}>
                    <Card title="本周接诊流量趋势" bordered={false} className="shadow-sm">
                        <Area
                            data={weekFlowData}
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
                                formatter: (data: { value: number }) => {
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
                            data={deptPieData}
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
                                loading={todayScheduleQuery.isLoading}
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
