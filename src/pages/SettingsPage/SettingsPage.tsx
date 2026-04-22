import { useState } from "react";
import { Form, Input, Select, Button, Message, Divider, Switch } from "@arco-design/web-react";
import { IconCheck, IconClose } from "@arco-design/web-react/icon";
import { useSettingsStore } from "../../stores/settingsStore";
import { chatService } from "../../services/chatService";
import "./SettingsPage.css";

const FormItem = Form.Item;
const { TextArea } = Input;

function SettingsPage() {
  const { settings, updateSettings, resetSettings } = useSettingsStore();
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; error?: string } | null>(null);

  const handleSave = () => {
    Message.success("设置已保存");
    setTestResult(null);
  };

  const handleReset = () => {
    resetSettings();
    Message.success("已重置为默认设置");
    setTestResult(null);
  };

  const handleTestConnection = async () => {
    if (!settings.apiKey) {
      Message.warning("请先输入 API Key");
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      const result = await chatService.testConnection(
        settings.baseUrl,
        settings.apiKey,
        settings.model,
        settings.useProxy,
        settings.proxyUrl
      );
      setTestResult(result);
      
      if (result.success) {
        Message.success("连接测试成功！");
      } else {
        Message.error(`连接测试失败: ${result.error}`);
      }
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h2 className="settings-title">设置</h2>
      </div>
      
      <div className="settings-content">
        <Form
          layout="vertical"
          key={JSON.stringify(settings)}
          initialValues={settings}
          onValuesChange={(_, values) => {
            updateSettings(values);
            setTestResult(null);
          }}
        >
          <Divider orientation="left">API 配置</Divider>
          
          <FormItem label="API 提供商" field="provider">
            <Select>
              <Select.Option value="openai">OpenAI</Select.Option>
              <Select.Option value="anthropic">Anthropic</Select.Option>
              <Select.Option value="custom">自定义</Select.Option>
            </Select>
          </FormItem>

          <FormItem label="API Base URL" field="baseUrl">
            <Input placeholder="https://api.openai.com/v1" />
          </FormItem>

          <FormItem label="API Key" field="apiKey">
            <Input.Password placeholder="sk-..." />
          </FormItem>

          <Divider orientation="left">代理配置（可选）</Divider>

          <FormItem 
            label="使用代理" 
            field="useProxy"
            triggerPropName="checked"
          >
            <Switch />
          </FormItem>

          {settings.useProxy && (
            <FormItem 
              label="代理 URL" 
              field="proxyUrl"
              extra="用于解决CORS问题，如：https://your-proxy.com/v1"
            >
              <Input placeholder="https://your-proxy.com/v1" />
            </FormItem>
          )}

          <Divider orientation="left">模型配置</Divider>

          <FormItem label="模型" field="model">
            <Select>
              <Select.Option value="gpt-4o">GPT-4o</Select.Option>
              <Select.Option value="gpt-4o-mini">GPT-4o Mini</Select.Option>
              <Select.Option value="gpt-4-turbo">GPT-4 Turbo</Select.Option>
              <Select.Option value="gpt-3.5-turbo">GPT-3.5 Turbo</Select.Option>
              <Select.Option value="claude-3-opus">Claude 3 Opus</Select.Option>
              <Select.Option value="claude-3-sonnet">Claude 3 Sonnet</Select.Option>
            </Select>
          </FormItem>

          <FormItem label="Temperature" field="temperature">
            <Select>
              <Select.Option value={0}>0 (最精确)</Select.Option>
              <Select.Option value={0.5}>0.5</Select.Option>
              <Select.Option value={0.7}>0.7 (默认)</Select.Option>
              <Select.Option value={1}>1 (最随机)</Select.Option>
            </Select>
          </FormItem>

          <FormItem label="系统提示词" field="systemPrompt">
            <TextArea
              placeholder="你是一个有帮助的AI助手..."
              autoSize={{ minRows: 4, maxRows: 10 }}
            />
          </FormItem>

          <FormItem>
            <div className="settings-actions">
              <Button type="primary" onClick={handleSave}>
                保存设置
              </Button>
              <Button onClick={handleReset}>
                重置默认
              </Button>
              <Button 
                type="outline"
                onClick={handleTestConnection}
                loading={testing}
                icon={testResult && (testResult.success ? <IconCheck /> : <IconClose />)}
                status={testResult ? (testResult.success ? "success" : "danger") : undefined}
              >
                测试连接
              </Button>
            </div>
          </FormItem>
        </Form>
      </div>
    </div>
  );
}

export default SettingsPage;
