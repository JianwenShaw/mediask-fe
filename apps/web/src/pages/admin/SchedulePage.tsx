import React, { useState, useMemo } from 'react';
import {
    Card,
    Select,
    DatePicker,
    Button,
    Table,
    Tag,
    Space,
    Avatar,
    Segmented,
    Statistic
} from 'antd';
import {
    LeftOutlined,
    RightOutlined,
    CalendarOutlined,
    ExportOutlined,
    PlusOutlined,
    UserOutlined,
    PrinterOutlined
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';

// Mock Data
const DEPARTMENTS = [
    { label: '心血管内科', value: 'cardiology' },
    { label: '神经外科', value: 'neurosurgery' },
    { label: '儿科', value: 'pediatrics' },
    { label: '急诊科', value: 'emergency' },
];

const SHIFT_TYPES = {
    MORNING: { label: '上午', color: 'blue', value: 'morning', time: '08:00 - 12:00', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
    AFTERNOON: { label: '下午', color: 'orange', value: 'afternoon', time: '14:00 - 17:00', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
    NIGHT: { label: '晚班', color: 'purple', value: 'night', time: '18:00 - 23:00', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700' },
    ALL_DAY: { label: '全天', color: 'green', value: 'all_day', time: '08:00 - 17:00', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700' },
};

const DOCTORS = [
    { id: '1', name: '张伟', title: '主任医师', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1' },
    { id: '2', name: '王芳', title: '副主任医师', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=2' },
    { id: '3', name: '李强', title: '主治医师', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=3' },
    { id: '4', name: '赵敏', title: '住院医师', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=4' },
    { id: '5', name: '陈杰', title: '主治医师', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=5' },
];

interface ScheduleItem {
    id: string;
    departmentId: string;
    doctorId: string;
    date: string; // YYYY-MM-DD
    type: keyof typeof SHIFT_TYPES;
    room: string;
}

// Generate some mock schedule
const generateMockSchedule = (startOfWeek: Dayjs) => {
    const schedule: ScheduleItem[] = [];
    DOCTORS.forEach(doc => {
        for (let i = 0; i < 7; i++) {
            if (Math.random() > 0.6) {
                schedule.push({
                    id: `${doc.id}-${i}`,
                    departmentId: 'cardiology',
                    doctorId: doc.id,
                    date: startOfWeek.add(i, 'day').format('YYYY-MM-DD'),
                    type: Math.random() > 0.7 ? 'ALL_DAY' : (Math.random() > 0.5 ? 'MORNING' : 'AFTERNOON'),
                    room: '诊室 20' + (i % 3 + 1)
                });
            }
        }
    });
    return schedule;
};

const AdminSchedulePage: React.FC = () => {
    const [currentDate, setCurrentDate] = useState<Dayjs>(dayjs());
    const [selectedDept, setSelectedDept] = useState('cardiology');
    const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
    const [scheduleData, setScheduleData] = useState<ScheduleItem[]>(() => generateMockSchedule(dayjs().startOf('week')));

    // Use Memo to optimize lookup O(1)
    const scheduleMap = useMemo(() => {
        const map: Record<string, Record<string, ScheduleItem[]>> = {};
        scheduleData.forEach(item => {
            if (!map[item.doctorId]) map[item.doctorId] = {};
            if (!map[item.doctorId][item.date]) map[item.doctorId][item.date] = [];
            map[item.doctorId][item.date].push(item);
        });
        return map;
    }, [scheduleData]);

    // Navigation
    const handlePrev = () => setCurrentDate(currentDate.subtract(1, viewMode === 'week' ? 'week' : 'month'));
    const handleNext = () => setCurrentDate(currentDate.add(1, viewMode === 'week' ? 'week' : 'month'));
    const handleToday = () => setCurrentDate(dayjs());

    // Week View Columns
    const getWeekDays = () => {
        const start = currentDate.startOf('week');
        const days = [];
        for (let i = 0; i < 7; i++) {
            days.push(start.add(i, 'day'));
        }
        return days;
    };

    const weekDays = getWeekDays();

    // Render Cell for Week View
    const renderScheduleCell = (doctor: typeof DOCTORS[0], date: Dayjs) => {
        const dateStr = date.format('YYYY-MM-DD');
        const items = scheduleMap[doctor.id]?.[dateStr] || [];

        if (items.length === 0) {
            return (
                <div className="group h-full min-h-[80px] flex items-center justify-center rounded-lg transition-all cursor-pointer hover:bg-gray-50 border border-transparent hover:border-dashed hover:border-gray-300">
                    <PlusOutlined className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
            );
        }

        return (
            <div className="flex flex-col gap-2 min-h-[80px]">
                {items.map(item => {
                    const shift = SHIFT_TYPES[item.type];
                    return (
                        <div key={item.id} className={`
                    p-2.5 rounded-lg border shadow-sm cursor-pointer 
                    transition-all hover:shadow-md hover:-translate-y-0.5
                    ${shift.bg} ${shift.border} group
                `}>
                            <div className="flex justify-between items-start mb-1">
                                <span className={`font-semibold text-xs px-1.5 py-0.5 rounded bg-white/60 ${shift.text}`}>
                                    {shift.label}
                                </span>
                            </div>
                            <div className={`text-xs font-medium mb-0.5 ${shift.text} opacity-90`}>{shift.time}</div>
                            <div className={`text-xs text-gray-500 flex items-center gap-1`}>
                                <div className="w-1 h-1 rounded-full bg-gray-400"></div>
                                {item.room}
                            </div>
                        </div>
                    )
                })}
            </div>
        );
    };

    const columns = [
        {
            title: '医生成员',
            dataIndex: 'doctor',
            key: 'doctor',
            width: 200,
            fixed: 'left' as const,
            render: (_: any, record: typeof DOCTORS[0]) => (
                <div className="flex items-center gap-3 pl-2">
                    <Avatar src={record.avatar} size={44} className="border-2 border-white shadow-sm" />
                    <div className="flex flex-col">
                        <span className="font-semibold text-gray-900 text-[15px]">{record.name}</span>
                        <Tag bordered={false} className="m-0 mt-1 bg-gray-100 text-gray-500 text-xs px-2 w-fit">{record.title}</Tag>
                    </div>
                </div>
            ),
        },
        ...weekDays.map(day => {
            const isToday = day.isSame(dayjs(), 'day');
            return {
                title: (
                    <div className={`text-center py-2 px-1 rounded-t-lg transition-colors ${isToday ? 'bg-blue-50' : ''}`}>
                        <div className={`text-xs mb-1 ${isToday ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>
                            {['周日', '周一', '周二', '周三', '周四', '周五', '周六'][day.day()]}
                        </div>
                        <div className={`text-xl font-bold ${isToday ? 'text-blue-600' : 'text-gray-700'}`}>
                            {day.date()}
                        </div>
                    </div>
                ),
                dataIndex: day.format('YYYY-MM-DD'),
                key: day.format('YYYY-MM-DD'),
                width: 170,
                onCell: () => ({ style: { padding: '8px', verticalAlign: 'top', background: isToday ? '#fafafa' : undefined } }),
                render: (_: any, record: typeof DOCTORS[0]) => renderScheduleCell(record, day),
            };
        })
    ];

    return (
        <div className="p-6 bg-gray-50/50 min-h-screen">
            <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">排班管理</h1>
                    <p className="text-gray-500 mt-1 text-sm">高效管理科室医生出诊与手术安排</p>
                </div>
                <Space size="middle">
                    <Button icon={<PrinterOutlined />}>打印</Button>
                    <Button icon={<ExportOutlined />}>导出数据</Button>
                    <Button type="primary" size="large" icon={<PlusOutlined />} className="shadow-sm">智能排班</Button>
                </Space>
            </div>

            <Card
                className="shadow-sm border-gray-200 overflow-hidden"
                bodyStyle={{ padding: '0' }}
            >
                {/* Toolbar */}
                <div className="p-4 border-b border-gray-100 flex flex-wrap gap-4 justify-between items-center bg-white">
                    <div className="flex items-center gap-3">
                        <Select
                            value={selectedDept}
                            onChange={setSelectedDept}
                            options={DEPARTMENTS}
                            style={{ width: 180 }}
                            size="large"
                            variant="filled"
                        />
                        <div className="h-8 w-px bg-gray-200 mx-2"></div>
                        <div className="flex bg-gray-100 p-1 rounded-lg">
                            <Button type="text" size="small" icon={<LeftOutlined />} onClick={handlePrev} className="text-gray-500 hover:text-gray-800" />
                            <DatePicker
                                picker={viewMode === 'week' ? 'week' : 'month'}
                                value={currentDate}
                                onChange={(date) => date && setCurrentDate(date)}
                                allowClear={false}
                                variant="borderless"
                                className="w-36 text-center font-medium bg-transparent shadow-none"
                                format={viewMode === 'week' ? "YYYY年wo周" : "YYYY年MM月"}
                                suffixIcon={null}
                            />
                            <Button type="text" size="small" icon={<RightOutlined />} onClick={handleNext} className="text-gray-500 hover:text-gray-800" />
                        </div>
                        <Button onClick={handleToday} size="small" className="text-gray-600">回到今天</Button>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-4 text-xs font-medium text-gray-600">
                            {Object.values(SHIFT_TYPES).map(type => (
                                <div key={type.value} className="flex items-center gap-2">
                                    <span className={`w-2.5 h-2.5 rounded ${type.bg} border ${type.border}`}></span>
                                    <span>{type.label}</span>
                                </div>
                            ))}
                        </div>
                        <Segmented
                            value={viewMode}
                            onChange={(v) => setViewMode(v as 'week' | 'month')}
                            options={[
                                { label: '周视图', value: 'week', icon: <CalendarOutlined /> },
                                { label: '月视图', value: 'month', icon: <CalendarOutlined /> },
                            ]}
                            className="bg-gray-100"
                        />
                    </div>
                </div>

                {/* Schedule Table */}
                <Table
                    columns={columns}
                    dataSource={DOCTORS}
                    rowKey="id"
                    pagination={false}
                    scroll={{ x: 'max-content' }}
                    size="middle"
                    className="schedule-table"
                    sticky={{ offsetHeader: 0 }}
                />
            </Card>

            {/* 底部统计栏 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                <Card bodyStyle={{ padding: '20px' }} className="border-0 shadow-sm bg-blue-50/50 hover:bg-blue-50 transition-colors cursor-pointer group">
                    <Statistic
                        title={<span className="text-blue-600/70 font-medium">本周总出诊</span>}
                        value={128}
                        prefix={<UserOutlined className="p-2 bg-blue-100/50 rounded-lg text-blue-600 mr-2 group-hover:scale-110 transition-transform" />}
                        valueStyle={{ color: '#2563eb', fontWeight: 600 }}
                    />
                </Card>
                <Card bodyStyle={{ padding: '20px' }} className="border-0 shadow-sm bg-green-50/50 hover:bg-green-50 transition-colors cursor-pointer group">
                    <Statistic
                        title={<span className="text-green-600/70 font-medium">专家门诊覆盖率</span>}
                        value={85}
                        suffix="%"
                        prefix={<div className="w-8 h-8 flex items-center justify-center bg-green-100/50 rounded-lg mr-2 group-hover:scale-110 transition-transform"><span className="text-green-600 text-lg">★</span></div>}
                        valueStyle={{ color: '#16a34a', fontWeight: 600 }}
                    />
                </Card>
                <Card bodyStyle={{ padding: '20px' }} className="border-0 shadow-sm bg-orange-50/50 hover:bg-orange-50 transition-colors cursor-pointer group">
                    <Statistic
                        title={<span className="text-orange-600/70 font-medium">待排班空档</span>}
                        value={12}
                        prefix={<div className="w-8 h-8 flex items-center justify-center bg-orange-100/50 rounded-lg mr-2 group-hover:scale-110 transition-transform"><span className="text-orange-600 text-lg">!</span></div>}
                        valueStyle={{ color: '#ea580c', fontWeight: 600 }}
                    />
                </Card>
                <Card bodyStyle={{ padding: '20px' }} className="border-0 shadow-sm bg-purple-50/50 hover:bg-purple-50 transition-colors cursor-pointer group">
                    <Statistic
                        title={<span className="text-purple-600/70 font-medium">跨科会诊</span>}
                        value={5}
                        prefix={<div className="w-8 h-8 flex items-center justify-center bg-purple-100/50 rounded-lg mr-2 group-hover:scale-110 transition-transform"><span className="text-purple-600 text-lg">⇄</span></div>}
                        valueStyle={{ color: '#9333ea', fontWeight: 600 }}
                    />
                </Card>
            </div>

            <style>{`
        .schedule-table .ant-table-thead > tr > th {
            background-color: #ffffff;
            border-bottom: 2px solid #f0f0f0;
            color: #475569;
        }
        .schedule-table .ant-table-tbody > tr > td {
            border-bottom: 1px dashed #f0f0f0;
        }
        .schedule-table .ant-table-tbody > tr:hover > td {
            background-color: #f8fafc !important;
        }
      `}</style>
        </div>
    );
};

export default AdminSchedulePage;
