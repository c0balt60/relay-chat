import { Message } from "../types/chat.types";

function MessageList({ messages }: { messages: Message[] }) {
    return (
        <div style={{ overflowY: "auto", padding: 12, flex: 1 }}>
            {messages.map((m) => (
                <MessageItem key={m.id} message={m} />
            ))}
        </div>
    );
}

function MessageItem({ message }: { message: Message }) {
  return (
    <div style={{ padding: "6px 0", display: "flex", justifyContent: "flex-start" }}>
      <div style={{ fontWeight: 600, color: "GrayText" }}>{message.author}</div>
      <div style={{ whiteSpace: "pre-wrap", padding: "0 5%" }}>{message.content}</div>
    </div>
  );
}

export default MessageList
