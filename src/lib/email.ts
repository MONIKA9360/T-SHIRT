import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: Number(process.env.EMAIL_SERVER_PORT) || 587,
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

export async function sendOtpEmail(to: string, otp: string) {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to,
    subject: "Your FABRIKS Verification Code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; text-align: center;">
        <h1 style="color: #171717; letter-spacing: 2px;">FABRIKS</h1>
        <p style="color: #555; font-size: 16px;">Here is your secure One-Time Password to access your account:</p>
        <h2 style="font-size: 32px; letter-spacing: 4px; color: #000; padding: 10px 20px; background: #f4f4f4; border-radius: 8px; display: inline-block;">${otp}</h2>
        <p style="color: #888; font-size: 14px; margin-top: 20px;">This code will expire in 10 minutes. Please do not share it with anyone.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Error sending email", error);
    return { success: false, error };
  }
}
