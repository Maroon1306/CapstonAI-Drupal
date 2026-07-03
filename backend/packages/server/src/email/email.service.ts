import { Injectable } from '@nestjs/common';
import * as Brevo from '@getbrevo/brevo';

@Injectable()
export class EmailService {
  private apiInstance: Brevo.TransactionalEmailsApi;
  private apiInstance2: Brevo.TransactionalEmailsApi;

  constructor() {
    this.apiInstance = new Brevo.TransactionalEmailsApi();
    this.apiInstance.setApiKey(
      Brevo.TransactionalEmailsApiApiKeys.apiKey,
      process.env.BREVO_API_KEY,
    );
    this.apiInstance2 = new Brevo.TransactionalEmailsApi();
    this.apiInstance2.setApiKey(
      Brevo.TransactionalEmailsApiApiKeys.apiKey,
      process.env.BREVO_API_KEY_2,
    );
  }

  async sendActivationKey(toEmail: string, activationKey: string) {
    const sendSmtpEmail = new Brevo.SendSmtpEmail();

    sendSmtpEmail.subject = 'Your CapstonAI activation key is here';
    sendSmtpEmail.htmlContent = `
        <html>
        <head>
            <style>
              body {
                  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
                  background-color: #f4f4f4;
                  margin: 0;
                  padding: 0;
                  color: #333333;
              }
              .email-container {
                  max-width: 600px;
                  margin: 0 auto;
                  background-color: #ffffff;
                  border-radius: 8px;
                  overflow: hidden;
                  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
              }
              .content {
                  padding: 40px;
                  text-align: left;
              }
              h1 {
                  color: #1a1a1a;
                  font-size: 24px;
                  margin-bottom: 20px;
              }
              p {
                  font-size: 16px;
                  line-height: 1.6;
                  margin-bottom: 20px;
              }
              .activation-key-box {
                  background-color: #f0f0f0;
                  padding: 20px;
                  text-align: center;
                  border-radius: 8px;
                  margin: 20px 0;
                  border: 1px dashed #cccccc;
              }
              .activation-key {
                  font-size: 20px;
                  font-weight: bold;
                  letter-spacing: 1px;
                  color: #4CAF50;
              }
              .next-steps-list {
                  list-style-type: decimal;
                  padding-left: 20px;
              }
              .next-steps-list li,
              .features-list li {
                  margin-bottom: 10px;
                  line-height: 1.6;
              }
              .features-list {
                  list-style-type: disc;
                  padding-left: 20px;
              }
              .footer {
                  background-color: #FFFAEB;
                  padding: 40px;
                  text-align: center;
                  font-size: 12px;
                  color: #666666;
                  line-height: 1.6;
              }
              .footer a {
                  color: #333333;
                  text-decoration: underline;
              }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="content">
                <p>Hi,</p>
                <p>Thank you for choosing <strong>CapstonAI</strong>. Your activation key is ready:</p>
                
                <div class="activation-key-box">
                    <p class="activation-key">${activationKey}</p>
                </div>
                
                <p><strong>Next steps:</strong></p>
                <ol class="next-steps-list">
                    <li>Download the CapstonAI plugin <a href="https://api-test.capston.ai/downloads/capstonai.zip" target="_blank">here</a>.</li>
                    <li>Install or update the CapstonAI plugin in WordPress.</li>
                    <li>Go to <strong>Settings → CapstonAI → License</strong>.</li>
                    <li>Paste the key above and click <strong>Activate</strong>.</li>
                </ol>

                <p>Once activated, you’ll unlock:</p>
                <ul class="features-list">
                    <li>AI-generated SEO meta tags</li>
                    <li>Automated accessibility improvements</li>
                    <li>Real-time impact tracking inside WordPress</li>
                </ul>
            </div>
            
            <div class="footer">
                <p>© 2025 CapstonAI. All rights reserved.<br>
                55 chem. Fernand Collardeau 97432 Saint-Pierre</p>
                <p>Your personal data will only be used to respond to your inquiry.</p>
                <p>For more information, please read our <a href="#">Privacy Policy</a></p>
            </div>
          </div>
        </body>
        </html>
    `;
    sendSmtpEmail.sender = {
      name: 'CapstonAI',
      email: process.env.EMAIL_SENDER,
    };
    sendSmtpEmail.to = [{ email: toEmail }];
    
    console.log('❌ data ');
    console.log('Paramètres de l’email :', JSON.stringify(sendSmtpEmail, null, 2));

    try {
      const result = await this.apiInstance.sendTransacEmail(sendSmtpEmail);
      console.log('Email envoyé:', result);
    } catch (error) {
      console.error('Erreur envoi email:', error);
      throw error;
    }
  }

  async sendEmailTest(toEmail: string, activationKey: string) {
    console.log('❌ Brevo API KEY 2', process.env.BREVO_API_KEY_2);
    const sendSmtpEmail = new Brevo.SendSmtpEmail();

    sendSmtpEmail.subject = 'Votre clé d’activation';
    sendSmtpEmail.htmlContent = `Test`;
    sendSmtpEmail.sender = {
      name: 'CapstonAI',
      email: 'maminiaina@bourbontech.com',
    };
    sendSmtpEmail.to = [{ email: toEmail }];

    // AJOUTEZ CE LOG POUR DÉBOGAGE
    console.log('Paramètres de l’email :', JSON.stringify(sendSmtpEmail, null, 2));

    try {
      const result = await this.apiInstance2.sendTransacEmail(sendSmtpEmail);
      console.log('Email envoyé:', result);
    } catch (error) {
      console.error('Erreur envoi email:', error?.response?.body || error);
      throw error;
    }
  }
}
