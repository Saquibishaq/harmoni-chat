import React, { useState } from "react";
import { chatWithAI } from "../api/chatApi";

const AiChatWidget = ({ character }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages([...messages, userMessage]);

    const response = await chatWithAI(input, character);
    const aiMessage = { sender: "ai", text: response.reply };

    setMessages((prev) => [...prev, aiMessage]);
    setInput("");
  };

  return (
    <div className="chat-widget-container">
      <h2>Chat with {character === "adam" ? "Adam" : "Eve"}</h2>
      <div className="chat-box">
        {messages.map((msg, idx) => (
          <p key={idx} className={msg.sender}>
            {msg.text}
          </p>
        ))}
      </div>

      <div className="chat-input">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Say something..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
};

export default AiChatWidget;
