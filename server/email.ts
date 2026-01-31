import { Resend } from 'resend';

const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const FROM_EMAIL = process.env.FROM_EMAIL || 'onboarding@resend.dev';

let resend: Resend | null = null;

function getResendClient(): Resend | null {
  if (!RESEND_API_KEY) {
    return null;
  }
  if (!resend) {
    resend = new Resend(RESEND_API_KEY);
  }
  return resend;
}

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

/**
 * Send email using Resend
 */
export async function sendEmail({ to, subject, html }: SendEmailParams): Promise<boolean> {
  const client = getResendClient();
  
  if (!client) {
    console.warn('[Email] Resend not configured, skipping email');
    return false;
  }

  try {
    const result = await client.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
    });

    console.log('[Email] Email sent successfully to:', to, 'ID:', result.data?.id);
    return true;
  } catch (error) {
    console.error('[Email] Failed to send email:', error);
    return false;
  }
}

/**
 * Send password reset email with reset link
 */
export async function sendPasswordResetEmail(
  email: string,
  name: string,
  resetToken: string,
  baseUrl: string
): Promise<boolean> {
  const resetLink = `${baseUrl}/redefinir-senha?token=${resetToken}`;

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
          background-color: #f9fafb;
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
        .warning {
          background-color: #fef3c7;
          border-left: 4px solid #f59e0b;
          padding: 12px;
          margin: 20px 0;
          border-radius: 4px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">WhereToSubmit</div>
          <p style="color: #6b7280; margin: 0;">Recuperação de Senha</p>
        </div>
        
        <p>Olá <strong>${name}</strong>,</p>
        
        <p>Recebemos uma solicitação para redefinir a senha da sua conta no WhereToSubmit.</p>
        
        <p style="text-align: center;">
          <a href="${resetLink}" class="button">Redefinir Senha</a>
        </p>
        
        <p>Ou copie e cole o link abaixo no seu navegador:</p>
        <p class="link">${resetLink}</p>
        
        <div class="warning">
          <strong>⏰ Este link expira em 1 hora.</strong>
        </div>
        
        <p><strong>Se você não solicitou esta redefinição de senha, ignore este email.</strong> Sua senha permanecerá inalterada.</p>
        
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
    subject: 'Redefinição de Senha - WhereToSubmit',
    html,
  });
}

/**
 * Send password reset confirmation email
 */
export async function sendPasswordResetConfirmationEmail(
  email: string,
  name: string
): Promise<boolean> {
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
          background-color: #f9fafb;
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
          <p style="color: #6b7280; margin: 0;">Senha Redefinida com Sucesso!</p>
        </div>
        
        <p>Olá <strong>${name}</strong>,</p>
        
        <p>Sua senha foi redefinida com sucesso. Você já pode fazer login com sua nova senha.</p>
        
        <p><strong>Se você não fez esta alteração, entre em contato conosco imediatamente.</strong></p>
        
        <div class="footer">
          <p>© 2026 WhereToSubmit. Todos os direitos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: 'Senha Redefinida - WhereToSubmit',
    html,
  });
}

/**
 * Send welcome notification (placeholder - logs only)
 */
export async function sendWelcomeEmail(email: string, name: string): Promise<boolean> {
  console.log(`[Email] Welcome notification for ${name} (${email})`);
  return true;
}

/**
 * Notify user about successful registration (placeholder - logs only)
 */
export async function notifyUserRegistration(email: string, name: string): Promise<boolean> {
  console.log(`[Email] Registration notification sent to ${name} (${email})`);
  return true;
}

interface AnalysisCompleteEmailParams {
  to: string;
  userName: string;
  articleTitle: string;
  researchArea: string;
  recommendationsCount: number;
  dashboardUrl: string;
}

/**
 * Send analysis complete notification email
 */
export async function sendAnalysisCompleteEmail({
  to,
  userName,
  articleTitle,
  researchArea,
  recommendationsCount,
  dashboardUrl,
}: AnalysisCompleteEmailParams): Promise<boolean> {
  const subject = '✅ Análise do seu artigo concluída - WhereToSubmit';
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
      color: white;
      padding: 30px 20px;
      border-radius: 8px 8px 0 0;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
    }
    .content {
      background: #ffffff;
      padding: 30px;
      border: 1px solid #e5e7eb;
      border-top: none;
    }
    .highlight-box {
      background: #f0f9ff;
      border-left: 4px solid #2563eb;
      padding: 15px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .highlight-box strong {
      color: #1d4ed8;
    }
    .button {
      display: inline-block;
      background: #2563eb;
      color: white;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
      margin: 20px 0;
    }
    .button:hover {
      background: #1d4ed8;
    }
    .footer {
      text-align: center;
      color: #6b7280;
      font-size: 14px;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
    }
    .stats {
      display: flex;
      justify-content: space-around;
      margin: 20px 0;
    }
    .stat {
      text-align: center;
    }
    .stat-number {
      font-size: 32px;
      font-weight: bold;
      color: #2563eb;
    }
    .stat-label {
      font-size: 14px;
      color: #6b7280;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🎉 Análise Concluída!</h1>
  </div>
  
  <div class="content">
    <p>Olá, <strong>${userName}</strong>!</p>
    
    <p>Temos ótimas notícias! A análise do seu artigo científico foi concluída com sucesso.</p>
    
    <div class="highlight-box">
      <strong>📄 Artigo:</strong> ${articleTitle}<br>
      <strong>🔬 Área de Pesquisa:</strong> ${researchArea}
    </div>
    
    <div class="stats">
      <div class="stat">
        <div class="stat-number">${recommendationsCount}</div>
        <div class="stat-label">Revistas Recomendadas</div>
      </div>
    </div>
    
    <p>Nossa inteligência artificial analisou seu artigo e gerou <strong>${recommendationsCount} recomendações personalizadas</strong> de revistas científicas que são ideais para a submissão do seu trabalho.</p>
    
    <p>Cada recomendação inclui:</p>
    <ul>
      <li>✓ Score de compatibilidade</li>
      <li>✓ Justificativa detalhada</li>
      <li>✓ Informações da revista (ISSN, editora, fator de impacto)</li>
      <li>✓ Link direto para submissão</li>
    </ul>
    
    <center>
      <a href="${dashboardUrl}" class="button">
        Ver Recomendações Completas
      </a>
    </center>
    
    <p style="margin-top: 30px; font-size: 14px; color: #6b7280;">
      💡 <strong>Dica:</strong> Você pode exportar um relatório profissional em PDF com todas as recomendações diretamente do dashboard.
    </p>
  </div>
  
  <div class="footer">
    <p><strong>WhereToSubmit</strong></p>
    <p>Encontre a revista científica ideal para seu artigo</p>
  </div>
</body>
</html>
  `;

  return sendEmail({ to, subject, html });
}
