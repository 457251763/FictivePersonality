import { Avatar } from "@arco-design/web-react";
import { IconUser, IconRobot } from "@arco-design/web-react/icon";
import { Message } from "../../types/chat";
import "./MessageItem.css";

interface MessageItemProps {
  message: Message;
}

function MessageItem({ message }: MessageItemProps) {
  const isUser = message.role === "user";

  return (
    <div className={`message-item ${message.role}`}>
      <Avatar className="message-avatar">
        {isUser ? <IconUser /> : <IconRobot />}
      </Avatar>
      <div className="message-content">
        <div className="message-text">{message.content}</div>
        <div className="message-time">
          {new Date(message.timestamp).toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}

export default MessageItem;
