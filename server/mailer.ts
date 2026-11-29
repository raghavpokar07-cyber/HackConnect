import nodemailer from "nodemailer";

export type SmtpSettings = {
  host: string;
  port: number;
  username: string;
  password: string;
  from: string;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

export async function sendPasswordResetEmail(
  settings: SmtpSettings,
  recipient: string,
  resetUrl: string,
) {
  const transporter = nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.port === 465,
    requireTLS: settings.port !== 465,
    auth: { user: settings.username, pass: settings.password },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  try {
    const escapedUrl = escapeHtml(resetUrl);
    await transporter.sendMail({
      from: settings.from,
      to: recipient,
      subject: "Reset your HackConnect password",
      text: [
        "We received a request to reset your HackConnect password.",
        `Use this link within 1 hour: ${resetUrl}`,
        "If you did not request a reset, you can ignore this email.",
      ].join("\n\n"),
      html: `<p>We received a request to reset your HackConnect password.</p><p><a href="${escapedUrl}">Reset your password</a></p><p>This link expires in 1 hour.</p><p>If you did not request a reset, you can ignore this email.</p>`,
    });
  } finally {
    transporter.close();
  }
}
