const { OpenAI } = require("openai");
const dotenv = require("dotenv");

dotenv.config();

const client = new OpenAI({
    baseURL: "https://router.huggingface.co/v1",
    apiKey: process.env.HF_TOKEN,
});

// -----------------------------
// CHAT WITH AI (Adam or Eve)
// -----------------------------
const chatWithAI = async (req, res) => {
    try {
        const { message, persona } = req.body;

        if (!message) {
            return res.status(400).json({ error: "Message is required" });
        }

        // Personality prompt
        let systemPrompt = "";

        if (persona === "adam") {
            systemPrompt =
                "You are Adam, a friendly, logical, slightly humorous male AI who chats like a real person.";
        } else if (persona === "eve") {
            systemPrompt =
                "You are Eve, a warm, caring, empathetic female AI who chats like a real human.";
        } else {
            systemPrompt = "You are a helpful AI assistant.";
        }

        const chatCompletion = await client.chat.completions.create({
    model: "meta-llama/Meta-Llama-3-8B-Instruct",
    messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
    ],
});


        const reply = chatCompletion.choices[0].message.content;

        res.json({ reply });
    } catch (error) {
        console.error("AI Chat Error:", error);
        res.status(500).json({ error: "Something went wrong" });
    }
};

module.exports = { chatWithAI };
