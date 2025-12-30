import { listen } from "@tauri-apps/api/event";
import "./App.css";
import Chat from "./components/chat";
import { Message } from "./types/chat.types";

listen<Message[]>(
  "message",
  (event) => {
    console.log("messages", event)
  }
)

function App() {
  return (
    <main className="container">
      <div className="background" />

        <Chat/>

    </main>
  );
}

export default App;
