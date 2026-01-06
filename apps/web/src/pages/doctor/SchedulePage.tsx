import React, { useState } from 'react';
import { Calendar, Badge, Card, Row, Col, List, Tag, Modal, Form, DatePicker, Button, Input, Divider } from 'antd';
import type { CalendarProps, BadgeProps } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { ClockCircleOutlined, EnvironmentOutlined } from '@ant-design/icons';

const DoctorSchedulePage: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());

    const getListData = (value: Dayjs): { type: BadgeProps['status']; content: string }[] => {
        let listData: { type: BadgeProps['status']; content: string }[] = [];
        const date = value.date();
        // 模拟数据
        if (date === 8) {
            listData = [
                { type: 'success', content: '普通门诊 (08:00-12:00)' },
                { type: 'warning', content: '专家门诊 (14:00-17:00)' },
            ];
        } else if (date === 10) {
            listData = [
                { type: 'error', content: '手术排期 (09:00-11:00)' },
            ];
        } else if (date === 15) {
            listData = [
                { type: 'success', content: '普通门诊 (All Day)' },
            ];
        }
        return listData;
    };

    const dateCellRender = (value: Dayjs) => {
        const listData = getListData(value);
        return (
            <ul className="list-none p-0 m-0">
                {listData.map((item, index) => (
                    <li key={index} className="mb-1">
                        <Badge status={item.type} text={item.content} className="whitespace-nowrap overflow-hidden text-ellipsis text-xs" />
                    </li>
                ))}
            </ul>
        );
    };

    const cellRender: CalendarProps<Dayjs>['cellRender'] = (current, info) => {
        if (info.type === 'date') return dateCellRender(current);
        return info.originNode;
    };

    const onSelect = (newValue: Dayjs) => {
        setSelectedDate(newValue);
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
                <h2 className="text-lg font-semibold m-0">我的排班表</h2>
                <Button type="primary" onClick={() => setIsModalOpen(true)}>申请调班</Button>
            </div>

            <Row gutter={16}>
                <Col xs={24} lg={18}>
                    <Card bordered={false} className="shadow-sm">
                        <Calendar
                            cellRender={cellRender}
                            onSelect={onSelect}
                            fullscreen={true}
                        />
                    </Card>
                </Col>
                <Col xs={24} lg={6}>
                    <Card title={`${selectedDate.format('YYYY-MM-DD')} 排班详情`} className="shadow-sm h-full">
                        <List
                            itemLayout="vertical"
                            dataSource={getListData(selectedDate)}
                            renderItem={(item) => (
                                <List.Item>
                                    <div className="flex gap-3">
                                        <Badge status={item.type} />
                                        <div>
                                            <div className="font-medium">{item.content}</div>
                                            <div className="text-gray-400 text-xs mt-1 flex items-center gap-1">
                                                <ClockCircleOutlined /> 4小时
                                                <Divider type="vertical" />
                                                <EnvironmentOutlined /> 诊室 302
                                            </div>
                                        </div>
                                    </div>
                                </List.Item>
                            )}
                            locale={{ emptyText: '今日无排班安排' }}
                        />
                        <div className="mt-8 pt-4 border-t border-gray-100">
                            <div className="text-sm font-medium mb-2">排班统计 (本月)</div>
                            <div className="flex flex-wrap gap-2">
                                <Tag color="blue">门诊: 12天</Tag>
                                <Tag color="orange">急诊: 2天</Tag>
                                <Tag color="green">手术: 4天</Tag>
                                <Tag color="default">休息: 8天</Tag>
                            </div>
                        </div>
                    </Card>
                </Col>
            </Row>

            <Modal title="申请调班" open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={() => setIsModalOpen(false)}>
                <Form layout="vertical">
                    <Form.Item label="原排班日期">
                        <DatePicker className="w-full" />
                    </Form.Item>
                    <Form.Item label="期望调整日期">
                        <DatePicker className="w-full" />
                    </Form.Item>
                    <Form.Item label="事由">
                        <Input.TextArea rows={3} placeholder="请输入调班原因" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default DoctorSchedulePage;
