export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Only POST requests are allowed."
    });
  }

  return res.status(200).json({
    success: true,
    department: "AI CEO",
    message: "AI EMPIRE Backend is connected successfully."
  });
}
