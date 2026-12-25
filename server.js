// نمونه بک‌اند Node.js؛ کلید API فقط در متغیر محیطی سرور قرار بگیرد.
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.post("/api/chat", async (req, res) => {
  try {
    const message = String(req.body?.message || "").slice(0, 12000);
    if (!message) return res.status(400).json({ error: "پیام خالی است." });
    if (!process.env.OPENAI_API_KEY) return res.status(500).json({ error: "کلید API روی سرور تنظیم نشده است." });

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions: "تو دستیار فارسی ARVAN AI هستی. واضح، مودب و مفید پاسخ بده.",
        input: message
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) return res.status(upstream.status).json({ error: "خطا از سرویس هوش مصنوعی." });
    const reply = (data.output || []).flatMap(x => x.content || [])
      .filter(x => x.type === "output_text").map(x => x.text).join("\n");
    res.json({ reply: reply || "پاسخی دریافت نشد." });
  } catch {
    res.status(500).json({ error: "خطای داخلی سرور." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`ARVAN backend listening on ${port}`));
