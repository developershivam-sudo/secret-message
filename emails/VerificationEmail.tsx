interface VerificationEmailProps {
  username: string;
  otp: string;
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export default function VerificationEmail({ username, otp }: VerificationEmailProps) {
  const safeUsername = escapeHtml(username);
  const safeOtp = escapeHtml(otp);

  return `<!doctype html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="UTF-8">
    <title>Verification Code</title>
  </head>
  <body style="margin:0;padding:24px;font-family:Roboto,Verdana,sans-serif;color:#111827">
    <div style="max-width:600px;margin:0 auto">
      <p style="display:none">Here's your verification code: ${safeOtp}</p>
      <h2>Hello ${safeUsername},</h2>
      <p>Thank you for registering. Please use the following verification code to complete your registration:</p>
      <p style="font-size:20px;font-weight:700">${safeOtp}</p>
      <p>If you did not request this code, please ignore this email.</p>
      <a href="http://localhost:3000/verify/\${usename}" style="color:#61dafb">Verify here</a>
    </div>
  </body>
</html>`;
}