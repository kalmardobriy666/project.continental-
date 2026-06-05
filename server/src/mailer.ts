import nodemailer from 'nodemailer'
import dotenv from 'dotenv'

dotenv.config()

const hasSmtp = !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)

const transporter = hasSmtp
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  : null

export async function sendOtp(email: string, otp: string): Promise<void> {
  const subject = 'IT-Куб — код подтверждения'
  const html = `
    <div style="font-family: monospace; background: #0e1117; color: #e8eaf0; padding: 32px; border-radius: 12px; max-width: 400px;">
      <h2 style="color: #3b9eff; margin: 0 0 16px;">IT-КУБ</h2>
      <p style="color: #7a8499; margin: 0 0 24px;">Ваш код для входа в личный кабинет:</p>
      <div style="font-size: 36px; font-weight: bold; letter-spacing: 12px; color: #e8eaf0; padding: 20px; background: #161d2b; border-radius: 8px; text-align: center;">
        ${otp}
      </div>
      <p style="color: #7a8499; margin: 20px 0 0; font-size: 12px;">Код действителен 10 минут. Не передавайте его никому.</p>
    </div>
  `

  if (transporter) {
    await transporter.sendMail({
      from: process.env.SMTP_FROM ?? 'IT-Куб <noreply@itcube.ru>',
      to: email,
      subject,
      html,
    })
    console.log(`📧 OTP отправлен на ${email}`)
  } else {
    console.log(`\n📬 [РАЗРАБОТКА] OTP для ${email}: ${otp}\n`)
  }
}
