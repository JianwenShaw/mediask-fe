import React, { useMemo, useState } from 'react';
import {
    Card,
    Select,
    Tabs,
    Typography,
    Space,
    Tag,
    Button,
    Empty,
} from 'antd';
import {
    DualAxes,
    Pie
} from '@ant-design/charts';
import {
    ArrowUpOutlined,
    ClockCircleOutlined,
    RobotOutlined,
    CheckCircleOutlined,
    DashboardOutlined,
    SafetyCertificateOutlined,
    ReadOutlined,
    DatabaseOutlined,
    FireOutlined,
    ScheduleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import HospitalOperationDashboard from './components/HospitalOperationDashboard';
import { useAiMetricsDepartments, useAiMetricsOverview } from '../../hooks/useAi';

const { Title } = Typography;
// removed RangePicker unused

type PlainObject = Record<string, unknown>;

interface AiLlmMetrics {
    totalTokens: number;
    avgLatency: number;
    contextWindowUsage: number;
    concurrentSessions: number;
    tokenCost: number;
    cacheHitRate: number;
    safetyIntercepts: number;
    medicalAdviceBlocks: number;
    toxicContent: number;
}

interface IntentStat {
    type: string;
    count: number;
}

interface TrendStat {
    date: string;
    tokens: number;
    sessions: number;
}

const getNumber = (obj: PlainObject, keys: string[], fallback = 0): number => {
    for (const key of keys) {
        const value = obj[key];
        if (typeof value === 'number') return value;
        if (typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value))) {
            return Number(value);
        }
    }
    return fallback;
};

const getString = (obj: PlainObject, keys: string[], fallback = ''): string => {
    for (const key of keys) {
        const value = obj[key];
        if (typeof value === 'string' && value.trim() !== '') {
            return value;
        }
    }
    return fallback;
};

const toObjectArray = (value: unknown): PlainObject[] => {
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is PlainObject => !!item && typeof item === 'object');
};

const toLlmMetrics = (overview: PlainObject): AiLlmMetrics => ({
    totalTokens: getNumber(overview, ['totalTokens', 'tokenCount', 'tokens']),
    avgLatency: getNumber(overview, ['avgLatency', 'avgLatencyMs', 'latencyMs', 'latency']),
    contextWindowUsage: getNumber(overview, ['contextWindowUsage', 'contextUsage', 'contextUsageRate']),
    concurrentSessions: getNumber(overview, ['concurrentSessions', 'activeSessions', 'sessions']),
    tokenCost: getNumber(overview, ['tokenCost', 'cost', 'estimatedCost']),
    cacheHitRate: getNumber(overview, ['cacheHitRate', 'ragHitRate']),
    safetyIntercepts: getNumber(overview, ['safetyIntercepts', 'interceptCount', 'riskInterceptCount']),
    medicalAdviceBlocks: getNumber(overview, ['medicalAdviceBlocks', 'adviceBlockCount']),
    toxicContent: getNumber(overview, ['toxicContent', 'toxicContentCount']),
});

// --- Shared Components ---

interface SectionHeaderProps {
    title: string;
    icon: React.ReactNode;
    tag?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title, icon, tag }) => (
    <div className="flex items-center gap-2 mb-4">
        <span className="text-lg text-gray-700">{icon}</span>
        <span className="font-bold text-gray-800">{title}</span>
        {tag && <Tag color="blue" className="ml-2 text-[10px] scale-90 origin-left uppercase">{tag}</Tag>}
    </div>
);

// --- Sub-Dashboards ---

interface AiBrainDashboardProps {
    llmMetrics: AiLlmMetrics;
    trendData: TrendStat[];
    intentData: IntentStat[];
    departmentMetrics: PlainObject[];
}

const AiBrainDashboard: React.FC<AiBrainDashboardProps> = ({
    llmMetrics,
    trendData,
    intentData,
    departmentMetrics,
}) => {
    // Chart Configs
    const dualAxesConfig = {
        data: [trendData, trendData],
        xField: 'date',
        yField: ['tokens', 'sessions'],
        geometryOptions: [
            { geometry: 'column', color: '#6366f1' }, // Indigo for tokens
            { geometry: 'line', lineStyle: { lineWidth: 3 }, color: '#10b981' }, // Emerald for sessions
        ],
        legend: { position: 'top-left' as const },
        height: 240,
    };

    const intentPieConfig = {
        appendPadding: 10,
        data: intentData,
        angleField: 'count',
        colorField: 'type',
        radius: 0.9,
        label: {
            type: 'inner',
            offset: '-30%',
            content: (datum: { percent?: number }) => `${((datum.percent || 0) * 100).toFixed(0)}%`,
            style: { fontSize: 10, textAlign: 'center', fill: '#fff' },
        },
        height: 200,
        legend: { position: 'right' as const, layout: 'vertical' },
        interactions: [{ type: 'element-active' }],
        color: ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'] // Cyberpunk-ish palette
    };

    const topDepartment = useMemo(() => {
        if (departmentMetrics.length === 0) return '--';
        const sorted = [...departmentMetrics].sort((left, right) => {
            const leftCount = getNumber(left, ['consultCount', 'count', 'sessions']);
            const rightCount = getNumber(right, ['consultCount', 'count', 'sessions']);
            return rightCount - leftCount;
        });
        return getString(sorted[0], ['departmentName', 'name', 'deptName'], '--');
    }, [departmentMetrics]);

    return (
        <div className="space-y-6 animate-fade-in bg-slate-50 p-4 -m-4">
            {/* 1. Top Tier: AI Specific KPIs (Dark/Tech Theme Cards) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                    <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <DashboardOutlined style={{ fontSize: '48px', color: '#6366f1' }} />
                    </div>
                    <div className="text-xs font-bold uppercase tracking-wider mb-2 text-indigo-600">Avg Latency (TTFT)</div>
                    <div className="text-3xl font-black text-gray-800 tracking-tight">{llmMetrics.avgLatency}<span className="text-base font-normal text-gray-400 ml-1">ms</span></div>
                    <div className="mt-2 flex items-center text-xs text-red-500 bg-red-50 w-max px-2 py-0.5 rounded-full">
                        <ArrowUpOutlined className="mr-1" /> +12% vs 1h ago
                    </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                    <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <DatabaseOutlined style={{ fontSize: '48px', color: '#8b5cf6' }} />
                    </div>
                    <div className="text-xs font-bold uppercase tracking-wider mb-2 text-purple-600">Token Consumption</div>
                    <div className="text-3xl font-black text-gray-800 tracking-tight">
                        {llmMetrics.totalTokens >= 1000000
                            ? (llmMetrics.totalTokens / 1000000).toFixed(1)
                            : llmMetrics.totalTokens.toFixed(0)}
                        <span className="text-base font-normal text-gray-400 ml-1">
                            {llmMetrics.totalTokens >= 1000000 ? 'M' : ''}
                        </span>
                    </div>
                    <div className="mt-2 flex items-center text-xs text-gray-500">
                        <span className="font-mono text-purple-600 font-bold mr-1">¥{llmMetrics.tokenCost}</span> est. cost
                    </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                    <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <RobotOutlined style={{ fontSize: '48px', color: '#10b981' }} />
                    </div>
                    <div className="text-xs font-bold uppercase tracking-wider mb-2 text-emerald-600">Cache Hit Rate</div>
                    <div className="text-3xl font-black text-gray-800 tracking-tight">{llmMetrics.cacheHitRate.toFixed(1)}<span className="text-base font-normal text-gray-400 ml-1">%</span></div>
                    <div className="mt-2 flex items-center text-xs text-emerald-600 bg-emerald-50 w-max px-2 py-0.5 rounded-full">
                        <CheckCircleOutlined className="mr-1" /> Optimal
                    </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-orange-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                    <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <SafetyCertificateOutlined style={{ fontSize: '48px', color: '#f59e0b' }} />
                    </div>
                    <div className="text-xs font-bold uppercase tracking-wider mb-2 text-orange-600">Safety Intercepts</div>
                    <div className="text-3xl font-black text-gray-800 tracking-tight">{llmMetrics.safetyIntercepts}<span className="text-base font-normal text-gray-400 ml-1">events</span></div>
                    <div className="mt-2 flex items-center text-xs text-gray-500">
                        Top: <span className="font-bold ml-1 text-orange-600">{topDepartment}</span>
                    </div>
                </div>
            </div>

            {/* 2. Deep Dive Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: LLM & RAG Core (2/3 width) */}
                <div className="lg:col-span-2 space-y-6">
                    {/* A. RAG Knowledge Engine Status */}
                    <Card bordered={false} className="shadow-sm rounded-xl overflow-hidden">
                        <div className="flex items-center justify-between mb-6">
                            <SectionHeader title="RAG Retrieval Pipeline" icon={<ReadOutlined />} />
                            <Tag color="geekblue" className="rounded px-2">Knowledge Base: v2.4.1</Tag>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {/* Visual Funnel */}
                            <div className="md:col-span-2 space-y-5 px-2">
                                {/* Step 1 */}
                                <div className="relative">
                                    <div className="flex justify-between text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">
                                        <span>User Queries</span>
                                        <span>100%</span>
                                    </div>
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-gray-400 w-full"></div>
                                    </div>
                                    <div className="text-[10px] text-gray-400 mt-1">Incoming raw natural language queries</div>
                                </div>

                                {/* Step 2 */}
                                <div className="relative pl-4">
                                    <div className="border-l-2 border-dashed border-gray-200 absolute left-0 top-0 bottom-0 h-10 -mt-4"></div>
                                    <div className="flex justify-between text-xs font-bold text-indigo-600 mb-1 uppercase tracking-wider">
                                        <span>Vector Recall</span>
                                        <span>85%</span>
                                    </div>
                                    <div className="h-2 bg-indigo-50 rounded-full overflow-hidden">
                                        <div className="h-full bg-indigo-500 w-[85%] shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
                                    </div>
                                    <div className="text-[10px] text-gray-400 mt-1">Relevant chunks found in vector DB</div>
                                </div>

                                {/* Step 3 */}
                                <div className="relative pl-8">
                                    <div className="border-l-2 border-dashed border-gray-200 absolute left-4 top-0 bottom-0 h-10 -mt-4"></div>
                                    <div className="flex justify-between text-xs font-bold text-purple-600 mb-1 uppercase tracking-wider">
                                        <span>Re-Ranking</span>
                                        <span>62%</span>
                                    </div>
                                    <div className="h-2 bg-purple-50 rounded-full overflow-hidden">
                                        <div className="h-full bg-purple-500 w-[62%] shadow-[0_0_10px_rgba(139,92,246,0.5)]"></div>
                                    </div>
                                    <div className="text-[10px] text-gray-400 mt-1">Filtered by cross-encoder model</div>
                                </div>

                                {/* Step 4 */}
                                <div className="relative pl-12">
                                    <div className="border-l-2 border-dashed border-gray-200 absolute left-8 top-0 bottom-0 h-10 -mt-4"></div>
                                    <div className="flex justify-between text-xs font-bold text-emerald-600 mb-1 uppercase tracking-wider">
                                        <span>Context Injection</span>
                                        <span>45%</span>
                                    </div>
                                    <div className="h-2 bg-emerald-50 rounded-full overflow-hidden">
                                        <div className="h-full bg-emerald-500 w-[45%] shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse"></div>
                                    </div>
                                    <div className="text-[10px] text-gray-400 mt-1">Final prompt context window</div>
                                </div>
                            </div>

                            {/* Stat Box */}
                            <div className="bg-indigo-50/50 rounded-xl p-5 border border-indigo-100 flex flex-col justify-center relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-200 blur-[50px] opacity-20 rounded-full pointer-events-none"></div>
                                <div className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-4">Precision Score</div>
                                <div className="text-4xl font-black mb-2 text-indigo-600">92.4%</div>
                                <div className="text-xs text-gray-500 mb-4">Accuracy of retrieved medical documents vs expert grounding.</div>
                                <div className="flex gap-2">
                                    <Tag color="blue" className="border-0 bg-white/80 text-indigo-600 m-0 shadow-sm font-semibold">Hybrid Search</Tag>
                                    <Tag color="cyan" className="border-0 bg-white/80 text-cyan-700 m-0 shadow-sm font-semibold">BGE-M3</Tag>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* B. Traffic & Cost Analysis */}
                    <Card bordered={false} className="shadow-sm rounded-xl">
                        <SectionHeader title="Token Consumption & Sessions" icon={<FireOutlined />} />
                        {trendData.length > 0 ? <DualAxes {...dualAxesConfig} /> : <Empty description="暂无趋势数据" />}
                    </Card>
                </div>

                {/* Right Column (1/3 width) */}
                <div className="space-y-6">
                    {/* C. Model Safety - Redesigned as Terminal Log */}
                    <Card
                        title={<span className="font-bold flex items-center"><SafetyCertificateOutlined className="mr-2 text-orange-500" />Safety Guardrails</span>}
                        bordered={false}
                        className="shadow-sm rounded-xl"
                        bodyStyle={{ padding: 0 }}
                        headStyle={{ borderBottom: '1px solid #f0f0f0' }}
                    >
                        {/* Status Header */}
                        <div className="p-4 bg-orange-50 flex items-center justify-between border-b border-orange-100">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
                                <span className="text-xs font-bold text-orange-800 uppercase tracking-wide">Active Monitoring</span>
                            </div>
                            <span className="text-xs font-mono text-orange-600">v2.1.0</span>
                        </div>

                        {/* Log Stream */}
                        <div className="bg-gray-50 p-4 font-mono text-xs overflow-y-auto h-80 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                            <div className="space-y-3">
                                {departmentMetrics.length === 0 && <Empty description="暂无分科室安全数据" />}
                                {departmentMetrics.map((department, index) => {
                                    const deptName = getString(department, ['departmentName', 'name', 'deptName'], `科室${index + 1}`);
                                    const riskRate = getNumber(department, ['riskRate', 'interceptRate', 'safetyRiskRate']);
                                    const reviewCount = getNumber(department, ['reviewCount', 'consultCount', 'count']);
                                    const level = riskRate >= 60 ? 'BLOCKED' : riskRate >= 30 ? 'FLAGGED' : 'INFO';
                                    const textClass = riskRate >= 60
                                        ? 'text-red-600'
                                        : riskRate >= 30
                                            ? 'text-orange-600'
                                            : 'text-blue-600';
                                    const bgClass = riskRate >= 60
                                        ? 'bg-red-100'
                                        : riskRate >= 30
                                            ? 'bg-orange-100'
                                            : 'bg-blue-100';
                                    const borderClass = riskRate >= 60
                                        ? 'border-red-500'
                                        : riskRate >= 30
                                            ? 'border-orange-500'
                                            : 'border-blue-500';

                                    return (
                                        <div key={deptName} className={`border-l-2 ${borderClass} pl-3 py-1 hover:bg-gray-100 transition-colors rounded-r`}>
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-gray-400 font-semibold">{`[${dayjs().format('HH:mm:ss')}]`}</span>
                                                <span className={`font-bold text-[10px] ${textClass} ${bgClass} px-1.5 py-0.5 rounded`}>{level}</span>
                                            </div>
                                            <div className="text-gray-700 font-medium wrap-break-word leading-relaxed mb-1.5">
                                                {deptName} 风险拦截率 {riskRate.toFixed(1)}%，累计问诊 {reviewCount} 次
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                <span className="text-[10px] bg-white border border-gray-200 text-gray-500 px-1.5 rounded shadow-sm">
                                                    Department
                                                </span>
                                                <span className="text-[10px] bg-white border border-gray-200 text-gray-500 px-1.5 rounded shadow-sm">
                                                    Risk:{riskRate.toFixed(1)}%
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Stats Footer */}
                        <div className="p-4 grid grid-cols-2 gap-4 bg-white">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-gray-800">{llmMetrics.medicalAdviceBlocks}</div>
                                <div className="text-[10px] text-gray-400 uppercase">Medical Advice Blocks</div>
                            </div>
                            <div className="text-center border-l border-gray-100">
                                <div className="text-2xl font-bold text-gray-800">{llmMetrics.toxicContent}</div>
                                <div className="text-[10px] text-gray-400 uppercase">Toxic Content</div>
                            </div>
                        </div>
                    </Card>

                    {/* D. Intent Analysis */}
                    <Card title="User Intent Distribution" bordered={false} className="shadow-sm rounded-xl">
                        {intentData.length > 0 ? <Pie {...intentPieConfig} /> : <Empty description="暂无意图分布数据" />}
                    </Card>
                </div>
            </div>
        </div>
    );
};

const StatisticsPage: React.FC = () => {
    const [dateScope, setDateScope] = useState<'today' | 'week'>('today');
    const queryDate = dateScope === 'today' ? dayjs().format('YYYY-MM-DD') : undefined;

    const overviewQuery = useAiMetricsOverview({ date: queryDate });
    const departmentsQuery = useAiMetricsDepartments({ date: queryDate });

    const overview = useMemo(
        () => (overviewQuery.data?.data ?? {}) as PlainObject,
        [overviewQuery.data?.data]
    );
    const departmentMetrics = useMemo(
        () => toObjectArray(departmentsQuery.data?.data),
        [departmentsQuery.data?.data]
    );

    const llmMetrics = useMemo(() => toLlmMetrics(overview), [overview]);

    const trendData = useMemo<TrendStat[]>(() => {
        const trendFromOverview = toObjectArray(overview.trend ?? overview.dailyTrend ?? overview.tokenTrend);
        return trendFromOverview.map((item, index) => ({
            date: getString(item, ['date', 'day', 'label'], `T-${index + 1}`),
            tokens: getNumber(item, ['tokens', 'tokenCount']),
            sessions: getNumber(item, ['sessions', 'sessionCount']),
        }));
    }, [overview]);

    const intentData = useMemo<IntentStat[]>(() => {
        const intentFromOverview = toObjectArray(overview.intentDistribution ?? overview.intentions);
        if (intentFromOverview.length > 0) {
            return intentFromOverview.map((item, index) => ({
                type: getString(item, ['type', 'intent', 'name'], `意图${index + 1}`),
                count: getNumber(item, ['count', 'value']),
            }));
        }
        return departmentMetrics.map((item, index) => ({
            type: getString(item, ['departmentName', 'name', 'deptName'], `科室${index + 1}`),
            count: getNumber(item, ['consultCount', 'count', 'sessions']),
        }));
    }, [overview, departmentMetrics]);

    return (
        <div className="pb-12 space-y-4">
            {/* Global Header / Command Bar */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-2 bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
                <div className="flex items-center gap-3">
                    <Title level={4} style={{ margin: 0 }} className="flex items-center gap-2">
                        <DashboardOutlined className="text-blue-600" />
                        综合监控中心
                    </Title>
                    <Tag color="cyan">Admin Dashboard</Tag>
                </div>
                <Space>
                    <Select
                        value={dateScope}
                        onChange={(value) => setDateScope(value)}
                        size="small"
                        style={{ width: 100 }}
                        options={[
                            { value: 'today', label: '今日实时' },
                            { value: 'week', label: '本周' }
                        ]}
                    />
                    <Button type="primary" size="small" icon={<ClockCircleOutlined />}>生成报表</Button>
                </Space>
            </div>

            {/* Main Content Tabs */}
            <Tabs defaultActiveKey="ai" type="card" className="bg-transparent" destroyInactiveTabPane={true}
                items={[
                    {
                        key: 'ai',
                        label: (<span><RobotOutlined /> AI 医疗大脑监控</span>),
                        children: (
                            <AiBrainDashboard
                                llmMetrics={llmMetrics}
                                trendData={trendData}
                                intentData={intentData}
                                departmentMetrics={departmentMetrics}
                            />
                        )
                    },
                    {
                        key: 'hospital',
                        label: (<span><ScheduleOutlined /> 医院运营看板</span>),
                        children: <HospitalOperationDashboard />
                    }
                ]}
            />
        </div>
    );
};

export default StatisticsPage;

