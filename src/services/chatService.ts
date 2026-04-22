import { Message, ChatCompletionRequest } from "../types/chat";
import { useSettingsStore } from "../stores/settingsStore";

const isTauri = () => {
  return typeof window !== "undefined" && "__TAURI__" in window;
};

class ChatService {
  async sendMessage(content: string, history: Message[]): Promise<string> {
    const { settings } = useSettingsStore.getState();
    
    const messages = [
      { role: "system" as const, content: settings.systemPrompt },
      ...history.map((m) => ({ role: m.role, content: m.content })),
      { role: "user" as const, content },
    ];

    const request: ChatCompletionRequest = {
      model: settings.model,
      messages,
      temperature: settings.temperature,
    };

    if (!isTauri()) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return `这是一个模拟响应（开发模式）。\n\n你发送的消息是："${content}"\n\n请在Tauri桌面应用中配置API Key以获得真实响应。`;
    }

    const { invoke } = await import("@tauri-apps/api/core");
    
    try {
      const response = await invoke<string>("chat_completion", {
        baseUrl: settings.baseUrl,
        apiKey: settings.apiKey,
        request,
      });
      return response;
    } catch (error) {
      console.error("Chat completion error:", error);
      throw error;
    }
  }
}

export const chatService = new ChatService();
