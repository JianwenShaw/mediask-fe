import React, { useState } from 'react';
import { Form, Input, Button, Card, message, theme, Typography, Select, Space } from 'antd';
import { UserOutlined, LockOutlined, MobileOutlined, MailOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router';
import { authApi, type RegisterParams } from '../../services/auth';

const { Title, Text } = Typography;

interface RegisterFormValues {
    username: string;
    password: string;
    confirmPassword: string;
    phone: string;
    realName?: string;
    userType: 1 | 2;
}

const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();

    const onFinish = async (values: RegisterFormValues) => {
        if (values.password !== values.confirmPassword) {
            message.error('两次输入的密码不一致');
            return;
        }

        setLoading(true);
        try {
            const params: RegisterParams = {
                username: values.username,
                password: values.password,
                phone: values.phone,
                userType: values.userType,
                realName: values.realName,
            };

            const response = await authApi.register(params);

            if (response.code === 0) {
                message.success('注册成功，请登录');
                navigate('/login');
            } else {
                message.error(response.msg || '注册失败');
            }
        } catch (error: unknown) {
            const err = error as { msg?: string };
            message.error(err.msg || '注册失败，请重试');
        } finally {
            setLoading(false);
        }
    };

    const { token } = theme.useToken();

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            background: '#f0f2f5',
            backgroundImage: 'url("https://gw.alipayobjects.com/zos/rmsportal/TVYTbAXWheQpRcWDaDMu.svg")',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center 110px',
            backgroundSize: '100%',
        }}>
            <Card
                style={{ width: 420, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            >
                <Link to="/login" style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    color: '#1890ff',
                    marginBottom: 16,
                    fontSize: 14
                }}>
                    <ArrowLeftOutlined style={{ marginRight: 4 }} /> 返回登录
                </Link>

                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        <div style={{
                            width: 40, height: 40, background: token.colorPrimary,
                            borderRadius: 8, display: 'flex', alignItems: 'center',
                            justifyContent: 'center', color: '#fff', fontSize: 24, fontWeight: 'bold'
                        }}>M</div>
                        <Title level={3} style={{ margin: 0 }}>MediAsk</Title>
                    </div>
                    <Text type="secondary" style={{ fontSize: 14 }}>注册新账户</Text>
                </div>

                <Form
                    name="register"
                    form={form}
                    onFinish={onFinish}
                    size="large"
                    layout="vertical"
                >
                    <Form.Item
                        name="username"
                        rules={[
                            { required: true, message: '请输入用户名' },
                            { min: 3, max: 20, message: '用户名需为3-20个字符' },
                            { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线' }
                        ]}
                    >
                        <Input prefix={<UserOutlined />} placeholder="用户名" />
                    </Form.Item>

                    <Form.Item
                        name="realName"
                    >
                        <Input prefix={<UserOutlined />} placeholder="真实姓名（选填）" />
                    </Form.Item>

                    <Form.Item
                        name="phone"
                        rules={[
                            { required: true, message: '请输入手机号' },
                            { pattern: /^1\d{10}$/, message: '手机号格式不正确' }
                        ]}
                    >
                        <Input prefix={<MobileOutlined />} placeholder="手机号" />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[
                            { required: true, message: '请输入密码' },
                            { min: 6, message: '密码至少6个字符' }
                        ]}
                    >
                        <Input.Password prefix={<LockOutlined />} placeholder="密码" />
                    </Form.Item>

                    <Form.Item
                        name="confirmPassword"
                        dependencies={['password']}
                        rules={[
                            { required: true, message: '请确认密码' },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue('password') === value) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error('两次输入的密码不一致'));
                                },
                            }),
                        ]}
                    >
                        <Input.Password prefix={<LockOutlined />} placeholder="确认密码" />
                    </Form.Item>

                    <Form.Item
                        name="userType"
                        rules={[{ required: true, message: '请选择用户类型' }]}
                        initialValue={2}
                    >
                        <Select placeholder="请选择用户类型">
                            <Select.Option value={1}>管理员</Select.Option>
                            <Select.Option value={2}>医生</Select.Option>
                        </Select>
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={loading} block>
                            注册
                        </Button>
                    </Form.Item>

                    <div style={{ textAlign: 'center' }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                            已有账号？<Link to="/login">立即登录</Link>
                        </Text>
                    </div>
                </Form>
            </Card>
        </div>
    );
};

export default RegisterPage;
