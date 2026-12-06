/// <reference path="../pb_data/types.d.ts" />

// Contact form submissions are stored in the reader_contacts collection, but
// nothing emails them to the author by default. This hook forwards each new
// message to info@fundamentaloglu.com so the author actually receives it.
onRecordAfterCreateSuccess((e) => {
  const record = e.record;
  const name = record.getString("name");
  const email = record.getString("email");
  const message = record.getString("message");
  const locale = record.getString("locale") || "en";
  const isTr = locale === "tr";

  const html =
    `<p><strong>${isTr ? "Gönderen" : "From"}:</strong> ${name}</p>` +
    `<p><strong>${isTr ? "E-posta" : "Email"}:</strong> <a href="mailto:${email}">${email}</a></p>` +
    `<p><strong>${isTr ? "Mesaj" : "Message"}:</strong></p>` +
    `<p>${message.replace(/\n/g, "<br/>")}</p>` +
    `<hr/><p style="font-size:11px;color:#888">${isTr ? "Bu e-posta fundamentaloglu.com iletişim formundan gönderildi." : "This email was sent from the fundamentaloglu.com contact form."}</p>`;

  const mail = new MailerMessage({
    from: { name: "Funda Mentaloğlu" },
    to: [{ address: "info@fundamentaloglu.com" }],
    replyTo: { address: email },
    subject: isTr ? "Yeni iletişim formu mesajı" : "New contact form message",
    html: html,
  });

  try {
    $app.newMailClient().send(mail);
  } catch (err) {
    $app.logger().error("contact form email failed", "to", "info@fundamentaloglu.com", "err", String(err));
  }

  e.next();
}, "reader_contacts");
