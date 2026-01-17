import React from 'react';
import { Row, Col, Card, Statistic, List, Avatar, Tag, Button, Timeline, Progress, Tooltip, Space } from 'antd';
import {
    UserOutlined,
    ClockCircleOutlined,
    MessageOutlined,
    CalendarOutlined,
    PlayCircleOutlined,
    FileSearchOutlined,
    ReadOutlined,
    SettingOutlined,
    SyncOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router';

const DoctorDashboardPage: React.FC = () => {
    const navigate = useNavigate();

    // 模拟今日待办数据
    const todos = [
        { title: '待接诊患者', count: 5, color: '#1890ff', icon: <UserOutlined /> },
        { title: '预约确认', count: 3, color: '#faad14', icon: <CalendarOutlined /> },
        { title: '未读咨询', count: 12, color: '#52c41a', icon: <MessageOutlined /> },
        { title: '即将到期', count: 1, color: '#f5222d', icon: <ClockCircleOutlined /> },
    ];

    // 模拟候诊列表
    const watingPatients = [
        { name: '王晓明', gender: '男', age: 28, time: '09:30', status: 'wating', type: '初诊' },
        { name: '李淑芬', gender: '女', age: 56, time: '10:00', status: 'wating', type: '复诊' },
        { name: '张伟', gender: '男', age: 34, time: '10:30', status: 'consulting', type: '初诊' },
        { name: '刘洋', gender: '女', age: 25, time: '11:00', status: 'pending', type: '复诊' },
    ];

    const getStatusTag = (status: string) => {
        switch (status) {
            case 'consulting': return <Tag color="processing" icon={<SyncOutlined spin />}>接诊中</Tag>;
            case 'wating': return <Tag color="warning">候诊中</Tag>;
            case 'pending': return <Tag color="default">待报道</Tag>;
            default: return <Tag>未知</Tag>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                <h2 className="text-2xl font-semibold text-gray-800 m-0">早安，Dr. Smith，祝您今天工作愉快！</h2>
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
                    <Card title="今日候诊列表" className="shadow-sm border-gray-100" extra={<Button type="link">查看全部</Button>}>
                        <List
                            itemLayout="horizontal"
                            dataSource={watingPatients}
                            renderItem={(item) => (
                                <List.Item
                                    actions={[
                                        <Button type={item.status === 'consulting' ? 'default' : 'primary'} size="small">
                                            {item.status === 'consulting' ? '接诊中' : '呼叫'}
                                        </Button>
                                    ]}
                                >
                                    <List.Item.Meta
                                        avatar={
                                            <Avatar
                                                style={{ backgroundColor: item.gender === '男' ? '#1890ff' : '#eb2f96' }}
                                                icon={<UserOutlined />}
                                            />
                                        }
                                        title={
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold">{item.name}</span>
                                                <Tag color={item.type === '初诊' ? 'blue' : 'green'}>{item.type}</Tag>
                                                {item.status === 'consulting' && <Tag color="processing">接诊中</Tag>}
                                            </div>
                                        }
                                        description={
                                            <div className="text-gray-400 text-xs">
                                                {item.gender} | {item.age}岁 | 预约时间：{item.time}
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

            {/* 右侧：日程与公告 */}
            <Col xs={24} lg={8}>
                <Card title="今日日程" className="shadow-sm border-gray-100 mb-4">
                    <Timeline
                        items={[
                            {
                                color: 'blue',
                                children: (
                                    <>
                                        <div className="font-bold">08:00 - 10:00</div>
                                        <div>门诊坐诊 (诊室 302)</div>
                                    </>
                                ),
                            },
                            {
                                color: 'green',
                                children: (
                                    <>
                                        <div className="font-bold">10:30 - 11:30</div>
                                        <div>科室例会</div>
                                    </>
                                ),
                            },
                            {
                                color: 'gray',
                                children: (
                                    <>
                                        <div className="font-bold">14:00 - 17:00</div>
                                        <div>在线问诊时段</div>
                                    </>
                                ),
                            },
                        ]}
                    />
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
        </div >
    );
};

export default DoctorDashboardPage;
