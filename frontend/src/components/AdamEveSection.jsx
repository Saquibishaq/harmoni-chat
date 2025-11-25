import React from "react";
import { useNavigate } from "react-router-dom";
import "./AdamEveSection.css";  // optional if you want custom styles

export default function AdamEveSection() {
  const navigate = useNavigate();

  return (
    <section className="ai-section">
      <h2 className="section-title">Talk to AI Girlfriend / Boyfriend</h2>

      <div className="ai-choice-container">
        <div className="ai-card" onClick={() => navigate("/chat/adam")}>
          <img src="/adam.png" alt="Adam" className="ai-avatar" />
          <h3>Adam</h3>
          <p>Your AI Boyfriend</p>
        </div>

        <div className="ai-card" onClick={() => navigate("/chat/eve")}>
          <img src="/eve.png" alt="Eve" className="ai-avatar" />
          <h3>Eve</h3>
          <p>Your AI Girlfriend</p>
        </div>
      </div>
    </section>
  );
}
