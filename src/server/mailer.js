import nodemailer from "nodemailer";

function smtpConfig() {
  if (process.env.SMTP_URL) {
    return {
      url: process.env.SMTP_URL.trim(),
      fromUser: process.env.SMTP_USER?.trim() || "",
      port: Number(String(process.env.SMTP_PORT || 465).trim()) || 465,
      secure: /^(true|1|yes)$/i.test(String(process.env.SMTP_SECURE || "true").trim()),
    };
  }
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = String(process.env.SMTP_PASS || "").replace(/[\r\n]/g, "");
  if (!host || !user || !pass) return null;
  const port = Number(String(process.env.SMTP_PORT || 465).trim()) || 465;
  const secureEnv = process.env.SMTP_SECURE;
  const secure =
    secureEnv !== undefined && String(secureEnv).trim() !== ""
      ? /^(true|1|yes)$/i.test(String(secureEnv).trim())
      : port === 465;
  return {
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    tls: { minVersion: "TLSv1.2" },
  };
}

export function mailerStatus() {
  const adminEmail =
    process.env.NOTIFY_EMAIL?.trim() || process.env.ADMIN_EMAIL?.trim() || "";
  if (process.env.RESEND_API_KEY?.trim()) {
    return {
      configured: true,
      provider: "resend",
      from:
        process.env.EMAIL_FROM?.trim() ||
        process.env.RESEND_FROM?.trim() ||
        "Portfolio <onboarding@resend.dev>",
      adminEmail,
      port: null,
      secure: true,
    };
  }
  const smtp = smtpConfig();
  if (smtp) {
    return {
      configured: true,
      provider: "smtp",
      from:
        process.env.EMAIL_FROM?.trim() ||
        process.env.SMTP_FROM?.trim() ||
        smtp.auth?.user ||
        smtp.fromUser ||
        "",
      adminEmail,
      port: smtp.port,
      secure: smtp.secure,
    };
  }
  return {
    configured: false,
    provider: "none",
    from: "",
    adminEmail,
    port: null,
    secure: false,
  };
}

export function resolveOwnerEmail(site, kind = "resume") {
  const envEmail =
    process.env.NOTIFY_EMAIL?.trim() || process.env.ADMIN_EMAIL?.trim() || "";
  const override = site?.resume?.notificationEmail?.trim() || "";
  if (kind === "contact") {
    return envEmail || override || site?.personalInfo?.contact?.email?.trim() || "";
  }
  return override || envEmail || site?.personalInfo?.contact?.email?.trim() || "";
}

async function sendViaResend({ to, subject, text, html, replyTo, attachments }) {
  const { from } = mailerStatus();
  const payload = {
    from,
    to: Array.isArray(to) ? to : [to],
    subject,
    text,
    html,
  };
  if (replyTo) payload.reply_to = replyTo;
  if (attachments?.length) {
    payload.attachments = attachments.map((a) => ({
      filename: a.filename,
      content: Buffer.from(a.content).toString("base64"),
    }));
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body?.message || body?.error || `Resend HTTP ${res.status}`);
  }
  return body;
}

async function sendViaSmtp({ to, subject, text, html, replyTo, attachments }) {
  const cfg = smtpConfig();
  if (!cfg) throw new Error("SMTP configuration is incomplete.");
  const { from } = mailerStatus();
  if (!from) throw new Error("SMTP sender email (SMTP_USER or EMAIL_FROM) is missing.");
  const transporter = cfg.url
    ? nodemailer.createTransport(cfg.url)
    : nodemailer.createTransport({
        host: cfg.host,
        port: cfg.port,
        secure: cfg.secure,
        auth: cfg.auth,
        connectionTimeout: cfg.connectionTimeout,
        greetingTimeout: cfg.greetingTimeout,
        socketTimeout: cfg.socketTimeout,
        tls: cfg.tls,
      });
  try {
    return await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html,
      ...(replyTo ? { replyTo } : {}),
      ...(attachments?.length ? { attachments } : {}),
    });
  } finally {
    transporter.close();
  }
}

export async function deliverEmail(message) {
  const status = mailerStatus();
  if (!status.configured) {
    throw new Error(
      "Email delivery not configured (set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS)."
    );
  }
  if (status.provider === "resend") {
    return sendViaResend(message);
  }
  return sendViaSmtp(message);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function sendSubmissionNotifications({ row, site, only, force = false }) {
  const fields = row.fields || {};
  const isResume = row.kind === "resume";
  const ownerEmail = resolveOwnerEmail(site, row.kind);
  const siteUrl = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const requesterName = String(fields.name || "Visitor").trim();
  const requesterEmail = String(fields.email || "").trim();
  const organization = String(fields.organization || "").trim();
  const role = String(fields.role || "").trim();
  const context = String(fields.context || fields.message || "").trim();
  const subjectField = String(fields.subject || "").trim();
  const timestamp = row.created ? new Date(row.created).toISOString() : new Date().toISOString();

  const result = {
    ownerStatus: row.owner_email_status || "pending",
    ownerError: row.owner_email_error || "",
    ownerSent: false,
    ownerAlreadySent: row.owner_email_status === "sent",
    requesterStatus: row.requester_email_status || "pending",
    requesterError: row.requester_email_error || "",
    requesterSent: false,
    requesterAlreadySent: row.requester_email_status === "sent",
  };

  const shouldSendOwner =
    (!only || only === "owner") &&
    (force || row.owner_email_status !== "sent") &&
    (isResume ? site?.resume?.notifyOwner !== false : true);

  if (shouldSendOwner) {
    if (!ownerEmail) {
      result.ownerStatus = "failed";
      result.ownerError = "No owner notification email configured.";
    } else {
      const subject = isResume
        ? `[Portfolio] Tailored Résumé Request from ${requesterName}${organization ? ` (${organization})` : ""}`
        : `[Portfolio] Contact Message from ${requesterName}${subjectField ? `: ${subjectField}` : ""}`;
      const rows = isResume
        ? [
            ["Name", requesterName],
            ["Organisation", organization || "Not specified"],
            ["Email", requesterEmail],
            ["Target Role", role || "Not specified"],
            ["Additional Context", context || "None provided"],
            ["Submitted At", timestamp],
            ["Request ID", String(row.id)],
          ]
        : [
            ["Name", requesterName],
            ["Email", requesterEmail],
            ["Subject", subjectField || "Not specified"],
            ["Message", context || "None provided"],
            ["Submitted At", timestamp],
            ["Message ID", String(row.id)],
          ];

      const text =
        rows.map(([k, v]) => `${k}: ${v}`).join("\n") +
        `\n\nManage in Admin: ${siteUrl}/admin`;
      const html = `
        <div style="font-family:Arial,sans-serif;line-height:1.55;color:#1c1d20;max-width:600px">
          <h2 style="margin:0 0 12px;font-weight:500">${escapeHtml(subject)}</h2>
          <table style="border-collapse:collapse;width:100%;margin:12px 0">
            ${rows
              .map(
                ([k, v]) =>
                  `<tr><td style="padding:8px 10px;border-top:1px solid #e5e7eb;font-weight:600;width:160px;vertical-align:top">${escapeHtml(k)}</td><td style="padding:8px 10px;border-top:1px solid #e5e7eb;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`
              )
              .join("")}
          </table>
          <p style="margin-top:16px"><a href="${escapeHtml(siteUrl)}/admin" style="color:#455ce9">Open Admin Dashboard</a></p>
        </div>
      `;
      try {
        await deliverEmail({
          to: ownerEmail,
          subject,
          text,
          html,
          replyTo: requesterEmail || undefined,
        });
        result.ownerStatus = "sent";
        result.ownerError = "";
        result.ownerSent = true;
      } catch (err) {
        result.ownerStatus = "failed";
        result.ownerError = String(err?.message || "Owner email delivery failed.").slice(0, 500);
      }
    }
  } else if (!only && row.owner_email_status !== "sent") {
    result.ownerStatus = "skipped";
    result.ownerError = "";
  }

  const shouldSendAck =
    (!only || only === "requester") &&
    (force || row.requester_email_status !== "sent") &&
    isResume &&
    site?.resume?.sendAcknowledgement === true &&
    Boolean(requesterEmail);

  if (shouldSendAck) {
    const ownerName = site?.personalInfo?.name || "Kumar Saksham";
    const subject = `Received: Tailored Résumé Request | ${ownerName}`;
    const text = [
      `Hi ${requesterName},`,
      "",
      `Thank you for reaching out. I have received your tailored résumé request${role ? ` for "${role}"` : ""}${organization ? ` at ${organization}` : ""}.`,
      "",
      "I will review your requirements and follow up shortly. In the meantime, my general résumé is also available directly on my portfolio:",
      `${siteUrl}/api/resume`,
      "",
      `Best regards,`,
      ownerName,
    ].join("\n");
    const html = `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1c1d20;max-width:580px">
        <p>Hi ${escapeHtml(requesterName)},</p>
        <p>Thank you for reaching out. I have received your tailored résumé request${role ? ` for <strong>${escapeHtml(role)}</strong>` : ""}${organization ? ` at ${escapeHtml(organization)}` : ""}.</p>
        <p>I will review your requirements and follow up shortly. In the meantime, you can also view or download my general résumé anytime:</p>
        <p><a href="${escapeHtml(siteUrl)}/api/resume" style="color:#455ce9">View General Résumé</a></p>
        <p style="margin-top:20px">Best regards,<br/>${escapeHtml(ownerName)}</p>
      </div>
    `;
    try {
      await deliverEmail({
        to: requesterEmail,
        subject,
        text,
        html,
        replyTo: ownerEmail || undefined,
      });
      result.requesterStatus = "sent";
      result.requesterError = "";
      result.requesterSent = true;
    } catch (err) {
      result.requesterStatus = "failed";
      result.requesterError = String(err?.message || "Acknowledgement delivery failed.").slice(0, 500);
    }
  } else if (!only && row.requester_email_status !== "sent") {
    result.requesterStatus = "skipped";
    result.requesterError = "";
  }

  return result;
}

export async function sendTestNotification({ site, to } = {}) {
  const status = mailerStatus();
  const recipient = String(to || resolveOwnerEmail(site, "contact") || "").trim();
  if (!recipient) {
    throw new Error("No recipient email found (set ADMIN_EMAIL).");
  }
  const siteUrl = (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const sentAt = new Date().toISOString();
  const subject = "[Portfolio] Test Notification | Email Integration Verified";
  const text = [
    "Portfolio email notification test succeeded.",
    "",
    `Provider: ${status.provider}${status.port ? ` (port ${status.port}, TLS: ${status.secure})` : ""}`,
    `Sender: ${status.from}`,
    `Recipient (ADMIN_EMAIL): ${recipient}`,
    `Sent At: ${sentAt}`,
    `Admin Panel: ${siteUrl}/admin`,
  ].join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.55;color:#1c1d20;max-width:580px">
      <h2 style="margin:0 0 12px;font-weight:500">${escapeHtml(subject)}</h2>
      <p>Portfolio email notifications are configured and delivering properly.</p>
      <table style="border-collapse:collapse;width:100%;margin:12px 0">
        <tr><td style="padding:7px 10px;border-top:1px solid #e5e7eb;font-weight:600;width:180px">Provider</td><td style="padding:7px 10px;border-top:1px solid #e5e7eb">${escapeHtml(status.provider)}${status.port ? ` (port ${status.port}, TLS: ${status.secure})` : ""}</td></tr>
        <tr><td style="padding:7px 10px;border-top:1px solid #e5e7eb;font-weight:600">Sender</td><td style="padding:7px 10px;border-top:1px solid #e5e7eb">${escapeHtml(status.from)}</td></tr>
        <tr><td style="padding:7px 10px;border-top:1px solid #e5e7eb;font-weight:600">Recipient</td><td style="padding:7px 10px;border-top:1px solid #e5e7eb">${escapeHtml(recipient)}</td></tr>
        <tr><td style="padding:7px 10px;border-top:1px solid #e5e7eb;font-weight:600">Sent At</td><td style="padding:7px 10px;border-top:1px solid #e5e7eb">${escapeHtml(sentAt)}</td></tr>
      </table>
      <p><a href="${escapeHtml(siteUrl)}/admin" style="color:#455ce9">Open Admin Dashboard</a></p>
    </div>
  `;
  await deliverEmail({
    to: recipient,
    subject,
    text,
    html,
    replyTo: recipient,
  });
  return {
    ok: true,
    to: recipient,
    from: status.from,
    provider: status.provider,
    sentAt,
  };
}

export async function sendManualResumeShare({ row, file, site, note }) {
  const fields = row.fields || {};
  const requesterName = String(fields.name || "there").trim();
  const requesterEmail = String(fields.email || "").trim();
  if (!requesterEmail) {
    throw new Error("Requester email address is missing.");
  }
  const ownerName = site?.personalInfo?.name || "Kumar Saksham";
  const ownerEmail =
    site?.resume?.notificationEmail?.trim() ||
    process.env.NOTIFY_EMAIL?.trim() ||
    process.env.ADMIN_EMAIL?.trim() ||
    site?.personalInfo?.contact?.email?.trim() ||
    undefined;
  const role = String(fields.role || "").trim();
  const subject = `Tailored Résumé${role ? ` for ${role}` : ""} | ${ownerName}`;
  const cleanNote = String(note || "").trim();
  const text = [
    `Hi ${requesterName},`,
    "",
    cleanNote || `Please find attached my tailored résumé${role ? ` for the ${role} role` : ""} as requested.`,
    "",
    `Best regards,`,
    ownerName,
  ].join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1c1d20;max-width:580px">
      <p>Hi ${escapeHtml(requesterName)},</p>
      <p>${escapeHtml(cleanNote || `Please find attached my tailored résumé${role ? ` for the ${role} role` : ""} as requested.`)}</p>
      <p style="margin-top:20px">Best regards,<br/>${escapeHtml(ownerName)}</p>
    </div>
  `;
  const filename = file.name.toLowerCase().endsWith(".pdf") ? file.name : `${file.name}.pdf`;
  return deliverEmail({
    to: requesterEmail,
    subject,
    text,
    html,
    replyTo: ownerEmail,
    attachments: [{ filename, content: file.bytes }],
  });
}
