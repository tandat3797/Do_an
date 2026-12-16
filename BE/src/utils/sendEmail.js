const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
      user: process.env.EMAIL_USER, // Email Gmail của bạn
      pass: process.env.EMAIL_PASS, // Mật khẩu ứng dụng (App Password 16 ký tự của Google)
    },
  });

  const mailOptions = {
    from: '"Hỗ trợ khách hàng" <${process.env.EMAIL_USER}>',
    to: options.email,
    subject: options.subject,
    html: options.html,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;