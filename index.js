const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

const TODOIST_TOKEN = process.env.TODOIST_TOKEN;
const PORT = process.env.PORT || 3000;

// Health check
app.get("/", (req, res) => {
  res.json({ status: "WhatsApp → Todoist webhook is running" });
});

// Twilio WhatsApp webhook
app.post("/webhook", async (req, res) => {
  try {
    const message = req.body.Body || "";
    const from = req.body.From || "";

    const senderName = req.body.ProfileName || from.replace("whatsapp:", "");

    console.log(`📩 Message from ${senderName}: ${message}`);

    const taskWithSender = `[${senderName}] ${message}`;
    await createTodoistTask(taskWithSender);
    console.log(`✅ Task created: ${taskWithSender}`);

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
      <Response>
        <Message>✅ Task added to Todoist: "${message}"</Message>
      </Response>`;
    res.type("text/xml").send(twiml);

  } catch (error) {
    console.error("❌ Error:", error.message);
    res.status(500).send("Internal Server Error");
  }
});

async function createTodoistTask(content) {
  const response = await axios.post(
    "https://api.todoist.com/api/v1/tasks",
    {
      content: content,
      due_string: "today",
      priority: 4,
    },
    {
      headers: {
        Authorization: `Bearer ${TODOIST_TOKEN}`,
        "Content-Type": "application/json",
      },
    }
  );
  return response.data;
}

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});