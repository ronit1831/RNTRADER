import { config } from "../config/constants.tsx";

export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
}

class EmailService {
  private async sendEmail(options: SendEmailOptions): Promise<boolean> {
    try {
      if (!config.resendApiKey) {
        console.error("RESEND_API_KEY not configured");
        throw new Error("Email service not configured");
      }

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${config.resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: options.from || config.emailFrom,
          to: Array.isArray(options.to) ? options.to : [options.to],
          subject: options.subject,
          html: options.html,
          text: options.text,
          reply_to: options.replyTo,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        console.error("Email sending failed:", result);
        return false;
      }

      console.log("Email sent successfully:", result.id, "to:", options.to);
      return true;
    } catch (error) {
      console.error("Email service error:", error);
      return false;
    }
  }

  // Send contact form notification to admin
  async sendContactNotification(data: {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    message: string;
  }): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #0f0f0f; color: #FFC107; padding: 20px; text-align: center; }
            .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
            .field { margin-bottom: 15px; }
            .label { font-weight: bold; color: #555; }
            .value { margin-top: 5px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>New Contact Form Submission</h1>
            </div>
            <div class="content">
              <div class="field">
                <div class="label">Name:</div>
                <div class="value">${data.name}</div>
              </div>
              <div class="field">
                <div class="label">Email:</div>
                <div class="value">${data.email}</div>
              </div>
              ${data.phone ? `
                <div class="field">
                  <div class="label">Phone:</div>
                  <div class="value">${data.phone}</div>
                </div>
              ` : ''}
              ${data.company ? `
                <div class="field">
                  <div class="label">Company:</div>
                  <div class="value">${data.company}</div>
                </div>
              ` : ''}
              <div class="field">
                <div class="label">Message:</div>
                <div class="value">${data.message}</div>
              </div>
            </div>
            <div class="footer">
              <p>This email was sent from the RN Traders contact form.</p>
              <p>Sent at: ${new Date().toLocaleString()}</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.sendEmail({
      to: config.adminEmail,
      subject: `New Contact Form: ${data.name}`,
      html,
      replyTo: data.email,
    });
  }

  // Send auto-response to user
  async sendContactAutoResponse(data: {
    name: string;
    email: string;
  }): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #0f0f0f; color: #FFC107; padding: 30px; text-align: center; }
            .content { padding: 30px; background: #fff; }
            .cta { background: #FFC107; color: #0f0f0f; padding: 15px 30px; text-decoration: none; display: inline-block; margin: 20px 0; border-radius: 4px; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; padding: 20px; background: #f5f5f5; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Thank You for Contacting RN Traders</h1>
            </div>
            <div class="content">
              <p>Dear ${data.name},</p>
              <p>Thank you for reaching out to RN Traders. We have received your message and appreciate your interest in our premium sanitary items and fittings.</p>
              <p>Our team will review your inquiry and get back to you within 24-48 hours. We're committed to providing you with the best service and solutions for your needs.</p>
              <p>In the meantime, feel free to explore our product catalog and learn more about our offerings:</p>
              <a href="https://rntraders.com/products" class="cta">Explore Our Products</a>
              <p>If you have any urgent questions, please don't hesitate to call us directly.</p>
              <p>Best regards,<br><strong>Ronit Wadhwa</strong><br>Founder, RN Traders</p>
            </div>
            <div class="footer">
              <p><strong>RN Traders</strong></p>
              <p>Premium Sanitary Items & Fittings</p>
              <p>Email: ${config.adminEmail} | Phone: +91 90505 12555</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.sendEmail({
      to: data.email,
      subject: "Thank you for contacting RN Traders",
      html,
    });
  }

  // Send welcome email
  async sendWelcomeEmail(email: string, name: string): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #0f0f0f; color: #FFC107; padding: 30px; text-align: center; }
            .content { padding: 30px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to RN Traders!</h1>
            </div>
            <div class="content">
              <p>Hello ${name},</p>
              <p>Welcome to RN Traders! Your account has been successfully created.</p>
              <p>You now have access to exclusive features and content.</p>
              <p>Thank you for joining us!</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.sendEmail({
      to: email,
      subject: "Welcome to RN Traders",
      html,
    });
  }

  // Generic template email
  async sendTemplateEmail(
    to: string,
    template: EmailTemplate,
    variables: Record<string, string> = {}
  ): Promise<boolean> {
    let { subject, html, text } = template;

    // Replace variables in template
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`{{${key}}}`, "g");
      subject = subject.replace(regex, value);
      html = html.replace(regex, value);
      if (text) {
        text = text.replace(regex, value);
      }
    }

    return this.sendEmail({ to, subject, html, text });
  }
}

export const emailService = new EmailService();