'use server'

import nodemailer from 'nodemailer'

export async function sendContactEmail(prevState: any, formData: FormData) {
    if (process.env.LOCAL_PREVIEW === '1') return { success: true, message: 'Preview submission complete. No email was sent.' }

    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const subject = formData.get('subject') as string
    const message = formData.get('message') as string

    if (!name || !email || !message) {
        return { error: 'Please provide all required fields: Name, Email, and Message.' }
    }

    try {
        // NOTE: Gmail requires an "App Password" to be set up if using 2FA.
        // The user will need to configure these exact environment variables in their Vercel/Local environment.
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.GMAIL_USER || 'Putthipongsakun.work@gmail.com', // Fallback for reference
                pass: process.env.GMAIL_APP_PASSWORD,
            },
        })

        const mailOptions = {
            from: process.env.GMAIL_USER || 'Putthipongsakun.work@gmail.com',
            to: 'Putthipongsakun.work@gmail.com',
            replyTo: email,
            subject: `Portfolio Inquiry: ${subject} from ${name}`,
            text: `
You have received a new inquiry from your Personal Portfolio website.

Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}
            `,
            html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
                    <h2 style="color: #0f172a;">New Portfolio Inquiry</h2>
                    <p style="color: #475569; font-size: 16px;">You have received a new message from <strong>${name}</strong>.</p>
                    
                    <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
                        <p style="margin: 0; color: #334155;"><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
                        <p style="margin: 8px 0 0 0; color: #334155;"><strong>Subject:</strong> ${subject}</p>
                    </div>

                    <h3 style="color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;">Message:</h3>
                    <p style="color: #334155; white-space: pre-wrap; line-height: 1.6;">${message}</p>
                </div>
            `,
        }

        await transporter.sendMail(mailOptions)

        return { success: true, message: 'Message sent successfully! I will get back to you soon.' }
    } catch (error: any) {
        console.error('Nodemailer Error:', error)
        return { error: 'Failed to send message. Please ensure the server environment variables are configured correctly.' }
    }
}
