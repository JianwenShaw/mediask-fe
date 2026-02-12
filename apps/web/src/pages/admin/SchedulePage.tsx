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
    Statistic,
    Modal,
    Form,
    Input,
    Checkbox,
    Radio,
    message,
    Row,
    Col
} from 'antd';
import {
    LeftOutlined,
    RightOutlined,
    CalendarOutlined,
    ExportOutlined,
    PlusOutlined,
    UserOutlined,
    PrinterOutlined,
    AppstoreAddOutlined,
    InfoCircleOutlined
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import { useSchedules, useAutoSchedule } from '../../hooks/useSchedule';
import {
    getPeriodLabel,
    getScheduleStatusColor,
    getScheduleStatusLabel,
    type PeriodCode,
    type ScheduleBase,
} from '../../services/schedule';

const PERIOD_STYLES: Record<PeriodCode, { label: string; time: string; bg: string; border: string; text: string }> = {
    1: { label: '上午', time: '08:00 - 12:00', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
    2: { label: '下午', time: '14:00 - 17:00', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
    3: { label: '晚上', time: '18:00 - 23:00', bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700' },
};

type ScheduleItem = Omit<ScheduleBase, 'periodCode'> & {
    periodCode?: PeriodCode;
    timePeriodDesc?: string;
    departmentId?: number;
    departmentName?: string;
    room?: string;
    doctorTitle?: string;
    doctorAvatar?: string;
};

dayjs.extend(isBetween);

const AdminSchedulePage: React.FC = () => {
    const [currentDate, setCurrentDate] = useState<Dayjs>(dayjs());
    const [selectedDept, setSelectedDept] = useState<number | 'all'>('all');
    const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
    const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
    const [batchForm] = Form.useForm();
    const autoSchedule = useAutoSchedule();

    const dateRange = useMemo(() => {
        const start = viewMode === 'week' ? currentDate.startOf('week') : currentDate.startOf('month');
        const end = viewMode === 'week' ? currentDate.endOf('week') : currentDate.endOf('month');
        return {
            startDate: start.format('YYYY-MM-DD'),
            endDate: end.format('YYYY-MM-DD'),
        };
    }, [currentDate, viewMode]);

    const scheduleQuery = useSchedules({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        departmentId: selectedDept === 'all' ? undefined : selectedDept,
        pageNum: 1,
        pageSize: 200,
    });

    const schedules = useMemo(
        () => (scheduleQuery.data?.data?.list ?? []) as unknown as ScheduleItem[],
        [scheduleQuery.data?.data?.list]
    );

    const doctors = useMemo(() => {
        const map = new Map<number, { id: number; name: string; title?: string; avatar?: string }>();
        schedules.forEach((item) => {
            if (!map.has(item.doctorId)) {
                map.set(item.doctorId, {
                    id: item.doctorId,
                    name: item.doctorName || `医生 ${item.doctorId}`,
                    title: item.doctorTitle,
                    avatar: item.doctorAvatar,
                });
            }
        });
        return Array.from(map.values());
    }, [schedules]);

    const departmentOptions = useMemo(() => {
        const map = new Map<number, string>();
        schedules.forEach((item) => {
            if (item.departmentId && item.departmentName) {
                map.set(item.departmentId, item.departmentName);
            }
        });
        const options: Array<{ label: string; value: number | 'all' }> = [
            { label: '全部科室', value: 'all' },
        ];
        map.forEach((label, value) => {
            options.push({ label, value });
        });
        return options;
    }, [schedules]);

    // Use Memo to optimize lookup O(1)
    const scheduleMap = useMemo(() => {
        const map: Record<number, Record<string, ScheduleItem[]>> = {};
        schedules.forEach(item => {
            if (!map[item.doctorId]) map[item.doctorId] = {};
            if (!map[item.doctorId][item.scheduleDate]) map[item.doctorId][item.scheduleDate] = [];
            map[item.doctorId][item.scheduleDate].push(item);
        });
        return map;
    }, [schedules]);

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
    const renderScheduleCell = (doctor: { id: number }, date: Dayjs) => {
        const dateStr = date.format('YYYY-MM-DD');
        const items = scheduleMap[doctor.id]?.[dateStr] || [];

        if (items.length === 0) {
            return (
                <div className="group h-full min-h-20 flex items-center justify-center rounded-lg transition-all cursor-pointer hover:bg-gray-50 border border-transparent hover:border-dashed hover:border-gray-300">
                    <PlusOutlined className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
            );
        }

        return (
            <div className="flex flex-col gap-2 min-h-20">
                {items.map(item => {
                    // 兼容后端可能只返回 timePeriodDesc 而没有 periodCode 的情况
                    let periodCode = item.periodCode;
                    if (!periodCode && item.timePeriodDesc) {
                        if (item.timePeriodDesc.includes('上')) periodCode = 1;
                        else if (item.timePeriodDesc.includes('下')) periodCode = 2;
                        else if (item.timePeriodDesc.includes('晚')) periodCode = 3;
                    }
                    // 如果仍然没有，默认为1（上午）以防崩溃，或不显示
                    const safePeriodCode = periodCode || 1;

                    const periodStyle = PERIOD_STYLES[safePeriodCode];
                    const periodLabel = item.periodDesc || item.timePeriodDesc || getPeriodLabel(safePeriodCode);
                    const statusLabel = item.statusDesc || getScheduleStatusLabel(item.statusCode);
                    const booked = Math.max(0, item.totalSlots - item.availableSlots);
                    return (
                        <div key={item.id} className={`
                    p-2.5 rounded-lg border shadow-sm cursor-pointer 
                    transition-all hover:shadow-md hover:-translate-y-0.5
                    ${periodStyle.bg} ${periodStyle.border} group
                `}>
                            <div className="flex justify-between items-start mb-1">
                                <span className={`font-semibold text-xs px-1.5 py-0.5 rounded bg-white/60 ${periodStyle.text}`}>
                                    {periodLabel}
                                </span>
                                <Tag color={getScheduleStatusColor(item.statusCode)} className="m-0">
                                    {statusLabel}
                                </Tag>
                            </div>
                            <div className={`text-xs font-medium mb-1 ${periodStyle.text} opacity-90`}>{periodStyle.time}</div>
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                                <div className="w-1 h-1 rounded-full bg-gray-400"></div>
                                号源 {item.availableSlots}/{item.totalSlots}
                                <span className="text-gray-400">(已约 {booked})</span>
                            </div>
                            {item.room && (
                                <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                    <div className="w-1 h-1 rounded-full bg-gray-400"></div>
                                    {item.room}
                                </div>
                            )}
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
            render: (_: unknown, record: { id: number; name: string; title?: string; avatar?: string }) => (
                <div className="flex items-center gap-3 pl-2">
                    <Avatar src={record.avatar} size={44} className="border-2 border-white shadow-sm">
                        {record.name?.slice(0, 1)}
                    </Avatar>
                    <div className="flex flex-col">
                        <span className="font-semibold text-gray-900 text-[15px]">{record.name}</span>
                        {record.title && (
                            <Tag bordered={false} className="m-0 mt-1 bg-gray-100 text-gray-500 text-xs px-2 w-fit">{record.title}</Tag>
                        )}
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
                render: (_: unknown, record: { id: number }) => renderScheduleCell(record, day),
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
                    <Button
                        type="primary"
                        size="large"
                        icon={<AppstoreAddOutlined />}
                        onClick={() => setIsBatchModalOpen(true)}
                        className="shadow-sm"
                    >
                        批量排班
                    </Button>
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
                            options={departmentOptions}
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
                            {Object.values(PERIOD_STYLES).map(type => (
                                <div key={type.label} className="flex items-center gap-2">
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
                    dataSource={doctors}
                    rowKey="id"
                    pagination={false}
                    scroll={{ x: 'max-content' }}
                    size="middle"
                    className="schedule-table"
                    sticky={{ offsetHeader: 0 }}
                    loading={scheduleQuery.isLoading}
                    locale={{ emptyText: scheduleQuery.isLoading ? '加载中...' : '暂无排班数据' }}
                />
            </Card>

            {/* 底部统计栏 */}
            {(() => {
                const weekStart = currentDate.startOf('week');
                const weekEnd = currentDate.endOf('week');
                const weeklySchedules = schedules.filter((item) =>
                    dayjs(item.scheduleDate).isBetween(weekStart, weekEnd, 'day', '[]')
                );
                const totalSchedules = weeklySchedules.length;
                const totalSlots = weeklySchedules.reduce((sum, item) => sum + item.totalSlots, 0);
                const openCount = weeklySchedules.filter((item) => item.statusCode === 1).length;
                const fullCount = weeklySchedules.filter((item) => item.statusCode === 2).length;
                const openRate = totalSchedules ? Math.round((openCount / totalSchedules) * 100) : 0;

                return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                        <Card bodyStyle={{ padding: '20px' }} className="border-0 shadow-sm bg-blue-50/50 hover:bg-blue-50 transition-colors cursor-pointer group">
                            <Statistic
                                title={<span className="text-blue-600/70 font-medium">本周排班场次</span>}
                                value={totalSchedules}
                                prefix={<UserOutlined className="p-2 bg-blue-100/50 rounded-lg text-blue-600 mr-2 group-hover:scale-110 transition-transform" />}
                                valueStyle={{ color: '#2563eb', fontWeight: 600 }}
                            />
                        </Card>
                        <Card bodyStyle={{ padding: '20px' }} className="border-0 shadow-sm bg-green-50/50 hover:bg-green-50 transition-colors cursor-pointer group">
                            <Statistic
                                title={<span className="text-green-600/70 font-medium">开放排班占比</span>}
                                value={openRate}
                                suffix="%"
                                prefix={<div className="w-8 h-8 flex items-center justify-center bg-green-100/50 rounded-lg mr-2 group-hover:scale-110 transition-transform"><span className="text-green-600 text-lg">★</span></div>}
                                valueStyle={{ color: '#16a34a', fontWeight: 600 }}
                            />
                        </Card>
                        <Card bodyStyle={{ padding: '20px' }} className="border-0 shadow-sm bg-orange-50/50 hover:bg-orange-50 transition-colors cursor-pointer group">
                            <Statistic
                                title={<span className="text-orange-600/70 font-medium">本周总号源</span>}
                                value={totalSlots}
                                prefix={<div className="w-8 h-8 flex items-center justify-center bg-orange-100/50 rounded-lg mr-2 group-hover:scale-110 transition-transform"><span className="text-orange-600 text-lg">!</span></div>}
                                valueStyle={{ color: '#ea580c', fontWeight: 600 }}
                            />
                        </Card>
                        <Card bodyStyle={{ padding: '20px' }} className="border-0 shadow-sm bg-purple-50/50 hover:bg-purple-50 transition-colors cursor-pointer group">
                            <Statistic
                                title={<span className="text-purple-600/70 font-medium">本周约满排班</span>}
                                value={fullCount}
                                prefix={<div className="w-8 h-8 flex items-center justify-center bg-purple-100/50 rounded-lg mr-2 group-hover:scale-110 transition-transform"><span className="text-purple-600 text-lg">⇄</span></div>}
                                valueStyle={{ color: '#9333ea', fontWeight: 600 }}
                            />
                        </Card>
                    </div>
                );
            })()}

            {/* 批量排班 Modal */}
            <Modal
                title={
                    <Space>
                        <AppstoreAddOutlined className="text-blue-600" />
                        <span>批量排班设置</span>
                    </Space>
                }
                open={isBatchModalOpen}
                onCancel={() => setIsBatchModalOpen(false)}
                onOk={() => {
                    batchForm.validateFields().then(async values => {
                        try {
                            const { dateRange, doctors, period, slots, repeat } = values;
                            const startDate = dateRange[0].format('YYYY-MM-DD');
                            const endDate = dateRange[1].format('YYYY-MM-DD');

                            // 确定工作日配置
                            let workDays: number[] = [1, 2, 3, 4, 5, 6, 7];
                            if (repeat === 'workdays') {
                                workDays = [1, 2, 3, 4, 5];
                            }

                            // 批量为每个医生调用自动排班接口
                            const promises = doctors.map((doctorId: number) => {
                                return autoSchedule.mutateAsync({
                                    doctorId,
                                    startDate,
                                    endDate,
                                    strategyName: 'periodic',
                                    workDays,
                                    timePeriodCodes: period.map((p: string) => Number(p) as PeriodCode),
                                    slotsPerPeriod: Number(slots),
                                    slotDurationMinutes: 15, // 默认 15 分钟，后续可做成配置项
                                    excludeHolidays: false
                                });
                            });

                            await Promise.all(promises);
                            message.success(`成功为 ${doctors.length} 位医生创建排班`);
                            setIsBatchModalOpen(false);
                            batchForm.resetFields();
                        } catch (error) {
                            console.error('Batch schedule error:', error);
                            // 错误信息通常由拦截器统一处理，这里可补充提示
                        }
                    });
                }}
                width={700}
                centered
            >
                <div className="bg-blue-50 p-4 rounded-lg mb-6 flex items-start gap-3 text-blue-800 text-sm">
                    <InfoCircleOutlined className="mt-0.5" />
                    <div>
                        批量排班功能可以快速为多名医生在指定时间段内生成统一规则的排班计划。
                        <div className="mt-1 text-blue-600/80">
                            注意：生成的排班如果与现有排班冲突，将会提示冲突详情。
                        </div>
                    </div>
                </div>

                <Form
                    form={batchForm}
                    layout="vertical"
                    initialValues={{
                        period: ['1', '2'],
                        slots: 30,
                        repeat: 'workdays'
                    }}
                >
                    <Row gutter={24}>
                        <Col span={12}>
                            <Form.Item
                                name="dateRange"
                                label="排班日期范围"
                                rules={[{ required: true, message: '请选择日期范围' }]}
                            >
                                <DatePicker.RangePicker className="w-full" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="repeat" label="重复规则">
                                <Radio.Group buttonStyle="solid">
                                    <Radio.Button value="daily">每天</Radio.Button>
                                    <Radio.Button value="workdays">工作日</Radio.Button>
                                    <Radio.Button value="custom">自定义</Radio.Button>
                                </Radio.Group>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        name="doctors"
                        label="选择医生"
                        rules={[{ required: true, message: '请至少选择一名医生' }]}
                    >
                        <Select
                            mode="multiple"
                            placeholder="请选择要排班的医生"
                            style={{ width: '100%' }}
                            maxTagCount="responsive"
                            options={doctors.map(d => ({ label: d.name, value: d.id }))}
                        />
                    </Form.Item>

                    <Row gutter={24}>
                        <Col span={24}>
                            <Form.Item name="period" label="出诊时段" rules={[{ required: true }]}>
                                <Checkbox.Group className="w-full">
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="p-3 border rounded-lg hover:border-blue-300 transition-colors cursor-pointer bg-blue-50/30">
                                            <Checkbox value="1">
                                                <span className="font-medium text-gray-700">上午</span>
                                                <div className="text-xs text-gray-400 mt-1">08:00 - 12:00</div>
                                            </Checkbox>
                                        </div>
                                        <div className="p-3 border rounded-lg hover:border-orange-300 transition-colors cursor-pointer bg-orange-50/30">
                                            <Checkbox value="2">
                                                <span className="font-medium text-gray-700">下午</span>
                                                <div className="text-xs text-gray-400 mt-1">14:00 - 17:00</div>
                                            </Checkbox>
                                        </div>
                                        <div className="p-3 border rounded-lg hover:border-purple-300 transition-colors cursor-pointer bg-purple-50/30">
                                            <Checkbox value="3">
                                                <span className="font-medium text-gray-700">晚上</span>
                                                <div className="text-xs text-gray-400 mt-1">18:00 - 23:00</div>
                                            </Checkbox>
                                        </div>
                                    </div>
                                </Checkbox.Group>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={24}>
                        <Col span={12}>
                            <Form.Item name="slots" label="默认号源数" rules={[{ required: true }]}>
                                <Input suffix="人次" type="number" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="room" label="默认诊室">
                                <Input placeholder="例如：门诊楼302室" />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>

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
