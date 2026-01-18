import React, { useMemo } from 'react';
import { Row, Col, Card, Statistic, List, Avatar, Tag, Button, Timeline, Progress, Space } from 'antd';
import {
    UserOutlined,
    ClockCircleOutlined,
    MessageOutlined,
    CalendarOutlined,
    PlayCircleOutlined,
    FileSearchOutlined,
    ReadOutlined,
    SettingOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router';
import { useDoctorAppointmentsByDate } from '../../hooks/useAppointment';
import { useDoctorSchedules } from '../../hooks/useSchedule';
import { useAuthStore } from '../../store/useAuthStore';
import {
    getAppointmentStatusColor,
    getAppointmentStatusLabel,
    type AppointmentDetailResponse,
} from '../../services/appointment';
import type { PeriodCode, ScheduleBase } from '../../services/schedule';

const PERIOD_META: Record<PeriodCode, { label: string; time: string; color: string; bgLight: string }> = {
    1: { label: '上午', time: '08:00 - 12:00', color: '#3b82f6', bgLight: '#eff6ff' },
    2: { label: '下午', time: '14:00 - 17:00', color: '#f97316', bgLight: '#fff7ed' },
    3: { label: '晚上', time: '18:00 - 23:00', color: '#a855f7', bgLight: '#faf5ff' },
};

const DoctorDashboardPage: React.FC = () => {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const doctorId = Number(user?.id ?? 0);
    const today = dayjs().format('YYYY-MM-DD');

    const appointmentQuery = useDoctorAppointmentsByDate(doctorId, { date: today });
    const todayAppointments: AppointmentDetailResponse[] = appointmentQuery.data?.data ?? [];

    const scheduleQuery = useDoctorSchedules(doctorId, { startDate: today, endDate: today });
    const todaySchedules: ScheduleBase[] = scheduleQuery.data?.data ?? [];

    const pendingCount = todayAppointments.filter((item) => item.statusCode === 2).length;
    const confirmCount = todayAppointments.filter((item) => item.statusCode === 1).length;
    const expiringCount = todayAppointments.filter((item) => {
        if (!item.apptTime) return false;
        const time = dayjs(`${item.apptDate} ${item.apptTime}`);
        const diff = time.diff(dayjs(), 'minute');
        return diff >= 0 && diff <= 60;
    }).length;

    const todos = [
        { title: '待接诊患者', count: pendingCount, color: '#1890ff', icon: <UserOutlined /> },
        { title: '预约确认', count: confirmCount, color: '#faad14', icon: <CalendarOutlined /> },
        { title: '未读咨询', count: 12, color: '#52c41a', icon: <MessageOutlined /> },
        { title: '即将到期', count: expiringCount, color: '#f5222d', icon: <ClockCircleOutlined /> },
    ];

    const waitingPatients = useMemo(() => {
        return todayAppointments
            .filter((item) => item.statusCode === 2)
            .sort((a, b) => (a.apptTime || '').localeCompare(b.apptTime || ''))
            .map((item) => ({
                id: item.id,
                name: item.patientName,
                time: item.apptTime || '--:--',
                statusCode: item.statusCode,
            }));
    }, [todayAppointments]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                <h2 className="text-2xl font-semibold text-gray-800 m-0">早安，欢迎回来</h2>
                <div className="mt-4 md:mt-0">
                    <Button type="primary" size="large" icon={<PlayCircleOutlined />} onClick={() => navigate('/doctor/consultation')}>
                        开始接诊
                    </Button>
                </div>
            </div>

            {/* 核心指标卡片 */}
            <Row gutter={[16, 16]}>
                {todos.map((item, index) => (
                    <Col xs={24} sm={12} md={6} key={index}>
                        <Card hoverable className="h-full border-none shadow-sm">
                            <Statistic
                                title={<span className="text-gray-500 text-sm font-medium">{item.title}</span>}
                                value={item.count}
                                prefix={<span style={{ color: item.color }} className="mr-2 text-2xl">{item.icon}</span>}
                                valueStyle={{ fontWeight: 600 }}
                            />
                        </Card>
                    </Col>
                ))}
            </Row>

            <Row gutter={[16, 16]}>
                {/* 左侧：今日接诊 & 消息 */}
                <Col xs={24} lg={16}>
                    <Card
                        title="今日候诊列表"
                        className="shadow-sm border-gray-100"
                        extra={<Button type="link">查看全部</Button>}
                        loading={appointmentQuery.isLoading}
                    >
                        <List
                            itemLayout="horizontal"
                            dataSource={waitingPatients}
                            locale={{ emptyText: appointmentQuery.isLoading ? '加载中...' : '暂无候诊患者' }}
                            renderItem={(item) => (
                                <List.Item
                                    actions={[
                                        <Button type="primary" size="small">呼叫</Button>
                                    ]}
                                >
                                    <List.Item.Meta
                                        avatar={
                                            <Avatar style={{ backgroundColor: '#1890ff' }} icon={<UserOutlined />} />
                                        }
                                        title={
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold">{item.name}</span>
                                                <Tag color={getAppointmentStatusColor(item.statusCode)}>
                                                    {getAppointmentStatusLabel(item.statusCode)}
                                                </Tag>
                                            </div>
                                        }
                                        description={
                                            <div className="text-gray-400 text-xs">
                                                预约时间：{item.time}
                                            </div>
                                        }
                                    />
                                </List.Item>
                            )}
                        />
                    </Card>

                    <Card title="最近咨询" className="mt-4 shadow-sm border-gray-100" extra={<Button type="link">更多</Button>}>
                        <List
                            itemLayout="horizontal"
                            dataSource={[
                                { user: '陈某某', query: '高血压药物服用后有头晕反应正常吗？', time: '10分钟前' },
                                { user: '赵某某', query: '请问复诊需要带上次的CT片子吗？', time: '30分钟前' },
                                { user: '孙某', query: '手术后拆线大概需要几天？', time: '1小时前' },
                            ]}
                            renderItem={(item) => (
                                <List.Item>
                                    <List.Item.Meta
                                        avatar={<Avatar src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" />}
                                        title={<span>{item.user}</span>}
                                        description={item.query}
                                    />
                                    <div className="text-xs text-gray-400">{item.time}</div>
                                </List.Item>
                            )}
                        />
                    </Card>
                </Col>

                {/* 右侧：快捷操作 & 日程与公告 */}
                <Col xs={24} lg={8}>
                    <Card title="快捷操作" className="shadow-sm border-gray-100 mb-4">
                        <div className="grid grid-cols-2 gap-4">
                            <Button block size="large" icon={<UserOutlined />} onClick={() => navigate('/doctor/patients')}>
                                患者管理
                            </Button>
                            <Button block size="large" icon={<FileSearchOutlined />}>
                                病历查询
                            </Button>
                            <Button block size="large" icon={<ReadOutlined />}>
                                知识库
                            </Button>
                            <Button block size="large" icon={<SettingOutlined />}>
                                个人设置
                            </Button>
                        </div>
                    </Card>

                    <Card title="今日日程" className="shadow-sm border-gray-100 mb-4" loading={scheduleQuery.isLoading}>
                        <Timeline
                            items={todaySchedules.map((item) => {
                                const meta = PERIOD_META[item.periodCode as PeriodCode] || PERIOD_META[1];
                                return {
                                    color: meta.color,
                                    children: (
                                        <>
                                            <div className="font-bold">{meta.time}</div>
                                            <div>{meta.label}排班 · 号源 {item.availableSlots}/{item.totalSlots}</div>
                                        </>
                                    ),
                                };
                            })}
                        />
                        {!scheduleQuery.isLoading && todaySchedules.length === 0 && (
                            <div className="text-xs text-gray-400">今日暂无排班</div>
                        )}
                    </Card>

                    <Card title="工作目标" className="shadow-sm border-gray-100">
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between mb-1 text-sm">
                                    <span>本月接诊量 (85/100)</span>
                                    <span className="text-blue-500">85%</span>
                                </div>
                                <Progress percent={85} showInfo={false} />
                            </div>
                            <div>
                                <div className="flex justify-between mb-1 text-sm">
                                    <span>患者好评率</span>
                                    <span className="text-green-500">98%</span>
                                </div>
                                <Progress percent={98} status="success" showInfo={false} strokeColor="#52c41a" />
                            </div>
                        </div>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default DoctorDashboardPage;
