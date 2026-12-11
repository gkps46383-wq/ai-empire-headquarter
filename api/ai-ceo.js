export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Only POST requests are allowed."
    });
  }

  try {
    const { message } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid message."
      });
    }

    return res.status(200).json({
      success: true,
      department: "AI CEO",
      mode: "Demo",
      reply:
        "AI CEO Demo Mode: Your request has been received. " +
        "No external action has been performed. " +
        "Founder approval is required before any action."
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error."
    });
  }
}
