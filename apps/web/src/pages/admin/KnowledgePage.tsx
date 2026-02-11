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
    const [documents] = useState<KnowledgeDoc[]>(initialDocs);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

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

    return (
        <div className="h-full flex flex-col space-y-4 bg-white p-4 rounded-lg">
            <Tabs defaultActiveKey="1" items={[
                {
                    key: '1',
                    label: '知识库管理',
                    children: (
                        <div className="flex flex-col space-y-4">
                            {/* 顶部核心指标 */}
                            <div className="grid grid-cols-4 gap-4">
                                <Card bordered={false} size="small" className="shadow-none border border-gray-100">
                                    <Statistic title="知识库文档总数" value={182} prefix={<FileTextOutlined />} />
                                </Card>
                                <Card bordered={false} size="small" className="shadow-none border border-gray-100">
                                    <Statistic title="总向量切片数 (Chunks)" value={45200} prefix={<DatabaseOutlined />} />
                                </Card>
                                <Card bordered={false} size="small" className="shadow-none border border-gray-100">
                                    <Statistic title="平均检索延迟" value={120} suffix="ms" prefix={<ThunderboltOutlined className="text-yellow-500" />} />
                                </Card>
                                <Card bordered={false} size="small" className="shadow-none border border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                                    <div className="flex justify-between items-center h-full">
                                        <div>
                                            <div className="text-gray-500 text-xs">向量数据库状态</div>
                                            <div className="text-green-600 font-bold flex items-center gap-1">
                                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                                Running
                                            </div>
                                        </div>
                                        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={() => setIsUploadModalOpen(true)}>
                                            上传文档
                                        </Button>
                                    </div>
                                </Card>
                            </div>

                            <div className="flex gap-4 items-start h-full">
                                {/* 左侧：文档管理列表 */}
                                <div className="flex-1 bg-white rounded-lg p-4 shadow-sm border border-gray-100 min-h-[500px]">
                                    <div className="flex justify-between items-center mb-4">
                                        <Title level={5} style={{ margin: 0 }}>文档索引管理</Title>
                                        <Space>
                                            <Input prefix={<SearchOutlined />} placeholder="搜索文档" className="w-48" />
                                            <Button icon={<ReloadOutlined />}>刷新</Button>
                                        </Space>
                                    </div>
                                    <Table
                                        columns={columns}
                                        dataSource={documents}
                                        pagination={{ pageSize: 6 }}
                                        rowKey="key"
                                    />
                                </div>

                                {/* 右侧：语义检索实验室 */}
                                <div className="w-96 bg-white rounded-lg shadow-sm border border-gray-100 flex flex-col h-[600px]">
                                    <div className="p-4 border-b border-gray-100 bg-gray-50/50 rounded-t-lg">
                                        <div className="font-semibold flex items-center gap-2">
                                            <ExperimentOutlined className="text-purple-600" /> 语义检索实验室
                                        </div>
                                        <div className="text-xs text-gray-400 mt-1">模拟 AI 问答，测试知识库召回效果</div>
                                    </div>

                                    <div className="p-4 border-b border-gray-100">
                                        <Input.Search
                                            placeholder="输入测试问题，例如：高血压症状"
                                            enterButton={<Button type="primary" icon={<SearchOutlined />}>检索</Button>}
                                            size="large"
                                            value={testQuery}
                                            onChange={e => setTestQuery(e.target.value)}
                                            onSearch={handleTestSearch}
                                            loading={isSearching}
                                        />
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                                        {!isSearching && searchResults.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                                <RobotOutlined style={{ fontSize: 40, marginBottom: 10, opacity: 0.5 }} />
                                                <div>暂无测试结果</div>
                                                <div className="text-xs mt-1">请输入问题以测试召回质量</div>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                <div className="text-xs text-gray-500 mb-2">
                                                    检索到 {searchResults.length} 个相关片段 (耗时 128ms)
                                                </div>
                                                {searchResults.map((item, idx) => (
                                                    <Card
                                                        key={idx}
                                                        size="small"
                                                        bordered={false}
                                                        className="shadow-sm border border-indigo-100"
                                                        title={<div className="flex justify-between text-xs">
                                                            <Tag color="blue">Chunk #{item.id}</Tag>
                                                            {item.score && <Tag color={item.score > 0.8 ? 'green' : 'orange'}>相似度: {(item.score * 100).toFixed(1)}%</Tag>}
                                                        </div>}
                                                    >
                                                        <Paragraph ellipsis={{ rows: 3, expandable: true, symbol: '展开' }} className="text-xs text-gray-600 mb-0">
                                                            {item.content}
                                                        </Paragraph>
                                                    </Card>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                },
                {
                    key: '2',
                    label: 'RAG 参数配置',
                    children: <RAGConfigPanel />
                }
            ]} />

            {/* 上传模态框 */}
            <Modal
                title="上传知识库文档"
                open={isUploadModalOpen}
                onCancel={() => setIsUploadModalOpen(false)}
                footer={null}
                width={500}
            >
                <div className="p-4">
                    <Dragger
                        name="file"
                        multiple={true}
                        height={180}
                    >
                        <p className="ant-upload-drag-icon">
                            <InboxOutlined className="text-blue-500" />
                        </p>
                        <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
                        <p className="ant-upload-hint">支持 PDF, Word, Markdown 格式。单个文件不超过 50MB。</p>
                    </Dragger>
                </div>
            </Modal>

            {/* 文档详情抽屉 */}
            <Drawer
                title={currentDoc?.name}
                placement="right"
                width={720}
                onClose={() => setDrawerVisible(false)}
                open={drawerVisible}
            >
                {currentDoc && (
                    <div className="space-y-6">
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <Descriptions column={2} size="small">
                                <Descriptions.Item label="文件类型"><Tag>{currentDoc.type}</Tag></Descriptions.Item>
                                <Descriptions.Item label="文件大小">{currentDoc.size}</Descriptions.Item>
                                <Descriptions.Item label="索引状态">
                                    <Badge status={currentDoc.status === 'indexed' ? 'success' : 'processing'} text={currentDoc.status === 'indexed' ? '已索引' : '处理中'} />
                                </Descriptions.Item>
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
