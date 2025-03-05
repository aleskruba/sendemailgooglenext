import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req) {
  if (req.method !== "POST") {
    return NextResponse.json({ message: "Method not allowed" }, { status: 405 });
  }

  try {
    const data = await req.json();

    const { emails, link, message,subject } = data;  // Get the emails array from the request

    console.log(data);

    // Validate required fields
    if (!emails || !Array.isArray(emails) || emails.length === 0 || !message || message.trim() === "" || link.trim() === "" || subject.trim() === "") {
      return NextResponse.json({ message: "Emails and message are required" }, { status: 400 });
    }

    // Configure the transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_SERVER_HOST,
      port: parseInt(process.env.EMAIL_SERVER_PORT || "587", 10),
      auth: {
        user: process.env.EMAIL_SERVER_USER,
        pass: process.env.EMAIL_SERVER_PASSWORD,
      },
    });

    // Send emails to each recipient
    const emailPromises = emails.map(async (email) => {
      try {
        const info = await transporter.sendMail({
          from: process.env.EMAIL_SERVER_USER,
          to: email,
          replyTo: process.env.EMAIL_SERVER_USER,
          subject: `Nuevo boletín - ${subject}`,
          headers: {
            "List-Unsubscribe": `<https://aprendercheco.com/unsubscribe?email=${email}>`
          },
          text: `${message}`,
          html: `
    <html>
      <body style="font-family: Arial, sans-serif; background-color: #f9f9f9; margin: 0; padding: 0;">
        <span style="display: none; max-height: 0; overflow: hidden;">
          🌟 ¡Nuevo boletín de Čeština s Alešem! Aprende nuevas frases en checo. 📖
        </span>
        
        <div style="background-color: #ffffff; padding: 30px; max-width: 600px; margin: auto; border-radius: 8px; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1); text-align: center;">
          
          <h1 style="color: #333333; font-size: 24px;">
            <span style="color:#0073e6;">Čeština</span> s  <span style="color: #d32f2f;">Alešem </span>
          </h1>
    
          <p style="color: #666666; font-size: 16px; margin-bottom: 10px;">
            ¡Hola, te deseo un hermoso día! / Ahoj, přeji ti krásný den!
          </p>
    
          <p style="font-size: 16px; color: #333333;">
            Te envío un boletín que te ayudará a practicar el idioma checo.<br>
            Posílám vám newsletter, který vám pomůže procvičit češtinu.
          </p>
          
          <h2 style="color: #444; font-size: 20px; font-weight: bold; margin-bottom: 10px;">
            ${message}
          </h2>
          
          <p style="font-size: 16px; color: #333333;">
            Más información en el siguiente enlace: <br>
            Více se dozvíte na tomto odkazu: 
          </p>
      
          <a href="${link}" target="_blank" style="display: inline-block; padding: 10px 20px; background-color: #0073e6; color: #ffffff; text-decoration: none; font-size: 16px; border-radius: 6px; font-weight: bold; margin-top: 10px;">
            🔗 Ver contenido / Zobrazit obsah
          </a>
    
          <hr style="margin-top: 30px; border: 0; border-top: 1px solid #eeeeee;">
      
          <p style="font-size: 14px; color: #888888;">
            Puedes encontrar más lecciones y exámenes en / Více lekcí a testů najdete na <br>
            <a href="https://aprendercheco.com" target="_blank" style="color: #0073e6; text-decoration: none; font-weight: bold;">www.aprendercheco.com</a>
          </p>
    
          <hr style="margin-top: 30px; border: 0; border-top: 1px solid #eeeeee;">
          
          <p style="font-size: 14px; color: #888888;">
            Si ya no desea recibir estos correos electrónicos, puede cancelar la suscripción aquí: 
          </p>
    
          <a href="https://aprendercheco.com/unsubscribe?email=${email}" target="_blank"
             style="display: inline-block; padding: 5px 10px; background-color: #d32f2f; color: #ffffff; text-decoration: none; font-size: 10px; border-radius: 4px; margin-top: 10px;">
            Cancelar suscripción
          </a>
          
          <hr style="margin-top: 30px; border: 0; border-top: 1px solid #eeeeee;">
    
          <p style="font-size: 12px; color: #888888; text-align: left;">
            Este correo electrónico se envía a suscriptores de <strong>aprendercheco.com</strong>. Si ha recibido este correo por error, puede darse de baja en cualquier momento. <br>
            Tento e-mail je zasílán odběratelům <strong>aprendercheco.com</strong>. Pokud jste tento e-mail obdrželi omylem, můžete se kdykoli odhlásit.
          </p>
          
          <p style="font-size: 12px; color: #888888; text-align: left;">
            De acuerdo con el <strong>Reglamento General de Protección de Datos (GDPR)</strong>, respetamos su privacidad y sus datos personales nunca serán compartidos con terceros.
            <br>V souladu s <strong>Obecným nařízením o ochraně osobních údajů (GDPR)</strong> respektujeme vaše soukromí a vaše osobní údaje nebudou nikdy sdíleny s třetími stranami.
          </p>
        </div>
      </body>
    </html>
          `,
        });
    
        return info;
      } catch (error) {
        console.error(`Error sending email to ${email}:`, error);
        return { success: false, message: `Failed to send email to ${email}` };
      }
    });
    

    // Wait for all email promises to resolve
    const results = await Promise.all(emailPromises);

    // Return success if all emails were sent successfully
    if (results.every(result => result.success !== false)) {
      return NextResponse.json({ success: true, results });
    } else {
      return NextResponse.json({ success: false, message: "Some emails failed to send" }, { status: 500 });
    }
  } catch (error) {
    console.error("Error sending emails:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send emails", error: 'error' },
      { status: 500 }
    );
  }
}
