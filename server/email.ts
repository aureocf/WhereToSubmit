import axios from 'axios';

const FORGE_API_URL = process.env.BUILT_IN_FORGE_API_URL || '';
const FORGE_API_KEY = process.env.BUILT_IN_FORGE_API_KEY || '';

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Send email using Manus built-in email service
 */
export async function sendEmail({ to, subject, html, text }: SendEmailParams): Promise<boolean> {
  if (!FORGE_API_URL || !FORGE_API_KEY) {
    console.warn('[Email] Missing email service credentials');
    return false;
  }

  try {
    const response = await axios.post(
      `${FORGE_API_URL}/email/send`,
      {
        to,
        subject,
        html,
        text: text || html.replace(/<[^>]*>/g, ''), // Strip HTML tags for text version
      },
      {
        headers: {
          'Authorization': `Bearer ${FORGE_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('[Email] Email sent successfully to:', to);
    return true;
  } catch (error) {
    console.error('[Email] Failed to send email:', error);
    return false;
  }
}

/**
 * Send verification email with confirmation link
 */
export async function sendVerificationEmail(
  email: string,
  name: string,
  verificationToken: string,
  baseUrl: string
): Promise<boolean> {
  const verificationLink = `${baseUrl}/verificar-email?token=${verificationToken}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .container {
          background-color: #ffffff;
          border-radius: 8px;
          padding: 40px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .logo {
          font-size: 28px;
          font-weight: bold;
          color: #2563eb;
          margin-bottom: 10px;
        }
        .button {
          display: inline-block;
          background-color: #2563eb;
          color: #ffffff !important;
          text-decoration: none;
          padding: 14px 32px;
          border-radius: 6px;
          font-weight: 600;
          margin: 20px 0;
        }
        .footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          font-size: 14px;
          color: #6b7280;
          text-align: center;
        }
        .link {
          color: #2563eb;
          word-break: break-all;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">WhereToSubmit</div>
          <p style="color: #6b7280; margin: 0;">Confirmação de Cadastro</p>
        </div>
        
        <p>Olá <strong>${name}</strong>,</p>
        
        <p>Obrigado por se cadastrar no WhereToSubmit! Para completar seu cadastro e começar a enviar seus artigos científicos, você precisa confirmar seu endereço de email.</p>
        
        <p style="text-align: center;">
          <a href="${verificationLink}" class="button">Confirmar Email</a>
        </p>
        
        <p>Ou copie e cole o link abaixo no seu navegador:</p>
        <p class="link">${verificationLink}</p>
        
        <p><strong>Este link expira em 24 horas.</strong></p>
        
        <p>Se você não criou uma conta no WhereToSubmit, ignore este email.</p>
        
        <div class="footer">
          <p>© 2026 WhereToSubmit. Todos os direitos reservados.</p>
          <p>Plataforma gratuita para pesquisadores e estudantes.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: 'Confirme seu email - WhereToSubmit',
    html,
  });
}

/**
 * Send welcome email after verification
 */
export async function sendWelcomeEmail(email: string, name: string): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .container {
          background-color: #ffffff;
          border-radius: 8px;
          padding: 40px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .logo {
          font-size: 28px;
          font-weight: bold;
          color: #2563eb;
          margin-bottom: 10px;
        }
        .checkmark {
          font-size: 48px;
          color: #10b981;
          margin: 20px 0;
        }
        .footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          font-size: 14px;
          color: #6b7280;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">WhereToSubmit</div>
          <div class="checkmark">✓</div>
          <p style="color: #6b7280; margin: 0;">Cadastro Confirmado!</p>
        </div>
        
        <p>Olá <strong>${name}</strong>,</p>
        
        <p>Seu email foi confirmado com sucesso! Agora você pode aproveitar todos os recursos do WhereToSubmit:</p>
        
        <ul style="line-height: 2;">
          <li>📤 Enviar seus artigos científicos</li>
          <li>📊 Acompanhar o status das análises</li>
          <li>🎯 Receber recomendações de revistas científicas</li>
        </ul>
        
        <p>Estamos felizes em tê-lo(a) conosco!</p>
        
        <p>Equipe WhereToSubmit</p>
        
        <div class="footer">
          <p>© 2026 WhereToSubmit. Todos os direitos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: 'Bem-vindo ao WhereToSubmit! 🎉',
    html,
  });
}
