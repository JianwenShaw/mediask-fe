import React, { useState } from 'react';
import {
    Table, Button, Input, Space, Tag, Upload, Progress, Card,
    Typography, Modal, Drawer, Statistic, Tooltip,
    Badge, Descriptions, Steps, Divider, List, Tabs, Form, Select, Slider, Switch, Row, Col
} from 'antd';
import type { TableProps } from 'antd';
import {
    PlusOutlined, FilePdfOutlined, FileTextOutlined,
    DeleteOutlined, ReloadOutlined, InboxOutlined, FileWordOutlined,
    FileMarkdownOutlined, SearchOutlined, DatabaseOutlined,
    ThunderboltOutlined, CheckCircleOutlined, SyncOutlined,
    EyeOutlined, ExperimentOutlined, RobotOutlined
} from '@ant-design/icons';

const { Dragger } = Upload;
const { Paragraph, Title, Text } = Typography;

const RAGConfigPanel = () => {
    const [form] = Form.useForm();
    return (
        <div className="p-6 max-w-3xl">
            <Card title="检索生成 (RAG) 参数配置" bordered={false} className="shadow-sm">
                <Form
                    form={form}
                    layout="vertical"
                    initialValues={{
                        topK: 5,
                        threshold: 0.6,
                        model: 'gpt-3.5-turbo',
                        temperature: 0.7,
                        rerank: true
                    }}
                >
                    <Row gutter={24}>
                        <Col span={12}>
                            <Form.Item label="召回数量 (TopK)" name="topK" help="单次检索召回的文本片段数量">
                                <Slider min={1} max={20} marks={{ 1: '1', 5: '5', 10: '10', 20: '20' }} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="相似度阈值 (Threshold)" name="threshold" help="低于该相似度的片段将被过滤">
                                <Slider min={0} max={1} step={0.1} marks={{ 0: '0', 0.5: '0.5', 0.8: '0.8' }} />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Divider />

                    <Row gutter={24}>
                        <Col span={12}>
                            <Form.Item label="生成模型 (LLM)" name="model">
                                <Select options={[
                                    { label: 'GPT-3.5 Turbo', value: 'gpt-3.5-turbo' },
                                    { label: 'GPT-4', value: 'gpt-4' },
                                    { label: 'Claude 3 Opus', value: 'claude-3-opus' },
                                    { label: 'DeepSeek Chat', value: 'deepseek-chat' },
                                ]} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="随机性 (Temperature)" name="temperature">
                                <Slider min={0} max={1} step={0.1} />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item label="高级选项" className="mb-0">
                        <Space direction="vertical">
                            <Form.Item name="rerank" valuePropName="checked" noStyle>
                                <Switch checkedChildren="开启重排序 (Rerank)" unCheckedChildren="关闭重排序" />
                            </Form.Item>
                            <div className="text-xs text-gray-400">重排序可以显著显著提高检索结果的相关性，但会增加延迟。</div>
                        </Space>
                    </Form.Item>

                    <Divider />

                    <Form.Item label="系统提示词 (System Prompt)" name="prompt">
                        <Input.TextArea rows={4} placeholder="你是一个医疗助手..." defaultValue="你是一个专业的医疗AI助手。请基于提供的上下文回答用户的问题。如果上下文中没有答案，请明确告知用户。请勿编造事实。" />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit">保存配置</Button>
                        <Button style={{ marginLeft: 8 }}>重置默认</Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

// --- Interfaces ---
interface KnowledgeDoc {
    key: string;
    name: string;
    type: 'pdf' | 'md' | 'txt' | 'docx';
    size: string;
    uploadedAt: string;
    status: 'indexed' | 'embedding' | 'processing' | 'error';
    category: string;
    chunkCount: number;
    tokenCount: number;
}

interface ChunkPreview {
    id: string;
    content: string;
    score?: number; // Similarity score for search test
    token: number;
}

// --- Mock Data ---
const initialDocs: KnowledgeDoc[] = [
    {
        key: '1',
        name: '内科学_第9版_心血管章节.pdf',
        type: 'pdf',
        size: '15.4 MB',
        uploadedAt: '2023-11-01 10:00',
        status: 'indexed',
        category: '医学教材',
        chunkCount: 125,
        tokenCount: 45000
    },
    {
        key: '2',
        name: '高血压诊疗指南2024修订版.docx',
        type: 'docx',
        size: '2.1 MB',
        uploadedAt: '2023-11-05 14:20',
        status: 'embedding',
        category: '临床指南',
        chunkCount: 45,
        tokenCount: 12000
    },
    {
        key: '3',
        name: '阿司匹林用药禁忌说明.md',
        type: 'md',
        size: '12 KB',
        uploadedAt: '2023-11-06 09:15',
        status: 'indexed',
        category: '药品规范',
        chunkCount: 8,
        tokenCount: 1500
    },
];

const mockChunks: ChunkPreview[] = [
    { id: 'c-001', content: '高血压是指以体循环动脉血压（收缩压和/或舒张压）增高为主要特征（收缩压≥140毫米汞柱，舒张压≥90毫米汞柱），可伴有心、脑、肾等器官的功能或器质性损害的临床综合征。', token: 128 },
    { id: 'c-002', content: '高血压是最常见的慢性病，也是心脑血管病最主要的危险因素。正常人的血压随内外环境变化在一定范围内波动。', token: 86 },
    { id: 'c-003', content: '降压药物治疗：1. 利尿剂 2. β受体阻滞剂 3. 钙通道阻滞剂 4. 血管紧张素转换酶抑制剂...', token: 210 },
];

const KnowledgePage: React.FC = () => {
    const [activeCategory, setActiveCategory] = useState('all'); // Filter state
    const [documents] = useState<KnowledgeDoc[]>(initialDocs);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    // Categories
    const categories = [
        { key: 'all', label: '全部文档', count: documents.length },
        { key: '指南', label: '临床指南', count: documents.filter(d => d.category === '临床指南').length },
        { key: '教材', label: '医学教材', count: documents.filter(d => d.category === '医学教材').length },
        { key: '规范', label: '药品规范', count: documents.filter(d => d.category === '药品规范').length },
        { key: '其他', label: '未分类', count: 0 },
    ];

    // Drawer & Search States
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [currentDoc, setCurrentDoc] = useState<KnowledgeDoc | null>(null);

    const [testQuery, setTestQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchResults, setSearchResults] = useState<ChunkPreview[]>([]);

    // --- Handlers ---
    const handleTestSearch = () => {
        if (!testQuery) return;
        setIsSearching(true);
        // Mock network lag
        setTimeout(() => {
            setSearchResults(mockChunks.map(c => ({ ...c, score: Math.random() * 0.5 + 0.4 }))); // Random score 0.4-0.9
            setIsSearching(false);
        }, 800);
    };

    const getFileIcon = (type: string) => {
        switch (type) {
            case 'pdf': return <FilePdfOutlined className="text-red-500" />;
            case 'docx': return <FileWordOutlined className="text-blue-500" />;
            case 'md': return <FileMarkdownOutlined className="text-gray-800" />;
            default: return <FileTextOutlined className="text-gray-500" />;
        }
    };

    // --- Columns ---
    const columns: TableProps<KnowledgeDoc>['columns'] = [
        {
            title: '文档名称',
            dataIndex: 'name',
            key: 'name',
            render: (text, record) => (
                <Space>
                    <div className="text-2xl">{getFileIcon(record.type)}</div>
                    <div>
                        <div className="font-medium text-gray-800">{text}</div>
                        <div className="text-xs text-gray-400">ID: {record.key}</div>
                    </div>
                </Space>
            ),
        },
        {
            title: '分类',
            dataIndex: 'category',
            key: 'category',
            render: (tag) => <Tag>{tag}</Tag>,
        },
        {
            title: '审核状态', // Added audit status column
            key: 'audit',
            width: 120,
            render: (_, record) => (
                record.status === 'indexed'
                    ? <Badge status="success" text="已发布" />
                    : <Badge status="processing" text="审核中" />
            )
        },
        {
            title: '处理状态 / 进度',
            key: 'status',
            width: 250,
            render: (_, record) => (
                <div>
                    {record.status === 'indexed' && <Tag icon={<CheckCircleOutlined />} color="success">已完成索引</Tag>}
                    {record.status === 'embedding' && (
                        <div className="w-full">
                            <div className="flex justify-between text-xs mb-1 text-blue-600">
                                <span><SyncOutlined spin /> 向量化中...</span>
                                <span>75%</span>
                            </div>
                            <Progress percent={75} showInfo={false} size="small" />
                        </div>
                    )}
                    {record.status === 'processing' && <Tag color="processing">解析中</Tag>}
                </div>
            ),
        },
        {
            title: '切片/Token',
            key: 'stats',
            render: (_, record) => (
                <div className="text-xs">
                    <div><span className="text-gray-500">Chunks:</span> {record.chunkCount}</div>
                    <div><span className="text-gray-500">Tokens:</span> {record.tokenCount.toLocaleString()}</div>
                </div>
            ),
        },
        {
            title: '操作',
            key: 'action',
            render: (_, record) => (
                <Space>
                    <Tooltip title="查看切片详情">
                        <Button size="small" icon={<EyeOutlined />} onClick={() => {
                            setCurrentDoc(record);
                            setDrawerVisible(true);
                        }}>详情</Button>
                    </Tooltip>
                    <Button size="small" danger icon={<DeleteOutlined />} type="text" />
                </Space>
            ),
        },
    ];

    const [activeTab, setActiveTab] = useState('1');

    return (
        <div className="p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">医疗知识库管理</h1>
                    <p className="text-gray-500 text-sm mt-1">管理 RAG 系统的核心知识资产，监控索引构建状态。</p>
                </div>
                <Space>
                    <Button icon={<SyncOutlined />} onClick={() => message.success('索引状态已更新')}>刷新状态</Button>
                    <Button type="primary" icon={<InboxOutlined />} onClick={() => setIsUploadModalOpen(true)}>
                        上传新文档
                    </Button>
                </Space>
            </div>

            <Row gutter={24} className="flex-1">
                {/* Left Sidebar for Categories */}
                <Col span={5}>
                    <Card className="h-full shadow-sm" bodyStyle={{ padding: '12px' }} title="文档分类">
                        <List
                            dataSource={categories}
                            renderItem={item => (
                                <List.Item
                                    className={`cursor-pointer hover:bg-gray-50 rounded-lg px-3 transition-colors ${activeCategory === item.key ? 'bg-blue-50 text-blue-600 font-medium' : ''}`}
                                    onClick={() => setActiveCategory(item.key)}
                                >
                                    <div className="flex justify-between w-full">
                                        <span>{item.label}</span>
                                        <Tag bordered={false} className="m-0">{item.count}</Tag>
                                    </div>
                                </List.Item>
                            )}
                        />
                        <Divider style={{ margin: '12px 0' }} />
                        <div className="px-2">
                            <div className="text-xs text-gray-400 mb-2">管理工具</div>
                            <Button type="dashed" block size="small" icon={<PlusOutlined />}>新建分类</Button>
                            <Button type="text" block size="small" className="text-left mt-1" icon={<CheckCircleOutlined />}>审核列队 (3)</Button>
                        </div>
                    </Card>
                </Col>

                {/* Right Content */}
                <Col span={19}>
                    <Card
                        className="shadow-sm h-full flex flex-col"
                        bodyStyle={{ flex: 1, display: 'flex', flexDirection: 'column' }}
                    >
                        <Tabs
                            activeKey={activeTab}
                            onChange={setActiveTab}
                            items={[
                                { key: '1', label: <span><DatabaseOutlined /> 文档列表</span> },
                                { key: '2', label: <span><ExperimentOutlined /> 检索测试</span> },
                                { key: '3', label: <span><RobotOutlined /> 参数配置</span> },
                            ]}
                        />

                        {activeTab === '1' && (
                            <div className="animate-fade-in flex-1">
                                <Table
                                    columns={columns}
                                    dataSource={activeCategory === 'all' ? documents : documents.filter(d => d.category.includes(categories.find(c => c.key === activeCategory)?.label?.substring(0, 2) || ''))}
                                    rowKey="key"
                                    pagination={{ pageSize: 8 }}
                                />
                            </div>
                        )}

                        {activeTab === '2' && (
                            <div className="animate-fade-in max-w-4xl mx-auto w-full py-8">
                                <div className="mb-8 text-center">
                                    <h2 className="text-xl font-medium mb-4">检索效果测试</h2>
                                    <Input.Search
                                        placeholder="输入医疗问题进行语义检索测试..."
                                        allowClear
                                        enterButton="开始检索"
                                        size="large"
                                        onSearch={handleTestSearch}
                                        loading={isSearching}
                                        className="max-w-2xl"
                                    />
                                </div>

                                <List
                                    header={<div className="font-semibold text-gray-500">检索结果预览 (Top K=3)</div>}
                                    bordered
                                    dataSource={searchResults}
                                    renderItem={(item, index) => (
                                        <List.Item>
                                            <div className="w-full">
                                                <div className="flex justify-between items-center mb-2">
                                                    <Tag color="blue">Chunk #{item.id}</Tag>
                                                    <span className="text-xs text-gray-400">Score: {item.score?.toFixed(4)}</span>
                                                </div>
                                                <div className="p-3 bg-gray-50 rounded text-gray-700 text-sm leading-6">
                                                    {item.content}
                                                </div>
                                                <div className="mt-2 text-right">
                                                    <Tag className="mr-0">{item.token} tokens</Tag>
                                                </div>
                                            </div>
                                        </List.Item>
                                    )}
                                />
                            </div>
                        )}

                        {activeTab === '3' && <RAGConfigPanel />}
                    </Card>
                </Col>
            </Row>

            <Modal
                title="上传文档"
                open={isUploadModalOpen}
                onOk={() => setIsUploadModalOpen(false)}
                onCancel={() => setIsUploadModalOpen(false)}
            >
                <div className="p-4">
                    <Dragger
                        name="file"
                        multiple={true}
                        action="https://run.mocky.io/v3/435e224c-44fb-4773-9faf-380c5e6a2188"
                        onChange={(info) => {
                            const { status } = info.file;
                            if (status === 'done') {
                                // message.success(`${info.file.name} 上传成功.`);
                            } else if (status === 'error') {
                                // message.error(`${info.file.name} 上传失败.`);
                            }
                        }}
                    >
                        <p className="ant-upload-drag-icon">
                            <InboxOutlined />
                        </p>
                        <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
                        <p className="ant-upload-hint">
                            支持 PDF, Word, Markdown, TXT 等格式。
                        </p>
                    </Dragger>

                    <div className="mt-4">
                        <div className="mb-2 font-medium">设置分类</div>
                        <Select style={{ width: '100%' }} placeholder="选择文档分类" options={[
                            { label: '临床指南', value: '指南' },
                            { label: '医学教材', value: '教材' },
                            { label: '药品规范', value: '规范' },
                        ]} />
                    </div>
                </div>
            </Modal>

            <Drawer
                title={currentDoc?.name}
                placement="right"
                width={720}
                onClose={() => setDrawerVisible(false)}
                open={drawerVisible}
            >
                {currentDoc && (
                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <Tag color="blue" className="mb-2">{currentDoc.category}</Tag>
                                    <h3 className="text-lg font-bold">{currentDoc.name}</h3>
                                </div>
                                <Button href={currentDoc.url} target="_blank" icon={<FilePdfOutlined />}>
                                    下载源文件
                                </Button>
                            </div>
                            <Descriptions column={2} size="small" bordered>
                                <Descriptions.Item label="文件ID">{currentDoc.key}</Descriptions.Item>
                                <Descriptions.Item label="文件大小">{currentDoc.size}</Descriptions.Item>
                                <Descriptions.Item label="上传时间">{currentDoc.uploadedAt}</Descriptions.Item>
                                <Descriptions.Item label="Token总数">{currentDoc.tokenCount}</Descriptions.Item>
                            </Descriptions>
                        </div>

                        <div>
                            <Title level={5}>索引流水线</Title>
                            <Steps
                                current={currentDoc.status === 'indexed' ? 3 : 1}
                                size="small"
                                items={[
                                    { title: '文件上传', description: currentDoc.uploadedAt },
                                    { title: '文本清洗 & 分块', description: 'LangChain Splitter' },
                                    { title: '向量化 (Embedding)', description: 'M3E-Base Model' },
                                    { title: '写入数据库', description: 'Milvus / Chroma' },
                                ]}
                            />
                        </div>

                        <Divider />

                        <div>
                            <div className="flex justify-between items-center mb-3">
                                <Title level={5} style={{ margin: 0 }}>切片预览 (Chunks)</Title>
                                <Tag color="cyan">{currentDoc.chunkCount} Chunks</Tag>
                            </div>
                            <List
                                itemLayout="vertical"
                                size="small"
                                dataSource={mockChunks}
                                renderItem={(item) => (
                                    <List.Item className="border-b">
                                        <List.Item.Meta
                                            title={<Space><Tag>#{item.id}</Tag><span className="text-xs text-gray-400">Tokens: {item.token}</span></Space>}
                                            description={<Text className="text-gray-600">{item.content}</Text>}
                                        />
                                    </List.Item>
                                )}
                            />
                        </div>
                    </div>
                )}
            </Drawer>
        </div>
    );
};

export default KnowledgePage;


