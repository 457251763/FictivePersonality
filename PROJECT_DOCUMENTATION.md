# Fictive Personality - 大模型对话桌面应用

## 项目概述

Fictive Personality 是一个基于 Tauri + React + TypeScript 开发的跨平台桌面应用，专门用于与大语言模型进行对话交互。应用采用现代化的桌面应用架构，结合了 Web 技术的灵活性和原生应用的性能优势。

**核心架构**：前端独立部署 + Tauri可选增强

**技术栈**：
- **前端**：React 18 + TypeScript + Vite
- **UI框架**：Arco Design
- **状态管理**：Zustand
- **路由**：React Router
- **后端**：Rust (Tauri，可选)
- **构建工具**：pnpm
- **部署**：支持 Docker、Web、Tauri 桌面应用多种方式

## 功能特性

### 核心功能
- 💬 **智能对话** - 支持与多种大语言模型进行对话
- 🔧 **多模型支持** - OpenAI GPT、Anthropic Claude 等主流模型
- ⚙️ **配置管理** - 灵活的 API 配置和模型参数设置
- 💾 **对话历史** - 自动保存和管理对话记录
- 🎨 **现代化UI** - 响应式设计，美观易用的界面
- 🔌 **代理支持** - 可配置代理解决 CORS 跨域问题
- ✅ **连接测试** - 一键测试 API 连接是否正常

### 技术特性
- 🚀 **独立部署** - 前端可完全独立作为 Web 应用部署
- 📦 **容器化** - 支持 Docker 一键部署
- 🖥️ **跨平台** - Windows、macOS、Linux 全平台支持（通过 Tauri）
- 🔒 **安全性** - 本地数据存储，API Key 安全加密
-  **热重载** - 开发环境热更新，高效开发

## 项目结构

```
FictivePersonality/
├── src/                          # 前端源代码
│   ├── components/               # 可复用组件
│   │   ├── MessageItem/          # 消息显示组件
│   │   └── Sidebar/              # 侧边栏导航组件
│   ├── layouts/                  # 布局组件
│   │   └── MainLayout/           # 主布局组件
│   ├── pages/                    # 页面组件
│   │   ├── ChatPage/             # 对话页面
│   │   └── SettingsPage/         # 设置页面
│   ├── services/                 # API服务层
│   │   └── chatService.ts        # 聊天API服务（前端直调）
│   ├── stores/                   # 状态管理
│   │   ├── chatStore.ts          # 对话状态管理
│   │   └── settingsStore.ts      # 设置状态管理
│   ├── types/                    # TypeScript类型定义
│   └── styles/                   # 全局样式
├── src-tauri/                    # Tauri后端（可选增强）
│   ├── src/
│   │   └── commands/
│   │       └── chat.rs           # 聊天API命令
│   ├── Cargo.toml                # Rust依赖配置
│   └── tauri.conf.json           # Tauri应用配置
├── Dockerfile                    # Docker镜像构建
├── docker-compose.yml            # Docker编排配置
├── nginx.conf                    # Nginx服务器配置
└── 配置文件...
```

## 核心模块设计

### 1. 前端架构 (React + TypeScript)

#### 状态管理 - Zustand
```typescript
// stores/chatStore.ts
interface ChatStore extends ChatState {
  currentConversation: Conversation | null;
  createConversation: () => void;
  deleteConversation: (id: string) => void;
  sendMessage: (content: string) => Promise<void>;
}
```

**设计特点**：
- 类型安全的全局状态管理
- 自动持久化到本地存储
- 支持异步操作和错误处理

#### 组件架构
- **布局组件**：MainLayout 提供侧边栏+内容区的标准布局
- **页面组件**：ChatPage 和 SettingsPage 分别处理对话和设置功能
- **原子组件**：MessageItem、Sidebar 等可复用组件

#### 路由系统
```typescript
// App.tsx
<Routes>
  <Route path="/" element={<ChatPage />} />
  <Route path="/settings" element={<SettingsPage />} />
</Routes>
```

### 2. 服务层设计（前端直调API）

#### API 服务抽象
```typescript
// services/chatService.ts
class ChatService {
  private async callOpenAIApi(
    baseUrl: string,
    apiKey: string,
    request: ChatCompletionRequest,
    useProxy: boolean = false,
    proxyUrl: string = ""
  ): Promise<string> {
    // 根据是否启用代理选择目标URL
    const effectiveUrl = useProxy && proxyUrl ? proxyUrl : baseUrl;
    const url = `${effectiveUrl}/chat/completions`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(request),
    });
    // ...
  }

  async sendMessage(content: string, history: Message[]): Promise<string> {
    const { settings } = useSettingsStore.getState();

    if (!settings.apiKey) {
      throw new Error("请先在设置页面配置 API Key");
    }
    // ...
  }

  async testConnection(...): Promise<{ success: boolean; error?: string }> {
    // API连接测试
  }
}
```

**设计优势**：
- 前端直接调用API，无需经过Tauri后端
- 支持代理配置，解决CORS跨域限制
- 独立部署为Web应用
- 完善的错误处理和用户提示

### 3. 后端架构 (Rust + Tauri，可选)

#### 命令系统
```rust
// src-tauri/src/commands/chat.rs
#[tauri::command]
pub async fn chat_completion(
    base_url: String,
    api_key: String,
    request: ChatCompletionRequest,
) -> Result<String, String> {
    let client = reqwest::Client::new();
    let url = format!("{}/chat/completions", base_url.trim_end_matches('/'));

    let response = client
        .post(&url)
        .json(&request)
        .header("Authorization", format!("Bearer {}", api_key))
        .send()
        .await?;

    let completion: ChatCompletionResponse = response.json().await?;
    Ok(completion.choices[0].message.content.clone())
}

#[tauri::command]
pub fn get_app_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

#[tauri::command]
pub fn get_platform_info() -> PlatformInfo {
    PlatformInfo {
        os: std::env::consts::OS.to_string(),
        arch: std::env::consts::ARCH.to_string(),
    }
}
```

**技术特点**：
- Tauri后端作为可选增强功能
- 保留本地代理调用能力
- 提供平台信息和版本查询

## 数据流设计

### 对话流程（前端直调）
```
用户输入 → ChatPage组件 → chatStore.sendMessage() → chatService →
浏览器fetch → 大模型API → 响应处理 → 状态更新 → UI渲染
```

### 代理模式流程
```
用户输入 → chatService → 判断useProxy →
  ├─ false: 直接调用 baseUrl
  └─ true: 通过 proxyUrl 调用（解决CORS）
```

### 状态管理流程
```
UI事件 → Zustand Action → 状态更新 → 持久化存储 → UI重渲染
```

## 配置说明

### 开发环境配置
```bash
# 安装依赖
pnpm install

# 前端独立开发（推荐）
pnpm dev

# Tauri桌面应用开发
pnpm tauri:dev

# 类型检查
pnpm typecheck
```

### 构建和部署
```bash
# 前端独立构建
pnpm build:web

# Tauri桌面应用构建
pnpm tauri:build

# Docker部署
docker-compose up -d
```

### API 配置
在设置页面配置以下参数：
- **API提供商**：OpenAI、Anthropic 或自定义
- **Base URL**：API服务地址（默认：https://api.openai.com/v1）
- **API Key**：你的认证密钥
- **使用代理**：启用后可解决CORS跨域问题
- **代理 URL**：CORS代理服务地址
- **模型选择**：GPT-4o、Claude-3 等
- **Temperature**：响应随机性（0-1）
- **系统提示词**：自定义AI角色

## 部署说明

### 1. 前端独立部署（Web）

**开发模式**
```bash
pnpm dev          # 开发服务器
pnpm serve       # 预览生产构建
```

**构建生产版本**
```bash
pnpm build:web   # 构建到 dist/ 目录
```

**Vite 开发服务器代理配置**
```typescript
proxy: {
  "/api/openai": {
    target: "https://api.openai.com",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/openai/, ""),
  },
  "/api/anthropic": {
    target: "https://api.anthropic.com",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/anthropic/, ""),
  },
}
```

### 2. Docker 部署

**Dockerfile**
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
RUN npm install -g pnpm && pnpm install --frozen-lockfile
COPY . .
RUN pnpm build:web

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

**启动服务**
```bash
docker-compose up -d
# 访问 http://localhost:3000
```

**Nginx配置特点**
- SPA 路由支持（`try_files $uri $uri/ /index.html`）
- 静态资源缓存（1年）
- Gzip 压缩
- 安全响应头

### 3. Tauri 桌面应用

```bash
# 开发模式
pnpm tauri:dev

# 生产构建
pnpm tauri:build

# 平台特定构建
pnpm tauri:build --target x86_64-pc-windows-msvc  # Windows
pnpm tauri:build --target aarch64-apple-darwin     # macOS
pnpm tauri:build --target x86_64-unknown-linux-gnu  # Linux
```

## 开发指南

### 添加新功能
1. **定义类型**：在 `src/types/` 中添加TypeScript类型
2. **创建组件**：在对应目录添加React组件
3. **状态管理**：在 `src/stores/` 中扩展状态逻辑
4. **路由配置**：在 `App.tsx` 中添加页面路由

### 代码规范
- 使用 TypeScript 严格模式
- 组件采用函数式组件 + Hooks
- 状态管理使用 Zustand
- CSS 采用 CSS Modules 或独立 CSS 文件
- 遵循 React 最佳实践

### API 调用流程
1. 用户在设置页面配置 API Key
2. 调用 `chatService.testConnection()` 测试连接
3. 连接成功后，通过 `chatService.sendMessage()` 发送消息
4. 如遇 CORS 问题，启用代理配置

## 故障排除

### 常见问题
1. **CORS跨域错误**：启用"使用代理"选项，配置代理URL
2. **API调用失败**：检查 API Key、Base URL、网络连接
3. **Rust环境问题**：确保已安装Rust和Cargo
4. **构建错误**：清理缓存 `pnpm tauri clean`
5. **图标问题**：重新生成图标 `pnpm tauri icon app-icon.png`

### 调试技巧
- 使用浏览器开发者工具查看网络请求
- 前端独立运行时可通过 Vite 代理调试
- Tauri 开发模式自动打开开发者工具
- 查看控制台日志定位问题

## 架构优势

### 前端独立部署
- **灵活性**：可部署到任意 Web 服务器或 CDN
- **低成本**：无需为每个用户部署桌面应用
- **易更新**：前端更新即时生效，无需用户下载安装
- **可扩展**：轻松扩展到移动端 PWA

### Docker 支持
- **一致性**：开发、测试、生产环境一致
- **隔离性**：环境依赖互不干扰
- **可复制**：一条命令即可启动服务

### Tauri 桌面应用（可选）
- **原生体验**：系统级窗口管理和集成
- **离线可用**：不依赖网络连接（需本地API服务）
- **系统集成**：支持系统托盘、快捷键等

## 未来规划

### 功能扩展
- [ ] 流式响应支持
- [ ] 多会话标签页
- [ ] 消息导出功能
- [ ] 主题切换
- [ ] 插件系统

### 技术优化
- [ ] 性能监控
- [ ] 错误上报
- [ ] 自动更新
- [ ] 国际化支持

## 贡献指南

欢迎提交 Issue 和 Pull Request！请确保：
- 代码符合项目编码规范
- 添加相应的测试用例
- 更新相关文档
- 通过代码审查

## 许可证

本项目采用 MIT 许可证。

---

**项目维护者**：yaoyuanchen
**联系方式**：457251763@qq.com
**创建时间**：2026年4月
**版本**：v0.1.0