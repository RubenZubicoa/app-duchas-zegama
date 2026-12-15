import nodemailer from 'nodemailer'
import { errorFields, logger } from './logger.js'

export async function sendEmail(to: string, subject: string, html: string) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.NODEMAILER_MAIL,
      pass: process.env.NODEMAILER_PASS,
    },
  })

  try {
    const info = await transporter.sendMail({
      from: `"Duchas Zegama" <${process.env.NODEMAILER_MAIL}>`,
      to,
      subject,
      html,
    })
    logger.info('Correo enviado', { messageId: info.messageId, to })
    return info
  } catch (error) {
    logger.error('No se pudo enviar el correo', { to, ...errorFields(error) })
    throw error
  }
}