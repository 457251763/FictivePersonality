import { Message, ChatCompletionRequest } from "../types/chat";
import { useSettingsStore } from "../stores/settingsStore";

interface OpenAIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface OpenAIResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string | null;
  }>;
  error?: {
    message: string;
    type: string;
    code: string;
  };
}

class ChatService {
  private getEffectiveUrl(baseUrl: string, useProxy: boolean, proxyUrl: string): string {
    if (useProxy && proxyUrl) {
      return proxyUrl.replace(/\/$/, "");
    }
    return baseUrl.replace(/\/$/, "");
  }

  private async callOpenAIApi(
    baseUrl: string,
    apiKey: string,
    request: ChatCompletionRequest,
    useProxy: boolean = false,
    proxyUrl: string = ""
  ): Promise<string> {
    const effectiveUrl = this.getEffectiveUrl(baseUrl, useProxy, proxyUrl);
    const url = `${effectiveUrl}/chat/completions`;
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API请求失败 (${response.status}): ${errorText}`);
    }

    const data: OpenAIResponse = await response.json();

    if (data.error) {
      throw new Error(`API错误: ${data.error.message}`);
    }

    if (!data.choices || data.choices.length === 0) {
      throw new Error("API返回空响应");
    }

    return data.choices[0].message.content;
  }

  async sendMessage(content: string, history: Message[]): Promise<string> {
    const { settings } = useSettingsStore.getState();

    if (!settings.apiKey) {
      throw new Error("请先在设置页面配置 API Key");
    }

    const messages: OpenAIMessage[] = [
      { role: "system", content: settings.systemPrompt },
      ...history.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user", content },
    ];

    const request: ChatCompletionRequest = {
      model: settings.model,
      messages,
      temperature: settings.temperature,
    };

    try {
      return await this.callOpenAIApi(
        settings.baseUrl,
        settings.apiKey,
        request,
        settings.useProxy,
        settings.proxyUrl
      );
    } catch (error) {
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new Error(
          "网络请求失败，可能是CORS限制。请尝试：\n1. 启用代理选项\n2. 使用支持CORS的API代理\n3. 在Tauri桌面应用中使用"
        );
      }
      throw error;
    }
  }

  async testConnection(
    baseUrl: string,
    apiKey: string,
    model: string,
    useProxy: boolean = false,
    proxyUrl: string = ""
  ): Promise<{ success: boolean; error?: string }> {
    try {
      await this.callOpenAIApi(
        baseUrl,
        apiKey,
        {
          model,
          messages: [{ role: "user", content: "Hi" }],
          temperature: 0.7,
        },
        useProxy,
        proxyUrl
      );
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : "连接测试失败" 
      };
    }
  }
}

export const chatService = new ChatService();
