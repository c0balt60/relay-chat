import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useEffect, useState } from "react";
import { Message } from "../types/chat.types";
import InputBar from "./input-bar";
import MessageList from "./message-list";

const initMsgs: Message[] = [
    {
        id: "first",
        channel_id: "id-0",
        author: "c0balt",
        content: "Initial message",
        createdAt: Date.now() - 60_000,
    },
];

function Chat() {
    const [messages, setMessages] = useState<Message[]>(initMsgs)

    // TODO: Implement channel messages

    async function sendMessage(msg: Message) {
        await invoke("send_message", {
            id: msg.id,
            channelId: msg.channel_id,
            author: msg.author,
            content: msg.content,
            createAt: msg.createdAt
        })
    }

    // Receive new message event
    useEffect(() => {
        const unlisten = listen<Message>("message:new", (e) => {
            console.log(e.payload)
            const msg: Message = e.payload
            setMessages((prev) => [...prev, msg])
        })

        return () => {
            unlisten.then((f) => f())
        }
    }, [])

    return (
        <div className="chat">
            <MessageList messages={messages} />
            <InputBar onSend={(content) => {
                if (content.length < 1) { return }
                const msg: Message = {
                    id: crypto.randomUUID(),
                    channel_id: crypto.randomUUID(),
                    author: "c0balt",
                    content,
                    createdAt: Date.now(),
                };
                sendMessage(msg)
                setMessages((prev) => [...prev, msg])
            }}/>
        </div>
   );
}

export default Chat
