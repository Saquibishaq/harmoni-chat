import React, { useState } from "react";
import axios from "axios";
import "./AiPartnerSection.css";

const AiPartnerSection = () => {
  const [persona, setPersona] = useState("adam");
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");

  const sendMessage = async () => {
    if (!message.trim()) return;

    try {
      const res = await axios.post("http://localhost:5003/api/ai/chat", {
        message,
        persona,
      });
      setReply(res.data.reply);
    } catch (error) {
      console.error(error);
      setReply("Something went wrong.");
    }
  };

  return (
    <div className="ai-partner-container">
      <h2 className="ai-title">Talk to Your AI Partner ❤️</h2>

      <div className="persona-buttons">
        <button
          className={persona === "adam" ? "active" : ""}
          onClick={() => setPersona("adam")}
        >
          Adam (Boyfriend)
        </button>

        <button
          className={persona === "eve" ? "active" : ""}
          onClick={() => setPersona("eve")}
        >
          Eve (Girlfriend)
        </button>
      </div>

      <div className="message-box">
        <input
          type="text"
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <button className="send-btn" onClick={sendMessage}>Send</button>
      </div>

      {reply && (
        <div className="ai-reply">
          <p>{reply}</p>
        </div>
      )}
    </div>
  );
};

export default AiPartnerSection;
