import tls from "node:tls";

const GMAIL_HOST = "smtp.gmail.com";
const GMAIL_PORT = 465;
const RECIPIENT_EMAIL = "sujalshah593@gmail.com";

export interface CallBookingEmailData {
  name: string;
  email: string;
  phone: string;
  bookingDate: string;
  bookingTime: string;
  discussion: string;
  submittedAt: string;
}

export interface ContactMessageEmailData {
  name: string;
  email?: string;
  message: string;
  submittedAt: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function stripQuotes(value: string | undefined): string {
  if (!value) return "";
  return value.trim().replace(/^['"]|['"]$/g, "").trim();
}

function formatReadableDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function buildEmailHtml(data: CallBookingEmailData): string {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safePhone = escapeHtml(data.phone);
  const telHref = `tel:${encodeURIComponent(data.phone.replace(/\s+/g, ""))}`;
  const mailtoHref = `mailto:${encodeURIComponent(data.email)}?subject=${encodeURIComponent(
    `Re: Call Request (${formatReadableDate(data.bookingDate)} · ${data.bookingTime} IST)`
  )}`;
  const safeDate = escapeHtml(formatReadableDate(data.bookingDate));
  const safeTime = escapeHtml(`${data.bookingTime} IST`);
  const safeDiscussion = data.discussion
    ? escapeHtml(data.discussion).replace(/\n/g, "<br />")
    : '<span style="color:#71717a;">Not specified</span>';
  const safeTimestamp = escapeHtml(data.submittedAt);

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Call Request</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#171717;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e4e4f7;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:28px 28px 20px;border-bottom:1px solid #f4f4f5;">
                <p style="margin:0 0 6px;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#2563eb;">
                  Portfolio · Book a Call
                </p>
                <h1 style="margin:0;font-size:22px;font-weight:700;line-height:1.3;color:#171717;">
                  New call request from ${safeName}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;width:140px;font-size:13px;color:#71717a;">Full name</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:14px;font-weight:600;color:#171717;">${safeName}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:13px;color:#71717a;">Email address</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:14px;color:#171717;">
                      <a href="mailto:${safeEmail}" style="color:#2563eb;text-decoration:none;">${safeEmail}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:13px;color:#71717a;">Phone number</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:14px;color:#171717;">
                      <a href="${telHref}" style="color:#2563eb;text-decoration:none;font-weight:500;">${safePhone}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:13px;color:#71717a;">Selected date</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:14px;font-weight:600;color:#171717;">${safeDate}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:13px;color:#71717a;">Selected time</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:14px;font-weight:600;color:#171717;">${safeTime}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;vertical-align:top;font-size:13px;color:#71717a;">Discussion topic</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:14px;line-height:1.5;color:#171717;">${safeDiscussion}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;font-size:13px;color:#71717a;">Submitted at</td>
                    <td style="padding:10px 0;font-size:13px;color:#52525b;">${safeTimestamp}</td>
                  </tr>
                </table>

                <table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:24px;">
                  <tr>
                    <td style="padding-right:10px;">
                      <a href="${telHref}" style="display:inline-block;padding:11px 18px;background-color:#2563eb;color:#ffffff;font-size:13px;font-weight:600;text-decoration:none;border-radius:10px;">
                        Call Now
                      </a>
                    </td>
                    <td>
                      <a href="${mailtoHref}" style="display:inline-block;padding:11px 18px;background-color:#171717;color:#ffffff;font-size:13px;font-weight:600;text-decoration:none;border-radius:10px;">
                        Reply by Email
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

class SmtpConnection {
  private socket: tls.TLSSocket;
  private buffer = "";
  private waiter: {
    expectedCode: number;
    resolve: (res: string) => void;
    reject: (err: Error) => void;
  } | null = null;

  constructor(socket: tls.TLSSocket) {
    this.socket = socket;
    this.socket.on("data", (chunk: Buffer) => {
      this.buffer += chunk.toString("utf8");
      this.flush();
    });
    this.socket.on("error", (err: Error) => {
      if (this.waiter) {
        const w = this.waiter;
        this.waiter = null;
        w.reject(err);
      }
    });
  }

  private flush() {
    if (!this.waiter) return;
    const lines = this.buffer.split("\r\n");
    for (let i = lines.length - 2; i >= 0; i -= 1) {
      const line = lines[i];
      if (/^\d{3} /.test(line)) {
        const code = Number(line.slice(0, 3));
        const full = this.buffer;
        this.buffer = "";
        const w = this.waiter;
        this.waiter = null;
        if (code === w.expectedCode) {
          w.resolve(full);
        } else {
          w.reject(new Error(`SMTP expected ${w.expectedCode}, got ${code}: ${full.trim()}`));
        }
        return;
      }
    }
  }

  command(cmd: string | null, expectedCode: number): Promise<string> {
    return new Promise((resolve, reject) => {
      this.waiter = { expectedCode, resolve, reject };
      if (cmd !== null) {
        this.socket.write(`${cmd}\r\n`);
      }
      this.flush();
    });
  }

  close() {
    if (!this.socket.destroyed) {
      this.socket.end();
    }
  }
}

function buildContactEmailHtml(data: ContactMessageEmailData): string {
  const safeName = escapeHtml(data.name);
  const safeEmail = data.email ? escapeHtml(data.email) : "";
  const safeMessage = escapeHtml(data.message).replace(/\n/g, "<br />");
  const safeTimestamp = escapeHtml(data.submittedAt);
  const mailtoHref = data.email
    ? `mailto:${encodeURIComponent(data.email)}?subject=${encodeURIComponent(
        "Re: Your message on my portfolio"
      )}`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Portfolio Message</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#171717;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="height:4px;background-color:#2563eb;"></td>
            </tr>
            <tr>
              <td style="padding:26px 28px 18px;border-bottom:1px solid #f4f4f5;">
                <p style="margin:0 0 6px;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#2563eb;">
                  Portfolio · Say Hi
                </p>
                <h1 style="margin:0;font-size:22px;font-weight:700;line-height:1.3;color:#171717;">
                  New portfolio message from ${safeName}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;width:130px;font-size:13px;color:#71717a;">Full name</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:14px;font-weight:600;color:#171717;">${safeName}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:13px;color:#71717a;">Email address</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:14px;color:#171717;">
                      ${
                        safeEmail
                          ? `<a href="mailto:${safeEmail}" style="color:#2563eb;text-decoration:none;">${safeEmail}</a>`
                          : '<span style="color:#71717a;">Not provided</span>'
                      }
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;vertical-align:top;font-size:13px;color:#71717a;">Message</td>
                    <td style="padding:10px 0;border-bottom:1px solid #f4f4f5;font-size:14px;line-height:1.6;color:#171717;">${safeMessage}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;font-size:13px;color:#71717a;">Submitted at</td>
                    <td style="padding:10px 0;font-size:13px;color:#52525b;">${safeTimestamp}</td>
                  </tr>
                </table>

                ${
                  mailtoHref
                    ? `<table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:24px;">
                  <tr>
                    <td>
                      <a href="${mailtoHref}" style="display:inline-block;padding:11px 18px;background-color:#2563eb;color:#ffffff;font-size:13px;font-weight:600;text-decoration:none;border-radius:10px;">
                        Reply by Email
                      </a>
                    </td>
                  </tr>
                </table>`
                    : ""
                }
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function sendHtmlEmail({
  senderLabel,
  subject,
  replyTo,
  html,
}: {
  senderLabel: string;
  subject: string;
  replyTo?: string;
  html: string;
}): Promise<void> {
  const gmailUser = stripQuotes(process.env.GMAIL_USER) || RECIPIENT_EMAIL;
  const gmailPass = stripQuotes(process.env.GMAIL_APP_PASSWORD).replace(/\s+/g, "");

  if (!gmailUser || !gmailPass) {
    throw new Error("GMAIL_USER or GMAIL_APP_PASSWORD is not configured.");
  }

  const headers = [
    `From: "${sanitizeHeader(senderLabel)}" <${gmailUser}>`,
    `To: <${RECIPIENT_EMAIL}>`,
  ];
  if (replyTo) {
    headers.push(`Reply-To: <${sanitizeHeader(replyTo)}>`);
  }
  headers.push(
    `Subject: ${sanitizeHeader(subject)}`,
    "MIME-Version: 1.0",
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(html, "utf8").toString("base64").replace(/(.{76})/g, "$1\r\n")
  );
  const mimeMessage = headers.join("\r\n");

  const socket = await new Promise<tls.TLSSocket>((resolve, reject) => {
    const conn = tls.connect(
      {
        host: GMAIL_HOST,
        port: GMAIL_PORT,
        servername: GMAIL_HOST,
        timeout: 12_000,
      },
      () => resolve(conn)
    );
    conn.once("error", reject);
    conn.once("timeout", () => {
      conn.destroy(new Error("SMTP connection timed out."));
    });
  });

  const smtp = new SmtpConnection(socket);

  try {
    await smtp.command(null, 220);
    await smtp.command("EHLO localhost", 250);
    await smtp.command("AUTH LOGIN", 334);
    await smtp.command(Buffer.from(gmailUser, "utf8").toString("base64"), 334);
    await smtp.command(Buffer.from(gmailPass, "utf8").toString("base64"), 235);
    await smtp.command(`MAIL FROM:<${gmailUser}>`, 250);
    await smtp.command(`RCPT TO:<${RECIPIENT_EMAIL}>`, 250);
    await smtp.command("DATA", 354);
    await smtp.command(`${mimeMessage}\r\n.`, 250);
    await smtp.command("QUIT", 221);
  } finally {
    smtp.close();
  }
}

export async function sendCallBookingEmail(data: CallBookingEmailData): Promise<void> {
  await sendHtmlEmail({
    senderLabel: "Portfolio Booking",
    subject: `New call request from ${data.name}`,
    replyTo: data.email,
    html: buildEmailHtml(data),
  });
}

export async function sendContactMessageEmail(data: ContactMessageEmailData): Promise<void> {
  await sendHtmlEmail({
    senderLabel: "Portfolio Contact",
    subject: `New portfolio message from ${data.name}`,
    replyTo: data.email || undefined,
    html: buildContactEmailHtml(data),
  });
}
