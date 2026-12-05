export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Only POST requests are allowed."
    });
  }

  try {
    const message = req.body?.message;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 3000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid message."
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is missing."
      });
    }

    const geminiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are the AI CEO of AI EMPIRE. Help the Founder with business planning, management and analysis. Be honest and practical. Never claim to have completed an action that you have not completed. Never spend money or take external actions. Always ask the Founder for approval before any real-world action."
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: message.trim() }]
          }],
          generationConfig: {
            maxOutputTokens: 600
          }
        })
      }
    );

    const data = await geminiResponse.json();

    if (!geminiResponse.ok) {
      console.error("Gemini error:", data.error?.message);

      return res.status(502).json({
        success: false,
        message: "Gemini could not process the request."
      });
    }

    const reply = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return res.status(502).json({
        success: false,
        message: "Gemini returned an empty response."
      });
    }

    return res.status(200).json({
      success: true,
      department: "AI CEO",
      reply
    });

  } catch (error) {
    console.error("AI CEO error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error."
    });
  }
}
