import React, { useEffect, useState } from 'react';
import {
    Table, Button, Input, Space, Tag, Avatar, Select, Drawer, Form,
    Row, Col, message, Badge, Tooltip, DatePicker, Dropdown, Tabs,
    Checkbox, Spin
} from 'antd';
import type { BadgeProps, TableProps } from 'antd';
import {
    PlusOutlined,
    StopOutlined,
    SearchOutlined,
    UserOutlined,
    FilterOutlined,
    MoreOutlined,
    SyncOutlined,
    ScheduleOutlined,
    InfoCircleOutlined,
    StarOutlined,
    FileTextOutlined,
    SafetyCertificateOutlined,
    MedicineBoxOutlined,
    TeamOutlined,
    CrownOutlined,
    CheckCircleFilled
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useDoctorDetail, useDoctors, useUpdateDoctorStatus } from '../../hooks/useDoctor';
import { useAuthzRoles, useUpdateUserRoles, useUserRoles } from '../../hooks/useAuthz';
import type { DoctorResponse } from '../../services/doctor';

interface Doctor {
    key: string;
    doctorId: number;
    userId: number;
    id: string;
    name: string;
    title: string;
    department: string;
    specialty: string;
    phone: string;
    status: 'active' | 'leave' | 'inactive';
    joinDate: string;
}

// 渲染擅长领域的 Tag 或文本
const renderSpecialty = (text: string, limit?: number) => {
    if (!text || text === '-') return <span className="text-gray-400">-</span>;

    let tags: string[] = [];

    // 1. 尝试处理 JSON 数组字符串 (e.g., '["心血管", "高血压"]')
    // 或者清洗掉 [] " ' 等符号后分割
    try {
        if (text.trim().startsWith('[') && text.trim().endsWith(']')) {
            const parsed = JSON.parse(text);
            if (Array.isArray(parsed)) tags = parsed.map(String).filter(Boolean);
        }
    } catch {
        // ignore JSON parse error
    }

    // 2. 兜底处理：正则清洗 + 分隔符拆分
    // 这可以处理 "A,B" 或者 '["A"]' (如果JSON解析失败) 或者 "A"
    if (tags.length === 0) {
        const cleanText = text.replace(/[[\]"']/g, ''); // 去除 [] "'
        tags = cleanText.split(/[,，、]/).map(t => t.trim()).filter(Boolean);
    }

    // 3. 判断展示方式
    // 如果只有一个且很长 (> 15字)，视为描述性文本而非标签
    const isLongSentence = tags.length === 1 && tags[0].length > 15;

    if (tags.length > 0 && !isLongSentence) {
        const showTags = limit ? tags.slice(0, limit) : tags;
        const hasMore = limit && tags.length > limit;

        return (
            <div className="flex flex-wrap gap-1">
                {showTags.map((tag, idx) => <Tag key={`${tag}-${idx}`} color="geekblue" className="mr-0 text-xs">{tag}</Tag>)}
                {hasMore && (
                    <Tooltip title={tags.slice(limit).join('，')}>
                        <Tag className="mr-0 text-xs cursor-help">+{tags.length - limit}</Tag>
                    </Tooltip>
                )}
            </div>
        );
    }

    // 4. 纯文本展示 (长句情况，或者清洗后的纯文本)
    const content = tags.join('，') || text;

    if (limit) {
        return (
            <Tooltip title={content} placement="topLeft" overlayStyle={{ maxWidth: 300 }}>
                <div className="truncate text-gray-600">{content}</div>
            </Tooltip>
        );
    }

    return <div className="text-gray-700 leading-relaxed bg-gray-50 p-2 rounded border border-gray-100">{content}</div>;
};

const DoctorPage: React.FC = () => {
    const doctorListQuery = useDoctors({ pageNum: 1, pageSize: 1000 });
    const updateStatusMutation = useUpdateDoctorStatus();
    const authzRolesQuery = useAuthzRoles();
    const updateUserRolesMutation = useUpdateUserRoles();
    const roleOptions = (authzRolesQuery.data?.data ?? [])
        .filter((role) => !!role.roleCode)
        .map((role) => ({
            value: String(role.roleCode),
            label: role.roleName || role.roleCode,
        }));

    const doctors: Doctor[] = (doctorListQuery.data?.data?.list ?? []).map((item: DoctorResponse) => {
        const statusCode = Number(item.status ?? 1);
        const mappedStatus: Doctor['status'] = statusCode === 1 ? 'active' : 'inactive';
        return {
            key: String(item.doctorId ?? ''),
            doctorId: Number(item.doctorId ?? 0),
            userId: Number(item.userId ?? 0),
            id: String(item.doctorCode ?? `DOC${item.doctorId ?? ''}`),
            name: String(item.realName ?? item.username ?? `医生${item.doctorId ?? ''}`),
            title: String(item.title ?? '-'),
            department: String(item.departmentName ?? '-'),
            specialty: String(item.specialty ?? '-'),
            phone: String(item.phone ?? '-'),
            status: mappedStatus,
            joinDate: item.createdAt ? dayjs(String(item.createdAt)).format('YYYY-MM-DD') : '-',
        };
    });

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [detailVisible, setDetailVisible] = useState(false);
    const [permissionVisible, setPermissionVisible] = useState(false);
    const [permissionDoctor, setPermissionDoctor] = useState<Doctor | null>(null);
    const [currentDoctor, setCurrentDoctor] = useState<Doctor | null>(null);
    const [form] = Form.useForm();
    const [permissionForm] = Form.useForm<{ roleCodes: string[] }>();
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
    const userRolesQuery = useUserRoles(permissionDoctor?.userId);
    const doctorDetailQuery = useDoctorDetail(currentDoctor?.doctorId ?? 0);

    const handleAdd = () => {
        form.resetFields();
        setIsDrawerOpen(true);
    };

    const handleViewDetail = (record: Doctor) => {
        setCurrentDoctor(record);
        setDetailVisible(true);
    };

    const handlePermissionConfig = (record: Doctor) => {
        if (!record.userId) {
            message.warning('当前医生缺少 userId，无法配置权限');
            return;
        }
        setPermissionDoctor(record);
        setPermissionVisible(true);
    };

    useEffect(() => {
        if (!permissionVisible) {
            permissionForm.resetFields();
            return;
        }
        const roleCodes = userRolesQuery.data?.data?.roleCodes ?? [];
        permissionForm.setFieldsValue({ roleCodes });
    }, [permissionVisible, userRolesQuery.data, permissionForm]);

    useEffect(() => {
        if (!isDrawerOpen) {
            return;
        }
        const currentRole = form.getFieldValue('role');
        if (!currentRole && roleOptions.length > 0) {
            form.setFieldValue('role', roleOptions[0].value);
        }
    }, [isDrawerOpen, roleOptions, form]);

    const handleSubmitPermission = async () => {
        if (!permissionDoctor?.userId) {
            message.warning('当前医生缺少 userId，无法保存权限');
            return;
        }
        const values = await permissionForm.validateFields();
        await updateUserRolesMutation.mutateAsync({
            userId: permissionDoctor.userId,
            roleCodes: values.roleCodes ?? [],
        });
        message.success('权限更新成功');
        setPermissionVisible(false);
    };

    const drawerFooter = (
        <div className="flex justify-end gap-3 px-4 py-3 border-t bg-gray-50">
            <Button onClick={() => setIsDrawerOpen(false)}>取消</Button>
            <Button type="primary" onClick={() => {
                form.validateFields().then(() => {
                    message.info('医生创建接口已接入 services/hooks，当前页面录入表单缺少 userId/hospitalId/departmentId，待补全后可直接提交后端。');
                    setIsDrawerOpen(false);
                });
            }}>提交</Button>
        </div>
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
            width: 280,
            render: (spec) => renderSpecialty(spec, 3),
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
                const config: Record<string, { color: BadgeProps['status']; text: string }> = {
                    active: { color: 'success', text: '在职' },
                    leave: { color: 'warning', text: '休假' },
                    inactive: { color: 'error', text: '离职' }
                };
                const { color, text } = config[status] || config.active;
                return <Badge status={color} text={text} />;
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
                        { key: 'permission', label: '权限配置', icon: <StarOutlined />, onClick: () => handlePermissionConfig(record) },
                        { key: 'schedule', label: '排班管理', icon: <ScheduleOutlined /> },
                        { type: 'divider' },
                        {
                            key: 'stop',
                            label: '停用账号',
                            icon: <StopOutlined />,
                            danger: true,
                            onClick: async () => {
                                if (!record.doctorId) {
                                    message.warning('当前医生缺少 doctorId，无法执行停用');
                                    return;
                                }
                                await updateStatusMutation.mutateAsync({ doctorId: record.doctorId, status: 0 });
                                message.success('账号已停用');
                            }
                        },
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
                pagination={{
                    total: Number(doctorListQuery.data?.data?.total ?? doctors.length),
                    pageSize: Number(doctorListQuery.data?.data?.pageSize ?? 10),
                    showSizeChanger: true,
                    showQuickJumper: true,
                }}
                scroll={{ x: 1200 }}
                className="bg-white rounded-lg shadow-sm overflow-hidden"
                loading={doctorListQuery.isLoading || updateStatusMutation.isPending}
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
                            <Form.Item
                                name="role"
                                label="系统角色"
                                help="角色来源于权限接口（/api/v1/admin/authz/roles）"
                                rules={[{ required: true, message: '请选择系统角色' }]}
                            >
                                <Select
                                    placeholder="请选择系统角色"
                                    options={roleOptions}
                                    loading={authzRolesQuery.isLoading}
                                    notFoundContent={authzRolesQuery.isLoading ? '角色加载中...' : '暂无可用角色'}
                                />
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
                    <Form.Item name="specialty" label="擅长领域" help="多个关键词请用逗号(，)隔开，将自动以标签形式展示">
                        <Input.TextArea rows={4} placeholder="例如：高血压，冠心病，心律失常..." />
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
                        {doctorDetailQuery.isLoading ? (
                            <div className="py-24 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <Spin tip="正在加载医生详情..." size="large" />
                            </div>
                        ) : doctorDetailQuery.isError ? (
                            <div className="py-16 text-center bg-red-50 rounded-xl border border-red-100 text-red-500">
                                医生详情加载失败，请稍后重试
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                    <Avatar
                                        size={64}
                                        src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${doctorDetailQuery.data?.data?.doctorCode ?? currentDoctor.id}`}
                                        style={{ backgroundColor: '#1890ff' }}
                                    />
                                    <div>
                                        <h3 className="text-xl font-bold mb-1">
                                            {doctorDetailQuery.data?.data?.realName || doctorDetailQuery.data?.data?.username || currentDoctor.name}
                                            <Tag color="blue">{doctorDetailQuery.data?.data?.title || currentDoctor.title}</Tag>
                                        </h3>
                                        <p className="text-gray-500 mb-0">
                                            {doctorDetailQuery.data?.data?.departmentName || currentDoctor.department}
                                            {' | '}工号: {doctorDetailQuery.data?.data?.doctorCode || currentDoctor.id}
                                        </p>
                                    </div>
                                    <div className="ml-auto text-right">
                                        <Tag color={Number(doctorDetailQuery.data?.data?.status ?? 1) === 1 ? 'success' : 'error'} className="mr-0">
                                            {Number(doctorDetailQuery.data?.data?.status ?? 1) === 1 ? '启用中' : '已停用'}
                                        </Tag>
                                        <div className="text-xs text-gray-400 mt-2">用户ID: {doctorDetailQuery.data?.data?.userId ?? currentDoctor.userId}</div>
                                    </div>
                                </div>

                                <Tabs items={[
                                    {
                                        key: '1',
                                        label: '基本信息',
                                        children: (
                                            <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                                                <div><label className="text-gray-500 block mb-1">手机号码</label>{doctorDetailQuery.data?.data?.phone || currentDoctor.phone || '-'}</div>
                                                <div><label className="text-gray-500 block mb-1">入职时间</label>{doctorDetailQuery.data?.data?.createdAt ? dayjs(String(doctorDetailQuery.data.data.createdAt)).format('YYYY-MM-DD') : currentDoctor.joinDate}</div>
                                                <div><label className="text-gray-500 block mb-1">所属医院</label>{doctorDetailQuery.data?.data?.hospitalName || '-'}</div>
                                                <div><label className="text-gray-500 block mb-1">所属科室</label>{doctorDetailQuery.data?.data?.departmentName || currentDoctor.department || '-'}</div>
                                                <div className="col-span-2"><label className="text-gray-500 block mb-1">擅长领域</label>{renderSpecialty(doctorDetailQuery.data?.data?.specialty || currentDoctor.specialty || '-')}</div>
                                                <div className="col-span-2"><label className="text-gray-500 block mb-1">个人简介</label>{doctorDetailQuery.data?.data?.introduction || '暂无简介'}</div>
                                            </div>
                                        )
                                    },
                                    {
                                        key: '2',
                                        label: '执业信息',
                                        children: (
                                            <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                                                <div><label className="text-gray-500 block mb-1">执业证书编码</label>{doctorDetailQuery.data?.data?.licenseNumber || '-'}</div>
                                                <div><label className="text-gray-500 block mb-1">诊疗费</label>{doctorDetailQuery.data?.data?.consultationFee != null ? `¥${doctorDetailQuery.data.data.consultationFee}` : '-'}</div>
                                                <div><label className="text-gray-500 block mb-1">医生ID</label>{doctorDetailQuery.data?.data?.doctorId ?? currentDoctor.doctorId}</div>
                                                <div><label className="text-gray-500 block mb-1">用户ID</label>{doctorDetailQuery.data?.data?.userId ?? currentDoctor.userId}</div>
                                                <div><label className="text-gray-500 block mb-1">创建时间</label>{doctorDetailQuery.data?.data?.createdAt ? dayjs(String(doctorDetailQuery.data.data.createdAt)).format('YYYY-MM-DD HH:mm') : '-'}</div>
                                                <div><label className="text-gray-500 block mb-1">更新时间</label>{doctorDetailQuery.data?.data?.updatedAt ? dayjs(String(doctorDetailQuery.data.data.updatedAt)).format('YYYY-MM-DD HH:mm') : '-'}</div>
                                            </div>
                                        )
                                    }
                                ]} />
                            </>
                        )}
                    </div>
                )}
            </Drawer>

            <Drawer
                title={
                    <div className="flex items-center gap-2">
                        <StarOutlined />
                        <span>权限配置</span>
                    </div>
                }
                width={600}
                onClose={() => setPermissionVisible(false)}
                open={permissionVisible}
                maskClosable={false}
                destroyOnClose
                footer={(
                    <div className="flex justify-between items-center px-6 py-4 border-t bg-gray-50/50 backdrop-blur-sm">
                        <div className="text-gray-400 text-xs">
                            生效对象: {permissionDoctor?.name}
                        </div>
                        <div className="flex gap-3">
                            <Button onClick={() => setPermissionVisible(false)}>取消</Button>
                            <Button
                                type="primary"
                                loading={updateUserRolesMutation.isPending}
                                onClick={handleSubmitPermission}
                                className="bg-blue-600 shadow-md shadow-blue-200"
                            >
                                保存配置
                            </Button>
                        </div>
                    </div>
                )}
                styles={{ body: { padding: 0 } }}
            >
                {permissionDoctor && (
                    <div className="p-6 bg-linear-to-r from-blue-50 to-indigo-50 border-b border-blue-100 flex items-center gap-5">
                        <Avatar
                            size={64}
                            src={`https://api.dicebear.com/7.x/miniavs/svg?seed=${permissionDoctor.id}`}
                            className="border-4 border-white shadow-sm"
                            style={{ backgroundColor: '#1890ff' }}
                        />
                        <div>
                            <div className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-1">
                                {permissionDoctor.name}
                                <Tag color="blue" className="mr-0 font-normal px-2 rounded-full">{permissionDoctor.title}</Tag>
                            </div>
                            <div className="text-gray-500 text-sm flex items-center gap-3">
                                <span>{permissionDoctor.department}</span>
                                <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                <span className="font-mono text-gray-400">工号: {permissionDoctor.id}</span>
                                <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                <span className="font-mono text-gray-400">用户ID: {permissionDoctor.userId}</span>
                            </div>
                        </div>
                    </div>
                )}

                <div className="p-6">
                    <div className="mb-6">
                        <div className="text-base font-semibold text-gray-800 mb-2 flex items-center gap-2">
                            角色分配
                            <Tooltip title="不同的角色对应不同的系统操作权限，勾选即赋予相应权限">
                                <InfoCircleOutlined className="text-gray-400 text-sm font-normal cursor-help" />
                            </Tooltip>
                        </div>
                        <div className="text-gray-500 text-sm">
                            请为该医生勾选需要分配的系统角色，支持多选。保存后将立即生效。
                        </div>
                    </div>

                    {(userRolesQuery.isLoading || authzRolesQuery.isLoading) ? (
                        <div className="py-20 text-center bg-gray-50 rounded-xl border border-dashed border-gray-200">
                            <Spin tip="正在同步角色配置..." size="large" />
                        </div>
                    ) : (
                        <Form form={permissionForm} layout="vertical">
                            <Form.Item name="roleCodes" noStyle>
                                <Checkbox.Group className="w-full block">
                                    <div className="flex flex-col gap-3">
                                        {(authzRolesQuery.data?.data ?? []).map((role) => {
                                            let Icon = UserOutlined;
                                            let iconColor = "text-gray-400";
                                            let activeIconColor = "text-blue-500";
                                            const code = String(role.roleCode ?? '').toLowerCase();

                                            if (code.includes('admin') || code.includes('manage')) {
                                                Icon = CrownOutlined;
                                                iconColor = "text-amber-400";
                                                activeIconColor = "text-amber-500";
                                            } else if (code.includes('doctor') || code.includes('physician')) {
                                                Icon = MedicineBoxOutlined;
                                                iconColor = "text-blue-400";
                                                activeIconColor = "text-blue-500";
                                            } else if (code.includes('audit') || code.includes('security')) {
                                                Icon = SafetyCertificateOutlined;
                                                iconColor = "text-green-400";
                                                activeIconColor = "text-green-500";
                                            } else if (code.includes('nurse') || code.includes('assistant')) {
                                                Icon = TeamOutlined;
                                                iconColor = "text-purple-400";
                                                activeIconColor = "text-purple-500";
                                            }

                                            return (
                                                <Checkbox
                                                    key={role.roleCode}
                                                    value={role.roleCode}
                                                    className="group w-full flex! items-center [&>.ant-checkbox]:hidden [&>span:last-child]:w-full"
                                                >
                                                    <div className="w-full flex items-center px-4 py-3 border border-gray-100 rounded-xl bg-white hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer h-20 group-[.ant-checkbox-wrapper-checked]:ring-1 group-[.ant-checkbox-wrapper-checked]:ring-blue-500 group-[.ant-checkbox-wrapper-checked]:border-blue-500 group-[.ant-checkbox-wrapper-checked]:bg-blue-50/20">
                                                        {/* 左侧图标 */}
                                                        <div className={`w-12 h-12 shrink-0 rounded-lg bg-gray-50 flex items-center justify-center mr-4 group-[.ant-checkbox-wrapper-checked]:bg-white group-[.ant-checkbox-wrapper-checked]:shadow-sm transition-colors`}>
                                                            <Icon className={`text-2xl ${iconColor} group-[.ant-checkbox-wrapper-checked]:${activeIconColor}`} />
                                                        </div>

                                                        {/* 中间文字 - 增加 min-w-0 防止被长文本撑开 */}
                                                        <div className="flex-1 min-w-0 flex flex-col justify-center gap-0.5">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-bold text-gray-700 text-base truncate">{role.roleName || role.roleCode}</span>
                                                                {String(role.roleCode ?? '').toLowerCase().includes('admin') && <Tag color="gold" className="shrink-0 mr-0 text-[10px] px-1 leading-4 h-4 border-none">核心</Tag>}
                                                            </div>
                                                            <div className="text-gray-400 text-sm truncate" title={role.description}>{role.description || '暂无描述'}</div>
                                                        </div>

                                                        {/* 右侧选中状态 */}
                                                        <div className="ml-4 w-6 h-6 shrink-0 rounded-full border-2 border-gray-200 flex items-center justify-center group-[.ant-checkbox-wrapper-checked]:border-blue-500 group-[.ant-checkbox-wrapper-checked]:bg-blue-500 transition-all">
                                                            <CheckCircleFilled className="text-white text-sm opacity-0 group-[.ant-checkbox-wrapper-checked]:opacity-100 scale-50 group-[.ant-checkbox-wrapper-checked]:scale-100 transition-transform" />
                                                        </div>
                                                    </div>
                                                </Checkbox>
                                            );
                                        })}
                                    </div>
                                </Checkbox.Group>
                            </Form.Item>
                        </Form>
                    )}
                </div>
            </Drawer>
        </div>
    );
};

export default DoctorPage;
