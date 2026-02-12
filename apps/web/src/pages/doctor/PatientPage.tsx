import React, { useMemo, useState } from 'react';
import {
    Table, Button, Input, Space, Tag, Avatar, Tabs, Card,
    Dropdown, Drawer, Descriptions, List, Timeline, Badge
} from 'antd';
import type { TableProps } from 'antd';
import {
    SearchOutlined,
    FilterOutlined,
    MoreOutlined,
    FileTextOutlined,
    MessageOutlined,
    HistoryOutlined,
    MedicineBoxOutlined,
    ExperimentOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useDoctorAppointmentsByRange } from '../../hooks/useAppointment';
import { useAuthStore } from '../../store/useAuthStore';
import type { AppointmentDetailResponse } from '../../services/appointment';

dayjs.extend(relativeTime);

interface Patient {
    key: string;
    id: string;
    name: string;
    gender: '男' | '女';
    age: number;
    phone: string;
    lastVisit: string;
    diagnosis: string;
    status: 'treatment' | 'recovered' | 'observation';
}

const mapAppointmentStatusToPatientStatus = (
    statusCode: AppointmentDetailResponse['statusCode']
): Patient['status'] => {
    if (statusCode === 3) return 'recovered';
    if (statusCode === 2 || statusCode === 1) return 'treatment';
    return 'observation';
};

const DoctorPatientPage: React.FC = () => {
    const user = useAuthStore((state) => state.user);
    const doctorId = Number(user?.id ?? 0);
    const queryStartDate = dayjs().subtract(180, 'day').format('YYYY-MM-DD');
    const queryEndDate = dayjs().format('YYYY-MM-DD');

    const appointmentsQuery = useDoctorAppointmentsByRange(doctorId, {
        startDate: queryStartDate,
        endDate: queryEndDate,
    });

    const [searchText, setSearchText] = useState('');
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [currentPatient, setCurrentPatient] = useState<Patient | null>(null);

    const patientList = useMemo<Patient[]>(() => {
        const appointments = appointmentsQuery.data?.data ?? [];
        const map = new Map<number, AppointmentDetailResponse>();

        appointments.forEach((item) => {
            const existing = map.get(item.patientId);
            if (!existing) {
                map.set(item.patientId, item);
                return;
            }
            const existingDateTime = dayjs(`${existing.apptDate} ${existing.apptTime || '00:00'}`);
            const currentDateTime = dayjs(`${item.apptDate} ${item.apptTime || '00:00'}`);
            if (currentDateTime.isAfter(existingDateTime)) {
                map.set(item.patientId, item);
            }
        });

        return Array.from(map.values()).map((item) => ({
            key: String(item.patientId),
            id: `P${String(item.patientId).padStart(5, '0')}`,
            name: item.patientName || `患者${item.patientId}`,
            gender: '男',
            age: 0,
            phone: '--',
            lastVisit: item.apptDate,
            diagnosis: item.chiefComplaint || item.statusDesc || '暂无诊断信息',
            status: mapAppointmentStatusToPatientStatus(item.statusCode),
        }));
    }, [appointmentsQuery.data?.data]);

    const filteredPatients = useMemo(() => {
        const keyword = searchText.trim();
        if (!keyword) return patientList;
        return patientList.filter((item) =>
            item.name.includes(keyword) || item.id.includes(keyword) || item.phone.includes(keyword)
        );
    }, [patientList, searchText]);

    const showMedicalRecord = (record: Patient) => {
        setCurrentPatient(record);
        setDrawerOpen(true);
    };

    const columns: TableProps<Patient>['columns'] = [
        {
            title: '基本信息',
            key: 'name',
            width: 200,
            render: (_, record) => (
                <div className="flex items-center gap-3">
                    <Avatar style={{ backgroundColor: record.gender === '男' ? '#1677ff' : '#eb2f96' }}>{record.name[0]}</Avatar>
                    <div>
                        <div className="font-medium">{record.name}</div>
                        <div className="text-xs text-gray-400">{record.gender} | {record.age}岁</div>
                    </div>
                </div>
            ),
        },
        {
            title: '病历号',
            dataIndex: 'id',
            key: 'id',
        },
        {
            title: '联系电话',
            dataIndex: 'phone',
            key: 'phone',
        },
        {
            title: '最近就诊',
            dataIndex: 'lastVisit',
            key: 'lastVisit',
            render: (date) => (
                <span>
                    {date} <span className="text-xs text-gray-400">({dayjs(date).fromNow()})</span>
                </span>
            ),
        },
        {
            title: '主要诊断',
            dataIndex: 'diagnosis',
            key: 'diagnosis',
            render: (text) => <Tag>{text}</Tag>,
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                const map = {
                    treatment: { color: 'processing', text: '治疗中' },
                    recovered: { color: 'success', text: '已康复' },
                    observation: { color: 'warning', text: '观察期' },
                };
                const { color, text } = map[status as keyof typeof map];
                return <Tag color={color}>{text}</Tag>;
            }
        },
        {
            title: '操作',
            key: 'action',
            render: (_, record) => (
                <Space>
                    <Button type="link" size="small" icon={<FileTextOutlined />} onClick={() => showMedicalRecord(record)}>病历</Button>
                    <Dropdown menu={{
                        items: [
                            { key: 'msg', label: '发起消息', icon: <MessageOutlined /> },
                            { key: 'history', label: '就诊记录', icon: <HistoryOutlined /> },
                        ]
                    }}>
                        <Button type="text" icon={<MoreOutlined />} />
                    </Dropdown>
                </Space>
            ),
        },
    ];

    // Mock Medical Record Content
    const MedicalRecordContent = () => (
        <div className="space-y-6">
            {/* Header Info */}
            <div className="flex items-start justify-between bg-blue-50 p-4 rounded-lg border border-blue-100">
                <div className="flex gap-4">
                    <Avatar size={64} style={{ backgroundColor: currentPatient?.gender === '男' ? '#1677ff' : '#eb2f96' }}>
                        {currentPatient?.name[0]}
                    </Avatar>
                    <div>
                        <h3 className="text-lg font-bold text-blue-900 m-0">{currentPatient?.name}</h3>
                        <div className="text-blue-600 mt-1 space-x-2 text-sm">
                            <span>{currentPatient?.gender}</span>
                            <span>|</span>
                            <span>{currentPatient?.age}岁</span>
                            <span>|</span>
                            <span>{currentPatient?.id}</span>
                        </div>
                        <div className="mt-2 flex gap-2">
                            <Tag color="red">过敏史: 青霉素</Tag>
                            <Tag color="orange">高血压</Tag>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <Button type="primary" size="small">编辑档案</Button>
                </div>
            </div>

            <Tabs
                defaultActiveKey="current"
                items={[
                    {
                        key: 'current',
                        label: '本次就诊 (2023-12-10)',
                        children: (
                            <div className="space-y-4">
                                <Card title="问诊记录" size="small" className="shadow-sm border-gray-200" extra={<Tag color="blue">初诊</Tag>}>
                                    <Descriptions column={1} size="small" labelStyle={{ width: '80px', color: '#999' }}>
                                        <Descriptions.Item label="主诉">
                                            {currentPatient?.name === '张伟' ? '反复头晕、头痛伴心悸3天。' : '咳嗽、咳痰伴发热2天，体温最高38.5℃。'}
                                        </Descriptions.Item>
                                        <Descriptions.Item label="现病史">
                                            患者于3天前无明显诱因出现头晕、头痛，以双侧颞部胀痛为主，伴心悸、胸闷，无恶心呕吐，无视物旋转。
                                        </Descriptions.Item>
                                        <Descriptions.Item label="查体">
                                            BP 160/100mmHg，心率 92次的/分，律齐，双肺呼吸音清，未闻及干湿性啰音。
                                        </Descriptions.Item>
                                        <Descriptions.Item label="初步诊断">
                                            <span className="font-bold text-red-500">{currentPatient?.diagnosis}</span>
                                        </Descriptions.Item>
                                    </Descriptions>
                                </Card>

                                <Card title={<Space><MedicineBoxOutlined />医嘱与处方</Space>} size="small" className="shadow-sm border-gray-200">
                                    <List
                                        size="small"
                                        dataSource={[
                                            { name: '硝苯地平控释片', spec: '30mg x 7片', usage: '口服，每日1次，每次1片' },
                                            { name: '厄贝沙坦片', spec: '150mg x 7片', usage: '口服，每日1次，每次1片' }
                                        ]}
                                        renderItem={(item) => (
                                            <List.Item>
                                                <List.Item.Meta
                                                    avatar={<Avatar size="small" style={{ backgroundColor: '#52c41a' }}>Rx</Avatar>}
                                                    title={<span className="font-medium">{item.name} <span className="text-gray-400 font-normal">({item.spec})</span></span>}
                                                    description={<span className="text-xs text-orange-500">{item.usage}</span>}
                                                />
                                            </List.Item>
                                        )}
                                    />
                                    <div className="mt-4 p-3 bg-gray-50 text-sm text-gray-600 rounded">
                                        <b>处置意见：</b> 建议低盐低脂饮食，监测血压，一周后复诊。
                                    </div>
                                </Card>
                            </div>
                        )
                    },
                    {
                        key: 'history',
                        label: '历史就诊',
                        children: (
                            <div className="px-4">
                                <Timeline
                                    items={[
                                        {
                                            color: 'green',
                                            children: (
                                                <>
                                                    <div className="font-bold">2023-12-10 (本次)</div>
                                                    <div>心血管内科 - 主任医师 Dr.Smith</div>
                                                    <div className="text-gray-500 text-xs">诊断：{currentPatient?.diagnosis}</div>
                                                </>
                                            ),
                                        },
                                        {
                                            color: 'gray',
                                            children: (
                                                <>
                                                    <div className="font-bold text-gray-600">2023-05-20</div>
                                                    <div>全科门诊 - 住院医师 王五</div>
                                                    <div className="text-gray-500 text-xs">诊断：急性胃肠炎</div>
                                                </>
                                            ),
                                        },
                                        {
                                            color: 'gray',
                                            children: (
                                                <>
                                                    <div className="font-bold text-gray-600">2022-11-11</div>
                                                    <div>体检中心</div>
                                                    <div className="text-gray-500 text-xs">年度健康体检</div>
                                                </>
                                            ),
                                        },
                                    ]}
                                />
                            </div>
                        )
                    },
                    {
                        key: 'exam',
                        label: '检查报告',
                        children: (
                            <Card size="small" className="border-gray-200">
                                <List
                                    dataSource={[
                                        { name: '血常规 (五分类)', date: '2023-12-10 09:30', status: '已出', result: '异常' },
                                        { name: '心电图 (12导联)', date: '2023-12-10 10:15', status: '已出', result: '正常' },
                                        { name: '心脏彩超', date: '2023-12-10', status: '进行中', result: '-' },
                                    ]}
                                    renderItem={item => (
                                        <List.Item actions={[<Button type="link" size="small">查看</Button>]}>
                                            <List.Item.Meta
                                                avatar={<ExperimentOutlined style={{ fontSize: 20, color: '#1890ff' }} />}
                                                title={item.name}
                                                description={
                                                    <Space size="small">
                                                        <span className="text-xs text-gray-400">{item.date}</span>
                                                        {item.result === '异常' ? <Badge status="error" text="异常" /> : <Badge status="success" text="正常" />}
                                                    </Space>
                                                }
                                            />
                                        </List.Item>
                                    )}
                                />
                            </Card>
                        )
                    }
                ]}
            />
        </div>
    );

    return (
        <div className="space-y-4">
            <Card bordered={false} className="shadow-sm">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-2">我的患者</h3>
                        <div className="flex gap-2">
                            <Input
                                placeholder="搜索姓名/病历号/手机号"
                                prefix={<SearchOutlined className="text-gray-400" />}
                                className="max-w-md"
                                value={searchText}
                                onChange={e => setSearchText(e.target.value)}
                            />
                            <Button icon={<FilterOutlined />}>筛选</Button>
                        </div>
                    </div>
                    <div className="flex items-end">
                        <Tabs
                            defaultActiveKey="all"
                            items={[
                                { label: '全部', key: 'all' },
                                { label: '重点关注', key: 'starred' },
                                { label: '近期就诊', key: 'recent' },
                            ]}
                            className="w-full md:w-auto"
                        />
                    </div>
                </div>
            </Card>

            <Card bordered={false} className="shadow-sm">
                <Table
                    columns={columns}
                    dataSource={filteredPatients}
                    pagination={{ pageSize: 10 }}
                    rowSelection={{}}
                    loading={appointmentsQuery.isLoading}
                />
            </Card>

            <Drawer
                title="电子病历详情 (EMR)"
                placement="right"
                width={640}
                onClose={() => setDrawerOpen(false)}
                open={drawerOpen}
                extra={
                    <Space>
                        <Button onClick={() => setDrawerOpen(false)}>关闭</Button>
                        <Button type="primary">打印病历</Button>
                    </Space>
                }
            >
                {currentPatient && <MedicalRecordContent />}
            </Drawer>
        </div>
    );
};

export default DoctorPatientPage;
