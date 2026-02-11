import React, { useState } from 'react';
import {
    Table, Button, Input, Space, Tag, Avatar, Select, Drawer, Form,
    Row, Col, message, Badge, Tooltip, DatePicker, Dropdown, Tabs, Rate, List, Calendar,
    Descriptions, Card
} from 'antd';
import type { TableProps } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    StopOutlined,
    SearchOutlined,
    UserOutlined,
    FilterOutlined,
    MoreOutlined,
    CheckCircleOutlined,
    SyncOutlined,
    ScheduleOutlined,
    InfoCircleOutlined,
    StarOutlined,
    FileTextOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';

interface Doctor {
    key: string;
    id: string;
    name: string;
    title: string;
    department: string;
    specialty: string;
    phone: string;
    status: 'active' | 'leave' | 'inactive';
    joinDate: string;
}

const initialDoctors: Doctor[] = [
    {
        key: '1',
        id: 'DOC001',
        name: '张三',
        title: '主任医师',
        department: '心血管内科',
        specialty: '冠心病、高血压',
        phone: '13800138000',
        status: 'active',
        joinDate: '2010-05-12'
    },
    {
        key: '2',
        id: 'DOC002',
        name: '李四',
        title: '副主任医师',
        department: '神经外科',
        specialty: '脑血管病',
        phone: '13900139000',
        status: 'leave',
        joinDate: '2015-08-20'
    },
    {
        key: '3',
        id: 'DOC003',
        name: '王五',
        title: '主治医师',
        department: '儿科',
        specialty: '小儿呼吸道感染',
        phone: '13700137000',
        status: 'active',
        joinDate: '2018-03-15'
    },
    {
        key: '4',
        id: 'DOC004',
        name: '赵六',
        title: '住院医师',
        department: '急诊科',
        specialty: '急性创伤',
        phone: '13600136000',
        status: 'active',
        joinDate: '2021-07-01'
    },
];

const DoctorPage: React.FC = () => {
    const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [detailVisible, setDetailVisible] = useState(false);
    const [currentDoctor, setCurrentDoctor] = useState<Doctor | null>(null);
    const [form] = Form.useForm();
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

    const handleAdd = () => {
        form.resetFields();
        setIsDrawerOpen(true);
    };

    const handleViewDetail = (record: Doctor) => {
        setCurrentDoctor(record);
        setDetailVisible(true);
    };

    const drawerFooter = (
        <div className="flex justify-end gap-3 px-4 py-3 border-t bg-gray-50">
            <Button onClick={() => setIsDrawerOpen(false)}>取消</Button>
            <Button type="primary" onClick={() => {
                form.validateFields().then(values => {
                    const newDoc = {
                        ...values,
                        key: Date.now().toString(),
                        id: `DOC${Math.floor(Math.random() * 1000)}`,
                        joinDate: values.joinDate?.format('YYYY-MM-DD') || dayjs().format('YYYY-MM-DD'),
                        status: 'active'
                    };
                    setDoctors([...doctors, newDoc]);
                    message.success('医生录入成功');
                    setIsDrawerOpen(false);
                });
            }}>提交</Button>
        </div>
    );

    // Render doctor detail content
    const DoctorDetailContent = ({ doctor }: { doctor: Doctor }) => (
        <Tabs
            defaultActiveKey="1"
            items={[
                {
                    key: '1',
                    label: '基本信息',
                    children: (
                        <div className="py-2">
                            <Descriptions bordered column={1}>
                                <Descriptions.Item label="姓名">{doctor.name}</Descriptions.Item>
                                <Descriptions.Item label="工号">{doctor.id}</Descriptions.Item>
                                <Descriptions.Item label="职称">{doctor.title}</Descriptions.Item>
                                <Descriptions.Item label="科室">{doctor.department}</Descriptions.Item>
                                <Descriptions.Item label="联系电话">{doctor.phone}</Descriptions.Item>
                                <Descriptions.Item label="入职时间">{doctor.joinDate}</Descriptions.Item>
                                <Descriptions.Item label="状态">
                                    <Badge status="success" text="在职" />
                                </Descriptions.Item>
                            </Descriptions>
                        </div>
                    )
                },
                {
                    key: '2',
                    label: '资质证书',
                    children: (
                        <div className="py-2">
                            <div className="grid grid-cols-2 gap-4">
                                <Card size="small" title="医师资格证" cover={<div className="h-32 bg-gray-100 flex items-center justify-center text-gray-400"><FileTextOutlined style={{ fontSize: 24 }} /></div>}>
                                    <div className="flex justify-between items-center text-xs text-gray-500">
                                        <span>编号: 201234567890</span>
                                        <Tag color="green">已核验</Tag>
                                    </div>
                                </Card>
                                <Card size="small" title="医师执业证" cover={<div className="h-32 bg-gray-100 flex items-center justify-center text-gray-400"><FileTextOutlined style={{ fontSize: 24 }} /></div>}>
                                    <div className="flex justify-between items-center text-xs text-gray-500">
                                        <span>编号: 110123456789</span>
                                        <Tag color="green">已核验</Tag>
                                    </div>
                                </Card>
                                <Card size="small" className="border-dashed flex items-center justify-center h-full min-h-[180px] cursor-pointer hover:border-blue-500 transition-colors">
                                    <div className="text-center text-gray-400">
                                        <PlusOutlined style={{ fontSize: 20 }} />
                                        <div className="mt-2">上传新证书</div>
                                    </div>
                                </Card>
                            </div>
                        </div>
                    )
                },
                {
                    key: '3',
                    label: '系统权限',
                    children: (
                        <div className="py-2">
                            <List
                                header={<div className="font-medium text-gray-700">已授权功能模块</div>}
                                bordered
                                dataSource={[
                                    '患者接诊 (查看/编辑)',
                                    '电子病历 (写入)',
                                    '处方开具 (需要二次审核)',
                                    '排班查询'
                                ]}
                                renderItem={(item) => (
                                    <List.Item>
                                        <Space>
                                            <CheckCircleOutlined className="text-green-500" />
                                            {item}
                                        </Space>
                                    </List.Item>
                                )}
                            />
                            <div className="mt-4 p-3 bg-orange-50 rounded text-orange-600 text-sm">
                                <InfoCircleOutlined className="mr-2" />
                                敏感权限变更需要管理员审批
                            </div>
                        </div>
                    )
                }
            ]}
        />
    );

    const columns: TableProps<Doctor>['columns'] = [
        {
            title: '医生信息',
            key: 'name',
            fixed: 'left',
            width: 200,
            render: (_, record) => (
                <div className="group cursor-pointer" onClick={() => handleViewDetail(record)}>
                    <Space>
                        <Avatar
                            icon={<UserOutlined />}
                            src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${record.id}`}
                            style={{ backgroundColor: '#f0f2f5' }}
                        />
                        <div>
                            <div className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors">{record.name}</div>
                            <div className="text-xs text-gray-400">工号: {record.id}</div>
                        </div>
                    </Space>
                </div>
            ),
        },
        {
            title: '职称',
            dataIndex: 'title',
            key: 'title',
            width: 120,
        },
        {
            title: '所属科室',
            dataIndex: 'department',
            key: 'department',
            width: 150,
            render: (text) => <Tag color="blue">{text}</Tag>,
        },
        {
            title: '擅长领域',
            dataIndex: 'specialty',
            key: 'specialty',
            ellipsis: {
                showTitle: false,
            },
            render: (spec) => (
                <Tooltip placement="topLeft" title={spec}>
                    {spec}
                </Tooltip>
            ),
        },
        {
            title: '联系方式',
            dataIndex: 'phone',
            key: 'phone',
            width: 150,
        },
        {
            title: '入职日期',
            dataIndex: 'joinDate',
            key: 'joinDate',
            width: 120,
            sorter: (a, b) => dayjs(a.joinDate).unix() - dayjs(b.joinDate).unix(),
        },
        {
            title: '状态',
            key: 'status',
            dataIndex: 'status',
            width: 100,
            render: (status: string) => {
                const config: Record<string, { color: string; text: string }> = {
                    active: { color: 'success', text: '在职' },
                    leave: { color: 'warning', text: '休假' },
                    inactive: { color: 'error', text: '离职' }
                };
                const { color, text } = config[status] || config.active;
                return <Badge status={color as any} text={text} />;
            },
        },
        {
            title: '操作',
            key: 'action',
            fixed: 'right',
            width: 120,
            render: (_, record) => (
                <Dropdown menu={{
                    items: [
                        { key: 'detail', label: '查看详情', icon: <InfoCircleOutlined />, onClick: () => handleViewDetail(record) },
                        { key: 'edit', label: '资质管理', icon: <FileTextOutlined />, onClick: () => handleViewDetail(record) },
                        { key: 'permission', label: '权限配置', icon: <StarOutlined />, onClick: () => handleViewDetail(record) },
                        { key: 'schedule', label: '排班管理', icon: <ScheduleOutlined /> },
                        { type: 'divider' },
                        { key: 'stop', label: '停用账号', icon: <StopOutlined />, danger: true },
                    ]
                }}>
                    <Button type="text" icon={<MoreOutlined />} />
                </Dropdown>
            ),
        },
    ];

    const onSelectChange = (newSelectedRowKeys: React.Key[]) => {
        setSelectedRowKeys(newSelectedRowKeys);
    };

    const rowSelection = {
        selectedRowKeys,
        onChange: onSelectChange,
    };

    return (
        <div className="space-y-4">
            {/* 筛选与操作栏 */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                    <div className="font-semibold text-lg">医生列表</div>
                    <Space>
                        <Button icon={<SyncOutlined />}>刷新</Button>
                        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>添加医生</Button>
                    </Space>
                </div>

                <div className="flex flex-wrap gap-3">
                    <Input prefix={<SearchOutlined className="text-gray-400" />} placeholder="搜索姓名/工号" className="w-48" />
                    <Select placeholder="选择科室" className="w-36" allowClear options={[
                        { label: '心血管内科', value: 'cv' },
                        { label: '神经外科', value: 'ns' },
                        { label: '儿科', value: 'ped' }
                    ]} />
                    <Select placeholder="选择职称" className="w-36" allowClear options={[
                        { label: '主任医师', value: 'chief' },
                        { label: '副主任医师', value: 'associate' },
                        { label: '主治医师', value: 'attending' }
                    ]} />
                    <Select placeholder="状态" className="w-32" allowClear options={[
                        { label: '在职', value: 'active' },
                        { label: '休假', value: 'leave' }
                    ]} />
                    <div className="flex-1"></div>
                    <Button icon={<FilterOutlined />}>高级筛选</Button>
                </div>
            </div>

            {/* 批量操作条 */}
            {selectedRowKeys.length > 0 && (
                <div className="bg-blue-50 border border-blue-100 p-3 rounded-lg flex items-center justify-between text-blue-800">
                    <span className="text-sm">已选择 <b>{selectedRowKeys.length}</b> 位医生</span>
                    <Space>
                        <Button size="small" type="link">批量排班</Button>
                        <Button size="small" type="link">导出数据</Button>
                        <Button size="small" type="link" danger>批量停用</Button>
                    </Space>
                </div>
            )}

            {/* 数据表格 */}
            <Table
                columns={columns}
                dataSource={doctors}
                rowSelection={rowSelection}
                pagination={{ total: 100, pageSize: 10, showSizeChanger: true, showQuickJumper: true }}
                scroll={{ x: 1200 }}
                className="bg-white rounded-lg shadow-sm overflow-hidden"
            />

            {/* 新增医生抽屉 */}
            <Drawer
                title="录入新医生"
                width={600}
                onClose={() => setIsDrawerOpen(false)}
                open={isDrawerOpen}
                footer={drawerFooter}
            >
                <Form form={form} layout="vertical">
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="name" label="姓名" rules={[{ required: true }]}>
                                <Input placeholder="请输入姓名" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="phone" label="手机号码" rules={[{ required: true }]}>
                                <Input placeholder="请输入手机号" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="department" label="所属科室" rules={[{ required: true }]}>
                                <Select placeholder="请选择科室">
                                    <Select.Option value="心血管内科">心血管内科</Select.Option>
                                    <Select.Option value="儿科">儿科</Select.Option>
                                    <Select.Option value="神经外科">神经外科</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="title" label="职称" rules={[{ required: true }]}>
                                <Select placeholder="请选择职称">
                                    <Select.Option value="主任医师">主任医师</Select.Option>
                                    <Select.Option value="副主任医师">副主任医师</Select.Option>
                                    <Select.Option value="主治医师">主治医师</Select.Option>
                                    <Select.Option value="住院医师">住院医师</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="role" label="系统角色" initialValue="doctor" help="科室主任拥有排班管理权限">
                                <Select>
                                    <Select.Option value="doctor">普通医生</Select.Option>
                                    <Select.Option value="dept_manager">科室主任</Select.Option>
                                    <Select.Option value="admin">管理员</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="qualification" label="执业证书编码" rules={[{ required: true, message: '请输入15位执业证书编码' }]}>
                                <Input placeholder="例如: 110110000001234" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="joinDate" label="入职日期">
                                <DatePicker className="w-full" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="specialty" label="擅长领域">
                        <Input.TextArea rows={4} placeholder="例如：擅长心脑血管疾病的诊断与治疗..." />
                    </Form.Item>
                    <Form.Item name="remark" label="备注">
                        <Input.TextArea rows={2} />
                    </Form.Item>
                </Form>
            </Drawer>

            {/* 医生详情抽屉 */}
            <Drawer
                title="医生档案"
                width={720}
                onClose={() => setDetailVisible(false)}
                open={detailVisible}
            >
                {currentDoctor && (
                    <div className="space-y-6">
                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                            <Avatar size={64} src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${currentDoctor.id}`} style={{ backgroundColor: '#1890ff' }} />
                            <div>
                                <h3 className="text-xl font-bold mb-1">{currentDoctor.name} <Tag color="blue">{currentDoctor.title}</Tag></h3>
                                <p className="text-gray-500 mb-0">{currentDoctor.department} | 工号: {currentDoctor.id}</p>
                            </div>
                            <div className="ml-auto text-right">
                                <div className="text-2xl font-bold text-blue-600">4.9</div>
                                <Rate disabled defaultValue={4.5} className="text-sm" />
                                <div className="text-xs text-gray-400">患者评分</div>
                            </div>
                        </div>

                        <Tabs items={[
                            {
                                key: '1',
                                label: '基本信息',
                                children: (
                                    <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                                        <div><label className="text-gray-500 block mb-1">手机号码</label>{currentDoctor.phone}</div>
                                        <div><label className="text-gray-500 block mb-1">入职时间</label>{currentDoctor.joinDate}</div>
                                        <div className="col-span-2"><label className="text-gray-500 block mb-1">擅长领域</label>{currentDoctor.specialty}</div>
                                        <div className="col-span-2"><label className="text-gray-500 block mb-1">个人简介</label>从事临床工作20余年，经验丰富，发表SCI论文10余篇。</div>
                                    </div>
                                )
                            },
                            {
                                key: '2',
                                label: '排班表',
                                children: (
                                    <List
                                        header={<div className="font-semibold">本周排班情况</div>}
                                        bordered
                                        dataSource={[
                                            '周一 上午 (门诊) 08:00 - 12:00',
                                            '周二 下午 (专家) 14:00 - 17:00',
                                            '周三 上午 (查房) 08:00 - 10:00',
                                            '周五 全天 (特需) 09:00 - 16:00'
                                        ]}
                                        renderItem={item => (
                                            <List.Item>
                                                <ScheduleOutlined className="mr-2 text-blue-500" /> {item}
                                            </List.Item>
                                        )}
                                    />
                                )
                            },
                            {
                                key: '3',
                                label: '患者评价',
                                children: (
                                    <List
                                        itemLayout="horizontal"
                                        dataSource={[
                                            { user: '匿名患者', desc: '医生态度很好，讲解非常耐心。', score: 5, date: '2023-11-01' },
                                            { user: '李**', desc: '医术高明，药到病除。', score: 5, date: '2023-10-25' },
                                            { user: '张**', desc: '排队时间太长了，但医生看病很仔细。', score: 4, date: '2023-10-10' },
                                        ]}
                                        renderItem={item => (
                                            <List.Item>
                                                <List.Item.Meta
                                                    avatar={<Avatar icon={<UserOutlined />} />}
                                                    title={
                                                        <div className="flex justify-between">
                                                            <span>{item.user}</span>
                                                            <span className="text-gray-400 text-xs">{item.date}</span>
                                                        </div>
                                                    }
                                                    description={
                                                        <div>
                                                            <Rate disabled defaultValue={item.score} className="text-xs mr-2" />
                                                            {item.desc}
                                                        </div>
                                                    }
                                                />
                                            </List.Item>
                                        )}
                                    />
                                )
                            }
                        ]} />
                    </div>
                )}
            </Drawer>
        </div>
    );
};

export default DoctorPage;
