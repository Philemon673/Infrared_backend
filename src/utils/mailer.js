const nodemailer = require('nodemailer');
const User = require('../models/User');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

async function sendMail({ to, subject, text, html }) {
  return transporter.sendMail({ from: process.env.MAIL_FROM, to, subject, text, html });
}

// Send one email to every user who has not opted out (individually, in small batches)
async function sendToAllUsers({ subject, text, html }) {
  const users = await User.find({ emailOptIn: true }).select('email name');
  let sent = 0;
  let failed = 0;

  for (let i = 0; i < users.length; i += 10) {
    const batch = users.slice(i, i + 10);
    const results = await Promise.allSettled(
      batch.map((u) =>
        sendMail({
          to: u.email,
          subject,
          text: text && text.replace('{{name}}', u.name),
          html: html && html.replace('{{name}}', u.name),
        })
      )
    );
    results.forEach((r) => (r.status === 'fulfilled' ? sent++ : failed++));
  }
  return { total: users.length, sent, failed };
}

module.exports = { sendMail, sendToAllUsers };
