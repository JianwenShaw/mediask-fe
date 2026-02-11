import React from 'react';
import { useRouteError, isRouteErrorResponse } from 'react-router';
import { Button, Result, Typography } from 'antd';
import { ReloadOutlined, HomeOutlined } from '@ant-design/icons';

const { Paragraph, Text } = Typography;

const RouteError: React.FC = () => {
    const error = useRouteError() as any;
    console.error(error);

    let status: any = '500';
    let title = 'Unexpected Error';
    let subTitle = 'Sorry, something went wrong.';
    let extraInfo = null;

    if (isRouteErrorResponse(error)) {
        if (error.status === 404) {
            status = '404';
            title = '404';
            subTitle = 'Sorry, the page you visited does not exist.';
        } else if (error.status === 403) {
            status = '403';
            title = '403';
            subTitle = 'Sorry, you are not authorized to access this page.';
        } else {
            status = error.status;
            title = `${error.status}`;
            subTitle = error.statusText;
        }
    } else if (error instanceof Error) {
        status = 'error';
        title = 'Application Error';
        subTitle = error.message || 'An unexpected error occurred in the application.';
        // Show stack trace in development or for technical users if needed
        if (process.env.NODE_ENV === 'development') {
            extraInfo = (
                <div className="mt-4 p-4 bg-red-50 rounded-md border border-red-100 text-left overflow-auto max-h-60 w-full max-w-2xl mx-auto">
                    <Text type="danger" className="font-mono text-xs whitespace-pre-wrap">
                        {error.stack}
                    </Text>
                </div>
            );
        }
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
            <Result
                status={status}
                title={title}
                subTitle={subTitle}
                extra={[
                    <Button
                        type="primary"
                        key="home"
                        icon={<HomeOutlined />}
                        onClick={() => window.location.href = '/'}
                    >
                        Back Home
                    </Button>,
                    <Button
                        key="reload"
                        icon={<ReloadOutlined />}
                        onClick={() => window.location.reload()}
                    >
                        Reload Page
                    </Button>
                ]}
            >
                {extraInfo && (
                    <div className="desc">
                        <Paragraph>
                            <Text strong style={{ fontSize: 16 }}>Error Details:</Text>
                        </Paragraph>
                        {extraInfo}
                    </div>
                )}
            </Result>
        </div>
    );
};

export default RouteError;
