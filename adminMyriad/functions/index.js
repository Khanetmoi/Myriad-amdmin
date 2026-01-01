const functions = require("firebase-functions");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

admin.initializeApp();

/**
 * Mail transporter
 */
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: functions.config().gmail.email,
    pass: functions.config().gmail.password,
  },
});

/**
 * Returns email subject + body based on application status
 * @param {string} status
 * @param {string} name
 * @return {{subject: string, text: string}|null}
 */
function emailTemplate(status, name) {
  switch (status) {
    case "accepted":
      return {
        subject: "Welcome to Myriad Evo 🚀",
        text: `Hi ${name},

We’re happy to inform you that you’ve been accepted into the Myriad Evo program.

We’ll contact you soon with next steps.

— Myriad Evo Team`,
      };

    case "standby":
      return {
        subject: "Myriad Evo — Application Update",
        text: `Hi ${name},

Thank you for applying to Myriad Evo.

Your profile is strong,
 and we’ve placed you on standby while we review current needs.

We’ll be in touch.

— Myriad Evo Team`,
      };

    case "rejected":
      return {
        subject: "Myriad Evo — Application Outcome",
        text: `Hi ${name},

Thank you for your interest in Myriad Evo.

At this time, we won’t be moving forward with your application,
but we encourage you to continue growing and reapply in the future.

— Myriad Evo Team`,
      };

    default:
      return null;
  }
}

/**
 * Firestore trigger — send email on status change
 */
exports.onApplicationStatusChange = functions.firestore
    .document("applications/{id}")
    .onUpdate(async (change, context) => {
      const before = change.before.data();
      const after = change.after.data();

      // Only trigger on status change
      if (before.status === after.status) {
        return null;
      }

      if (!after.email || !after.name) {
        return null;
      }

      const mail = emailTemplate(after.status, after.name);
      if (!mail) {
        return null;
      }

      const message = {
        from: `"Myriad Evo" <${functions.config().gmail.email}>`,
        to: after.email,
        subject: mail.subject,
        text: mail.text,
      };

      try {
        await transporter.sendMail(message);
        console.log("Email sent to", after.email);
      } catch (error) {
        console.error("Email failed:", error);
      }

      return null;
    });
