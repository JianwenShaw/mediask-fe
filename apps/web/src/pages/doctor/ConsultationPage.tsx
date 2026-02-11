import React from 'react';
import {
    List, Avatar, Input, Button, Badge,
    Tag, Divider, Space, Tooltip, Modal, Typography
} from 'antd';
import {
    SendOutlined,
    PaperClipOutlined,
    PictureOutlined,
    SmileOutlined,
    MoreOutlined,
    UserOutlined,
    VideoCameraOutlined,
    FileTextOutlined,
    MedicineBoxOutlined,
    FileAddOutlined,
    ThunderboltOutlined,
    AudioOutlined,
    PhoneOutlined,
    ExpandOutlined,
    AudioMutedOutlined
} from '@ant-design/icons';

const { Text } = Typography;

const DoctorConsultationPage: React.FC = () => {
    // Video Call State
    const [videoVisible, setVideoVisible] = React.useState(false);

    // 模拟会话列表
    const conversations = [
        { id: 1, name: '李阿姨', content: '医生，我昨晚吃的药今天感觉胃不太舒服...', time: '10:30', unread: 2, avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=1' },
        { id: 2, name: '张先生', content: '好的，谢谢医生！', time: '昨天', unread: 0, avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=2' },
        { id: 3, name: '王小二', content: '[图片]', time: '昨天', unread: 0, avatar: 'https://api.dicebear.com/7.x/miniavs/svg?seed=3' },
    ];

    // 模拟当前聊天记录
    const chatHistory = [
        { id: 1, sender: 'user', content: '医生你好，我最近总是感觉胸闷，特别是上楼梯的时候。', time: '09:00' },
        { id: 2, sender: 'doctor', content: '你好，这种情况持续多久了？有没有伴随疼痛？', time: '09:02' },
        { id: 3, sender: 'user', content: '大概有一周了吧，有时候会有点刺痛。', time: '09:03' },
        { id: 4, sender: 'doctor', content: '建议您尽快来医院做一个心电图检查。', time: '09:05' },
    ];

    return (
        <div className="h-[calc(100vh-160px)] -m-6 bg-white overflow-hidden flex border-t border-gray-200">
            {/* 左侧会话列表 */}
            <div className="w-80 border-r border-gray-200 flex flex-col bg-gray-50">
                <div className="p-4 border-b border-gray-200 bg-white">
                    <Input.Search placeholder="搜索联系人/聊天记录" allowClear />
                </div>
                <div className="flex-1 overflow-y-auto">
                    <List
                        itemLayout="horizontal"
                        dataSource={conversations}
                        renderItem={(item) => (
                            <List.Item
                                className={`cursor-pointer hover:bg-white transition-colors px-4 py-3 !border-b-0 ${item.id === 1 ? 'bg-blue-50' : ''}`}
                            >
                                <List.Item.Meta
                                    avatar={
                                        <Badge count={item.unread} size="small">
                                            <Avatar src={item.avatar} size="large" />
                                        </Badge>
                                    }
                                    title={
                                        <div className="flex justify-between items-center">
                                            <span className="font-medium text-gray-800">{item.name}</span>
                                            <span className="text-xs text-gray-400 font-normal">{item.time}</span>
                                        </div>
                                    }
                                    description={
                                        <div className="truncate text-gray-500 text-sm">
                                            {item.content}
                                        </div>
                                    }
                                />
                            </List.Item>
                        )}
                    />
                </div>
            </div>

            {/* 右侧聊天窗口 */}
            <div className="flex-1 flex flex-col bg-white">
                {/* 聊天头部 */}
                <div className="h-16 border-b border-gray-200 flex items-center justify-between px-6 bg-white shadow-sm z-10">
                    <div className="flex items-center gap-3">
                        <span className="font-semibold text-lg text-gray-800">李阿姨</span>
                        <Tag color="blue">高血压复诊</Tag>
                    </div>
                    <Space>
                        <Button type="primary" danger shape="round" icon={<VideoCameraOutlined />} onClick={() => setVideoVisible(true)}>视频问诊</Button>
                        <Button icon={<FileTextOutlined />}>查看档案</Button>
                        <Button type="text" icon={<MoreOutlined />} />
                    </Space>
                </div>

                {/* Video Call Modal */}
                <Modal
                    open={videoVisible}
                    onCancel={() => setVideoVisible(false)}
                    footer={null}
                    width={800}
                    centered
                    closable={false}
                    bodyStyle={{ padding: 0, backgroundColor: '#000', borderRadius: '8px', overflow: 'hidden' }}
                >
                    <div className="relative h-[500px] flex flex-col">
                        {/* Remote Stream Mock */}
                        <div className="flex-1 bg-gray-900 relative flex items-center justify-center">
                            <img
                                src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80"
                                alt="Patient Video"
                                className="w-full h-full object-cover opacity-80"
                            />
                            <div className="absolute top-4 left-4 bg-black/50 px-3 py-1 rounded text-white text-sm flex items-center gap-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                00:12:45
                            </div>
                        </div>

                        {/* Local Stream Mock */}
                        <div className="absolute top-4 right-4 w-32 h-48 bg-gray-800 rounded-lg border-2 border-white/20 shadow-lg overflow-hidden">
                            <img
                                src="https://api.dicebear.com/7.x/avataaars/svg?seed=DrSmith"
                                className="w-full h-full object-cover bg-gray-700"
                            />
                        </div>

                        {/* Controls */}
                        <div className="h-20 bg-gray-900/90 flex items-center justify-center gap-6 absolute bottom-0 w-full backdrop-blur-sm">
                            <Button shape="circle" size="large" icon={<AudioMutedOutlined />} className="bg-gray-700 border-none text-white hover:bg-gray-600" />
                            <Button shape="circle" size="large" icon={<VideoCameraOutlined />} className="bg-gray-700 border-none text-white hover:bg-gray-600" />
                            <Button
                                shape="circle"
                                size="large"
                                icon={<PhoneOutlined rotate={135} />}
                                className="bg-red-600 border-none text-white hover:bg-red-700 scale-125 mx-4"
                                onClick={() => setVideoVisible(false)}
                            />
                            <Button shape="circle" size="large" icon={<FileAddOutlined />} className="bg-gray-700 border-none text-white hover:bg-gray-600" />
                            <Button shape="circle" size="large" icon={<ExpandOutlined />} className="bg-gray-700 border-none text-white hover:bg-gray-600" />
                        </div>
                    </div>
                </Modal>

                {/* 消息区域 */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
                    <div className="text-center">
                        <span className="text-xs text-gray-400 bg-gray-200 px-2 py-1 rounded-full">今天 09:00</span>
                    </div>

                    {chatHistory.map((msg) => (
                        <div key={msg.id} className={`flex ${msg.sender === 'doctor' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`flex max-w-[70%] ${msg.sender === 'doctor' ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
                                <Avatar
                                    size="small"
                                    icon={<UserOutlined />}
                                    src={msg.sender === 'doctor' ? 'https://api.dicebear.com/7.x/avataaars/svg?seed=DrSmith' : 'https://api.dicebear.com/7.x/miniavs/svg?seed=1'}
                                />
                                <div>
                                    <div
                                        className={`px-4 py-2 rounded-lg text-sm shadow-sm ${msg.sender === 'doctor'
                                            ? 'bg-blue-500 text-white rounded-tr-none'
                                            : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                                            }`}
                                    >
                                        {msg.content}
                                    </div>
                                    <div className={`text-xs text-gray-400 mt-1 ${msg.sender === 'doctor' ? 'text-right' : 'text-left'}`}>
                                        {msg.time}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* 输入区域 */}
                <div className="h-48 border-t border-gray-200 p-4 transition-all flex flex-col">
                    <div className="flex justify-between items-center mb-2">
                        <div className="flex gap-1 text-gray-500">
                            <Tooltip title="表情"><Button type="text" size="small" icon={<SmileOutlined />} /></Tooltip>
                            <Tooltip title="图片"><Button type="text" size="small" icon={<PictureOutlined />} /></Tooltip>
                            <Tooltip title="文件"><Button type="text" size="small" icon={<PaperClipOutlined />} /></Tooltip>
                            <Divider type="vertical" />
                            <Tooltip title="开具处方"><Button type="text" size="small" className="text-blue-600" icon={<MedicineBoxOutlined />}>处方</Button></Tooltip>
                            <Tooltip title="书写病历"><Button type="text" size="small" className="text-green-600" icon={<FileAddOutlined />}>病历</Button></Tooltip>
                            <Tooltip title="常用语"><Button type="text" size="small" className="text-orange-500" icon={<ThunderboltOutlined />}>常用</Button></Tooltip>
                        </div>
                    </div>
                    <Input.TextArea
                        placeholder="请输入消息... (Enter 发送)"
                        className="!border-none !shadow-none !bg-transparent !p-0 !resize-none !focus:shadow-none flex-1"
                        rows={3}
                        style={{ boxShadow: 'none' }}
                    />
                    <div className="flex justify-between items-center mt-2 border-t border-gray-100 pt-2">
                        <div className="text-xs text-gray-400">
                            <Tag color="cyan">AI 辅助输入已就绪</Tag>
                        </div>
                        <div className="flex items-center">
                            <span className="text-xs text-gray-400 mr-3 hidden sm:inline">按 Enter 发送</span>
                            <Button type="primary" icon={<SendOutlined />}>发送</Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* 极简右侧栏 - 可能放快速回复或患者摘要 */}
            <div className="w-64 border-l border-gray-200 bg-white p-4 hidden xl:block">
                <h4 className="font-medium text-gray-700 mb-3">快捷回复</h4>
                <div className="space-y-2">
                    {['请按时服药。', '注意休息，不要熬夜。', '最近有不舒服吗？', '建议您来医院复诊。'].map((text, idx) => (
                        <div key={idx} className="text-xs bg-gray-50 hover:bg-gray-100 p-2 rounded cursor-pointer text-gray-600 border border-gray-100">
                            {text}
                        </div>
                    ))}
                </div>

                <Divider className="my-4" />
                <h4 className="font-medium text-gray-700 mb-3">患者画像</h4>
                <div className="text-sm space-y-2 text-gray-600">
                    <div><b>姓名:</b> 李阿姨</div>
                    <div><b>年龄:</b> 56岁</div>
                    <div><b>诊断:</b> 高血压 II 期</div>
                    <div><b>过敏史:</b> 青霉素</div>
                </div>
            </div>
        </div>
    );
};

export default DoctorConsultationPage;
