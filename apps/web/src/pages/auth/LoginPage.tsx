import React, { useState } from 'react';
import { Form, Input, Button, Card, Tabs, Checkbox, message, theme, Typography } from 'antd';
import { UserOutlined, LockOutlined, MobileOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useNavigate, useLocation, Link } from 'react-router';
import { useAuthStore } from '../../store/useAuthStore';
import { authApi, type LoginParams } from '../../services/auth';

const { Title, Text } = Typography;

interface LoginFormValues {
    username?: string;
    password?: string;
    mobile?: string;
    captcha?: string;
}

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [loginType, setLoginType] = useState<'account' | 'mobile'>('account');

    // Get return url from location state or default to admin dashboard
    const from = location.state?.from?.pathname || '/admin/dashboard';

    const onFinish = async (values: LoginFormValues) => {
        setLoading(true);
        try {
            if (loginType === 'account') {
                // 账号密码登录
                const params: LoginParams = {
                    account: values.username || '',
                    password: values.password || '',
                };

                const response = await authApi.login(params);

                if (response.code === 0 && response.data) {
                    const {
                        userId,
                        username,
                        userType,
                        authorities,
                        token,
                        tokenType,
                        expiresIn,
                        refreshToken,
                        refreshTokenId,
                    } = response.data;

                    // 保存 token 到 localStorage
                    window.localStorage.setItem('token', token);
                    window.localStorage.setItem('tokenType', tokenType || 'Bearer');
                    if (expiresIn) {
                        window.localStorage.setItem('accessTokenExpiresAt', String(Date.now() + expiresIn * 1000));
                    }
                    if (refreshToken) {
                        window.localStorage.setItem('refreshToken', refreshToken);
                    }
                    if (refreshTokenId) {
                        window.localStorage.setItem('refreshTokenId', refreshTokenId);
                    }

                    // 根据 userType 判断角色
                    // userType: 3=管理员, 2=医生 (根据 openapi.json 示例)
                    const isDoctor = userType === 2;

                    const user = {
                        id: String(userId),
                        username,
                        name: username, // 后续可通过 getCurrentUser 获取 realName
                        role: (isDoctor ? 'doctor' : 'admin') as 'admin' | 'doctor',
                        authorities,
                    };

                    login(user);
                    message.success('登录成功');

                    // Intelligent Redirect
                    if (location.state?.from) {
                        navigate(from, { replace: true });
                    } else {
                        navigate(isDoctor ? '/doctor/dashboard' : '/admin/dashboard', { replace: true });
                    }
                } else {
                    message.error(response.msg || '登录失败');
                }
            } else {
                // 手机号登录（暂未实现）
                message.info('手机号登录功能开发中，请使用账号密码登录');
            }
        } catch (error: unknown) {
            const err = error as { msg?: string };
            message.error(err.msg || '登录失败，请重试');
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
                style={{ width: 400, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                bordered={false}
            >
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        <div style={{
                            width: 40, height: 40, background: token.colorPrimary,
                            borderRadius: 8, display: 'flex', alignItems: 'center',
                            justifyContent: 'center', color: '#fff', fontSize: 24, fontWeight: 'bold'
                        }}>M</div>
                        <Title level={3} style={{ margin: 0 }}>MediAsk</Title>
                    </div>
                    <Text type="secondary" style={{ fontSize: 14 }}>专业的医疗管理与问诊平台</Text>
                </div>

                <Tabs
                    activeKey={loginType}
                    onChange={(k) => setLoginType(k as any)}
                    centered
                    items={[
                        { key: 'account', label: '账号密码登录' },
                        { key: 'mobile', label: '手机号登录' },
                    ]}
                    style={{ marginBottom: 24 }}
                />

                <Form
                    name="login"
                    initialValues={{ remember: true }}
                    onFinish={onFinish}
                    size="large"
                >
                    {loginType === 'account' && (
                        <>
                            <Form.Item
                                name="username"
                                rules={[{ required: true, message: '请输入用户名' }]}
                            >
                                <Input prefix={<UserOutlined />} placeholder="用户名: admin / doctor" />
                            </Form.Item>
                            <Form.Item
                                name="password"
                                rules={[{ required: true, message: '请输入密码' }]}
                            >
                                <Input.Password prefix={<LockOutlined />} placeholder="密码: 任意" />
                            </Form.Item>
                        </>
                    )}

                    {loginType === 'mobile' && (
                        <>
                            <Form.Item
                                name="mobile"
                                rules={[
                                    { required: true, message: '请输入手机号' },
                                    { pattern: /^1\d{10}$/, message: '手机号格式不正确' }
                                ]}
                            >
                                <Input prefix={<MobileOutlined />} placeholder="请输入手机号" />
                            </Form.Item>
                            <Form.Item>
                                <div style={{ display: 'flex', gap: 10 }}>
                                    <Form.Item
                                        name="captcha"
                                        noStyle
                                        rules={[{ required: true, message: '请输入验证码' }]}
                                    >
                                        <Input prefix={<SafetyCertificateOutlined />} placeholder="验证码" />
                                    </Form.Item>
                                    <Button>获取验证码</Button>
                                </div>
                            </Form.Item>
                        </>
                    )}

                    <Form.Item>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Form.Item name="remember" valuePropName="checked" noStyle>
                                <Checkbox>自动登录</Checkbox>
                            </Form.Item>
                            <a href="">忘记密码</a>
                        </div>
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={loading} block>
                            登录
                        </Button>
                    </Form.Item>

                    <div style={{ textAlign: 'center', marginTop: 16 }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                            还没有账号？<Link to="/register">立即注册</Link>
                        </Text>
                    </div>
                    <div style={{ textAlign: 'center', marginTop: 8 }}>
                        <Text type="secondary" style={{ fontSize: 12 }}>测试账号: 管理员(admin) / 医生(doctor)</Text>
                    </div>
                </Form>
            </Card>
        </div>
    );
};

export default LoginPage;
