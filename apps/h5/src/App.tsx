import { Button, Typography } from "antd";

const { Title, Paragraph } = Typography;

export const App = () => {
  return (
    <div className="min-h-screen bg-white p-6 text-slate-900">
      <div className="mx-auto max-w-3xl space-y-4">
        <Title level={2} style={{ margin: 0 }}>
          MediAsk Web
        </Title>
        <Paragraph style={{ margin: 0 }}>
          这是一个最小可运行的前端底座：React 19 + Vite + React Router v7 + Ant Design + Tailwind。
        </Paragraph>
        <div className="flex gap-3">
          <Button type="primary">Antd Primary Button</Button>
          <Button>Default Button</Button>
        </div>
      </div>
    </div>
  );
}
