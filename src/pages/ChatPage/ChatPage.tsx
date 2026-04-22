import { useState, useRef, useEffect } from "react";
import { Input, Button, Avatar, Spin } from "@arco-design/web-react";
import { IconSend, IconRobot } from "@arco-design/web-react/icon";
import { useChatStore } from "../../stores/chatStore";
import MessageItem from "../../components/MessageItem/MessageItem";
import "./ChatPage.css";

const { TextArea } = Input;

function ChatPage() {
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, isLoading, sendMessage, currentConversation } = useChatStore();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;
    
    const content = inputValue.trim();
    setInputValue("");
    await sendMessage(content);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-page">
      <div className="chat-header">
        <h2 className="chat-title">
          {currentConversation?.title || "新对话"}
        </h2>
      </div>
      
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-state">
            <IconRobot className="empty-icon" />
            <p>开始一段新的对话吧</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageItem key={message.id} message={message} />
          ))
        )}
        {isLoading && (
          <div className="message-item assistant">
            <Avatar className="message-avatar">
              <IconRobot />
            </Avatar>
            <div className="message-content">
              <Spin size={20} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <TextArea
          className="chat-input"
          placeholder="输入消息... (Enter发送, Shift+Enter换行)"
          value={inputValue}
          onChange={setInputValue}
          onKeyDown={handleKeyDown}
          autoSize={{ minRows: 1, maxRows: 6 }}
        />
        <Button
          type="primary"
          className="send-button"
          onClick={handleSend}
          loading={isLoading}
          disabled={!inputValue.trim()}
        >
          <IconSend />
        </Button>
      </div>
    </div>
  );
}

export default ChatPage;
