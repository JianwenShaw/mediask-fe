import React, { useState, useMemo } from 'react';
import {
    Calendar,
    Badge,
    Card,
    Row,
    Col,
    Tag,
    Button,
    Timeline,
    Statistic,
    Empty,
    Typography,
} from 'antd';
import type { BadgeProps } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import {
    ClockCircleOutlined,
    EnvironmentOutlined,
    CalendarOutlined,
    TeamOutlined,
    CoffeeOutlined,
    LeftOutlined,
    RightOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const DoctorSchedulePage: React.FC = () => {
    const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());

    // Use memo for schedule data lookup map
    const scheduleMap = useMemo(() => {
        const map: Record<number, any[]> = {};
        // Generate mock data for the month
        for (let i = 1; i <= 31; i++) {
            if (i % 3 === 0) {
                map[i] = [
                    {
                        type: 'processing', content: '上午', detail: {
                            time: '08:00 - 12:00', type: 'outpatient', title: '普通门诊', location: '门诊楼 3楼 302', status: 'active', count: 12
                        }
                    },
                    {
                        type: 'warning', content: '下午', detail: {
                            time: '14:00 - 17:00', type: 'specialist', title: '专家门诊', location: '门诊楼 4楼 405', status: 'pending', count: 8
                        }
                    },
                ];
            } else if (i % 5 === 0) {
                map[i] = [
                    {
                        type: 'error', content: '全天', detail: {
                            time: '09:00 - 15:00', type: 'surgery', title: '择期手术 (主刀)', location: '手术中心 05号', status: 'pending', count: 2
                        }
                    },
                ];
            }
        }
        return map;
    }, []);

    // Date Cell Render for Calendar
    const dateCellRender = (value: Dayjs) => {
        const date = value.date();
        const listData = scheduleMap[date] || [];
        if (listData.length === 0) return null;
        return (
            <div className="flex justify-center gap-1 mt-1">
                {listData.map((item, index) => (
                    <div key={index} className={`w-1.5 h-1.5 rounded-full ${item.type === 'error' ? 'bg-red-500' : (item.type === 'warning' ? 'bg-orange-500' : 'bg-blue-500')}`} />
                ))}
            </div>
        );
    };

    const dailySchedule = scheduleMap[selectedDate.date()]?.map(item => item.detail) || [];
    const hasWait = dailySchedule.length > 0;

    const renderTimelineItem = (item: any) => {
        let color = 'blue';
        let icon = <ClockCircleOutlined />;

        switch (item.type) {
            case 'outpatient': color = 'blue'; icon = <TeamOutlined />; break;
            case 'specialist': color = 'orange'; icon = <TeamOutlined />; break;
            case 'surgery': color = 'red'; icon = <MedicineIcon />; break;
            case 'ward': color = 'green'; icon = <EnvironmentOutlined />; break;
        }

        // Define colors directly for styles to avoid Tailwind JIT issues with dynamic classes
        const themeColor = color === 'blue' ? '#3b82f6' : (color === 'orange' ? '#f97316' : (color === 'red' ? '#ef4444' : '#22c55e'));
        const bgLight = color === 'blue' ? '#eff6ff' : (color === 'orange' ? '#fff7ed' : (color === 'red' ? '#fef2f2' : '#f0fdf4'));

        return (
            <Timeline.Item dot={<div style={{ color: themeColor, fontSize: '16px' }}>{icon}</div>} color={themeColor} className="pb-6">
                <div
                    className={`
                        relative overflow-hidden rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-default group
                        bg-white
                    `}
                >
                    <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: themeColor }}></div>
                    <div className="p-4 pl-5">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <div className="text-base font-bold text-gray-800 flex items-center gap-2">
                                    {item.time}
                                    <span style={{ backgroundColor: bgLight, color: themeColor }} className="text-xs px-2 py-0.5 rounded-full font-medium">
                                        {item.title}
                                    </span>
                                </div>
                                <div className="text-gray-500 mt-1.5 flex items-center gap-1.5 text-sm">
                                    <EnvironmentOutlined /> {item.location}
                                </div>
                            </div>
                            {item.count && (
                                <div className="text-right bg-gray-50 px-3 py-1 rounded-lg">
                                    <div className="text-[10px] text-gray-400 uppercase tracking-wider">预约</div>
                                    <div className="text-lg font-bold text-gray-700 leading-tight">{item.count}</div>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2 mt-4 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button size="small">详情</Button>
                            {item.type.includes('outpatient') && <Button type="primary" size="small" style={{ backgroundColor: themeColor }}>叫号</Button>}
                        </div>
                    </div>
                </div>
            </Timeline.Item>
        );
    };

    const MedicineIcon = () => (
        <svg viewBox="0 0 1024 1024" fill="currentColor" width="1em" height="1em">
            <path d="M832 256H672V192c0-17.7-14.3-32-32-32h-96V96c0-17.7-14.3-32-32-32H448c-17.7 0-32 14.3-32 32v64h-96c-17.7 0-32 14.3-32 32v64H192c-17.7 0-32 14.3-32 32v576c0 17.7 14.3 32 32 32h640c17.7 0 32-14.3 32-32V288c0-17.7-14.3-32-32-32zM736 832H288V320h448v512zM512 448c-17.7 0-32 14.3-32 32v96H384c-17.7 0-32 14.3-32 32s14.3 32 32 32h96v96c0 17.7 14.3 32 32 32s32-14.3 32-32v-96h96c17.7 0 32-14.3 32-32s-14.3-32-32-32h-96v-96c0-17.7-14.3-32-32-32z" />
        </svg>
    )

    return (
        <div className="h-full bg-gray-50/50 p-6 flex flex-col min-h-screen">
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">我的排班</h1>
                    <p className="text-gray-500 text-sm mt-1">查看您的出诊、手术及值班安排</p>
                </div>
                <Button>同步日历</Button>
            </div>

            <Row gutter={24} className="flex-1">
                {/* Left Panel: Calendar & Stats */}
                <Col xs={24} lg={8} xl={7}>
                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <Card bordered={false} className="shadow-sm bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl border-0 overflow-hidden relative" bodyStyle={{ padding: '20px' }}>
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <CalendarOutlined style={{ fontSize: '64px', color: 'white' }} />
                            </div>
                            <div className="text-white relative z-10">
                                <div className="opacity-90 text-xs font-medium mb-1 tracking-wide uppercase">本月排班</div>
                                <div className="text-3xl font-bold">12 <span className="text-xs font-normal opacity-80">天</span></div>
                            </div>
                        </Card>
                        <Card bordered={false} className="shadow-sm bg-white rounded-2xl border-0" bodyStyle={{ padding: '20px' }}>
                            <div className="text-gray-800">
                                <div className="text-gray-400 text-xs font-medium mb-1 tracking-wide uppercase">今日挂号</div>
                                <div className="text-3xl font-bold text-gray-900">28 <span className="text-xs font-normal text-gray-400">人</span></div>
                            </div>
                        </Card>
                    </div>

                    <Card bordered={false} className="shadow-sm mb-6 rounded-2xl border-gray-100 overflow-hidden" bodyStyle={{ padding: '0' }}>
                        <div className="p-4 bg-white">
                            <Calendar
                                fullscreen={false}
                                onSelect={(date) => setSelectedDate(date)}
                                cellRender={dateCellRender}
                                headerRender={({ value, onChange }) => (
                                    <div className="flex justify-between items-center mb-6 px-2 pt-2">
                                        <div className="font-bold text-lg text-gray-800">{value.format('YYYY年 MM月')}</div>
                                        <div className="flex bg-gray-100 rounded-lg p-1 gap-1">
                                            <Button size="small" type="text" icon={<LeftOutlined />} onClick={() => onChange(value.clone().subtract(1, 'month'))} className="text-gray-500 hover:bg-white hover:shadow-sm" />
                                            <Button size="small" type="text" onClick={() => onChange(dayjs())} className="text-gray-600 font-medium hover:bg-white hover:shadow-sm text-xs px-3">今天</Button>
                                            <Button size="small" type="text" icon={<RightOutlined />} onClick={() => onChange(value.clone().add(1, 'month'))} className="text-gray-500 hover:bg-white hover:shadow-sm" />
                                        </div>
                                    </div>
                                )}
                            />

                            <div className="flex justify-center gap-6 pb-2 pt-2 border-t border-gray-50 mt-2">
                                <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                                    <div className="w-2 h-2 rounded-full bg-blue-500 ring-2 ring-blue-100"></div> 正常门诊
                                </div>
                                <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                                    <div className="w-2 h-2 rounded-full bg-orange-500 ring-2 ring-orange-100"></div> 专家门诊
                                </div>
                                <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                                    <div className="w-2 h-2 rounded-full bg-red-500 ring-2 ring-red-100"></div> 手术
                                </div>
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
                                    {dailySchedule.map((item, idx) => (
                                        <React.Fragment key={idx}>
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
