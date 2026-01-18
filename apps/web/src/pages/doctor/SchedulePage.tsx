import React, { useMemo, useState } from 'react';
import {
    Calendar,
    Card,
    Row,
    Col,
    Button,
    Timeline,
    Empty,
    Tag,
} from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import {
    ClockCircleOutlined,
    EnvironmentOutlined,
    CalendarOutlined,
    CoffeeOutlined,
    LeftOutlined,
    RightOutlined,
} from '@ant-design/icons';
import { useDoctorSchedules } from '../../hooks/useSchedule';
import { useDoctorAppointmentsByDate } from '../../hooks/useAppointment';
import { useAuthStore } from '../../store/useAuthStore';
import {
    getPeriodLabel,
    getScheduleStatusColor,
    getScheduleStatusLabel,
    type PeriodCode,
    type ScheduleBase,
} from '../../services/schedule';

const PERIOD_META: Record<PeriodCode, { label: string; time: string; color: string; bgLight: string }> = {
    1: { label: '上午', time: '08:00 - 12:00', color: '#3b82f6', bgLight: '#eff6ff' },
    2: { label: '下午', time: '14:00 - 17:00', color: '#f97316', bgLight: '#fff7ed' },
    3: { label: '晚上', time: '18:00 - 23:00', color: '#a855f7', bgLight: '#faf5ff' },
};

const DoctorSchedulePage: React.FC = () => {
    const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
    const [calendarValue, setCalendarValue] = useState<Dayjs>(dayjs());
    const user = useAuthStore((state) => state.user);
    const doctorId = Number(user?.id ?? 0);

    const dateRange = useMemo(() => {
        const start = calendarValue.startOf('month');
        const end = calendarValue.endOf('month');
        return {
            startDate: start.format('YYYY-MM-DD'),
            endDate: end.format('YYYY-MM-DD'),
        };
    }, [calendarValue]);

    const scheduleQuery = useDoctorSchedules(doctorId, dateRange);
    const doctorSchedules: ScheduleBase[] = scheduleQuery.data?.data ?? [];

    const scheduleMap = useMemo(() => {
        const map: Record<string, ScheduleBase[]> = {};
        doctorSchedules.forEach((item) => {
            if (!map[item.scheduleDate]) map[item.scheduleDate] = [];
            map[item.scheduleDate].push(item);
        });
        return map;
    }, [doctorSchedules]);

    const dateCellRender = (value: Dayjs) => {
        const dateKey = value.format('YYYY-MM-DD');
        const listData = scheduleMap[dateKey] || [];
        if (listData.length === 0) return null;
        return (
            <div className="flex justify-center gap-1 mt-1">
                {listData.map((item) => {
                    const meta = PERIOD_META[item.periodCode as PeriodCode] || PERIOD_META[1];
                    return (
                        <div
                            key={item.id}
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: meta.color }}
                        />
                    );
                })}
            </div>
        );
    };

    const dailySchedules = scheduleMap[selectedDate.format('YYYY-MM-DD')] || [];
    const hasWait = dailySchedules.length > 0;

    const appointmentQuery = useDoctorAppointmentsByDate(doctorId, {
        date: selectedDate.format('YYYY-MM-DD'),
    });
    const todayAppointments = appointmentQuery.data?.data ?? [];

    const monthScheduleDays = useMemo(() => {
        const unique = new Set(
            doctorSchedules
                .filter((item) => item.scheduleDate.startsWith(calendarValue.format('YYYY-MM')))
                .map((item) => item.scheduleDate)
        );
        return unique.size;
    }, [doctorSchedules, calendarValue]);

    const renderTimelineItem = (item: ScheduleBase) => {
        const meta = PERIOD_META[item.periodCode as PeriodCode] || PERIOD_META[1];
        const periodLabel = item.periodDesc || getPeriodLabel(item.periodCode as PeriodCode);
        const statusLabel = item.statusDesc || getScheduleStatusLabel(item.statusCode);
        const booked = Math.max(0, item.totalSlots - item.availableSlots);

        return (
            <Timeline.Item
                dot={<div style={{ color: meta.color, fontSize: '16px' }}><ClockCircleOutlined /></div>}
                color={meta.color}
                className="pb-6"
            >
                <div className="relative overflow-hidden rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-default group bg-white">
                    <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: meta.color }}></div>
                    <div className="p-4 pl-5">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <div className="text-base font-bold text-gray-800 flex items-center gap-2">
                                    {meta.time}
                                    <span
                                        style={{ backgroundColor: meta.bgLight, color: meta.color }}
                                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                                    >
                                        {periodLabel}
                                    </span>
                                    <Tag color={getScheduleStatusColor(item.statusCode)} className="m-0">
                                        {statusLabel}
                                    </Tag>
                                </div>
                                <div className="text-gray-500 mt-1.5 flex items-center gap-1.5 text-sm">
                                    <EnvironmentOutlined /> 号源 {item.availableSlots}/{item.totalSlots}
                                </div>
                            </div>
                            <div className="text-right bg-gray-50 px-3 py-1 rounded-lg">
                                <div className="text-[10px] text-gray-400 uppercase tracking-wider">已约</div>
                                <div className="text-lg font-bold text-gray-700 leading-tight">{booked}</div>
                            </div>
                        </div>

                        <div className="flex gap-2 mt-4 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button size="small">详情</Button>
                            {item.statusCode === 1 && (
                                <Button type="primary" size="small" style={{ backgroundColor: meta.color }}>
                                    叫号
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </Timeline.Item>
        );
    };

    return (
        <div className="h-full bg-gray-50/50 p-6 flex flex-col min-h-screen">
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">我的排班</h1>
                    <p className="text-gray-500 text-sm mt-1">查看您的出诊安排与号源状态</p>
                </div>
                <Button>同步日历</Button>
            </div>

            <Row gutter={24} className="flex-1">
                {/* Left Panel: Calendar & Stats */}
                <Col xs={24} lg={8} xl={7}>
                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <Card bordered={false} className="shadow-sm rounded-2xl border-0 overflow-hidden relative" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' }} bodyStyle={{ padding: '20px' }}>
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <CalendarOutlined style={{ fontSize: '64px', color: 'white' }} />
                            </div>
                            <div className="text-white relative z-10">
                                <div className="opacity-90 text-xs font-medium mb-1 tracking-wide uppercase">本月排班</div>
                                <div className="text-3xl font-bold">{monthScheduleDays} <span className="text-xs font-normal opacity-80">天</span></div>
                            </div>
                        </Card>
                        <Card bordered={false} className="shadow-sm bg-white rounded-2xl border-0" bodyStyle={{ padding: '20px' }}>
                            <div className="text-gray-800">
                                <div className="text-gray-400 text-xs font-medium mb-1 tracking-wide uppercase">今日挂号</div>
                                <div className="text-3xl font-bold text-gray-900">{todayAppointments.length} <span className="text-xs font-normal text-gray-400">人</span></div>
                            </div>
                        </Card>
                    </div>

                    <Card bordered={false} className="shadow-sm mb-6 rounded-2xl border-gray-100 overflow-hidden" bodyStyle={{ padding: '0' }}>
                        <div className="p-4 bg-white">
                            <Calendar
                                fullscreen={false}
                                value={calendarValue}
                                onSelect={(date) => {
                                    setSelectedDate(date);
                                    setCalendarValue(date);
                                }}
                                cellRender={dateCellRender}
                                headerRender={({ value, onChange }) => (
                                    <div className="flex justify-between items-center mb-6 px-2 pt-2">
                                        <div className="font-bold text-lg text-gray-800">{value.format('YYYY年 MM月')}</div>
                                        <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<LeftOutlined />}
                                                onClick={() => {
                                                    const next = value.clone().subtract(1, 'month');
                                                    onChange(next);
                                                    setCalendarValue(next);
                                                }}
                                                className="text-gray-500 hover:bg-white hover:shadow-sm"
                                            />
                                            <Button
                                                size="small"
                                                type="text"
                                                onClick={() => {
                                                    const today = dayjs();
                                                    onChange(today);
                                                    setCalendarValue(today);
                                                    setSelectedDate(today);
                                                }}
                                                className="text-gray-600 font-medium hover:bg-white hover:shadow-sm text-xs px-3"
                                            >
                                                今天
                                            </Button>
                                            <Button
                                                size="small"
                                                type="text"
                                                icon={<RightOutlined />}
                                                onClick={() => {
                                                    const next = value.clone().add(1, 'month');
                                                    onChange(next);
                                                    setCalendarValue(next);
                                                }}
                                                className="text-gray-500 hover:bg-white hover:shadow-sm"
                                            />
                                        </div>
                                    </div>
                                )}
                            />

                            <div className="flex justify-center gap-6 pb-2 pt-2 border-t border-gray-50 mt-2">
                                {Object.values(PERIOD_META).map((meta) => (
                                    <div key={meta.label} className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: meta.color }}></div>
                                        {meta.label}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </Card>
                </Col>

                {/* Right Panel: Daily Detail */}
                <Col xs={24} lg={16} xl={17}>
                    <Card
                        bordered={false}
                        className="shadow-sm h-full rounded-2xl border-gray-100"
                        bodyStyle={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '0' }}
                    >
                        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                <div className="flex flex-col items-center justify-center w-12 h-12 bg-blue-50 rounded-xl text-blue-600 border border-blue-100">
                                    <span className="text-xs font-bold uppercase">{['周日', '周一', '周二', '周三', '周四', '周五', '周六'][selectedDate.day()]}</span>
                                </div>
                                <div>
                                    <div className="text-xl font-bold text-gray-900">{selectedDate.format('MM月DD日')}</div>
                                    {selectedDate.isSame(dayjs(), 'day') ? (
                                        <span className="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-0.5 rounded-full">今日行程</span>
                                    ) : (
                                        <span className="text-xs text-gray-400">未来计划</span>
                                    )}
                                </div>
                            </div>
                            <Button icon={<CoffeeOutlined />}>申请调班</Button>
                        </div>

                        {hasWait ? (
                            <div className="px-8 py-8 flex-1 overflow-y-auto">
                                <Timeline>
                                    {dailySchedules.map((item) => (
                                        <React.Fragment key={item.id}>
                                            {renderTimelineItem(item)}
                                        </React.Fragment>
                                    ))}
                                    <Timeline.Item dot={<div className="w-3 h-3 bg-gray-200 rounded-full border-2 border-white shadow-sm" />} color="gray">
                                        <div className="text-gray-400 pt-1 text-sm pl-4">预计工作结束</div>
                                    </Timeline.Item>
                                </Timeline>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center">
                                <Empty
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    description={<span className="text-gray-400">今日无排班安排，好好休息吧</span>}
                                />
                                <Button className="mt-4" type="link">查看下一次排班</Button>
                            </div>
                        )}
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default DoctorSchedulePage;