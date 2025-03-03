import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req) {
  if (req.method !== "POST") {
    return NextResponse.json({ message: "Method not allowed" }, { status: 405 });
  }

  try {
    const data = await req.json();

    const { emails, link, message } = data;  // Get the emails array from the request

    console.log(data);

    // Validate required fields
    if (!emails || !Array.isArray(emails) || emails.length === 0 || !message || message.trim() === "" || link.trim() === "") {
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
        // Send the email for each address in the emails array
        const info = await transporter.sendMail({
          from: process.env.EMAIL_SERVER_USER, // Use the authenticated user's email
          to: email, // Recipient address
          replyTo: process.env.EMAIL_SERVER_USER, // Reply-To address
          subject: `New message from Aleš - Test your Czech knowledge!`, // Fixed subject line
          text: `${message}`, // Plain text message
          html: `
            <html>
              <body style="font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 0;">
                <div style="background-color: #ffffff; padding: 20px; max-width: 600px; margin: auto; border-radius: 8px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
                  <h1 style="color: #333333;">Test Your Czech Language Knowledge</h1>
                  <p style="color: #666666;">We have a new quiz to test your Czech language skills. Click the button below to start the quiz and see how much you've learned!</p>
                  <h1> ${message} -  </h1>  <h1> ${link}  </h1> 
                  <p style="font-size: 16px; color: #333333;">
                    Take the quiz and challenge yourself! Our quiz covers a range of topics, from basic greetings to more complex phrases. Are you ready to test your knowledge?
                  </p>
                  
                  <a href="https://your-quiz-link.com" style="display: inline-block; padding: 14px 30px; margin-top: 20px; background-color: #ff6347; color: #ffffff; text-decoration: none; font-weight: bold; border-radius: 4px; text-align: center;">Take the Quiz</a>
                  
                  <hr style="margin-top: 30px; border: 0; border-top: 1px solid #eeeeee;">
                  
                  <p style="font-size: 14px; color: #888888;">If you no longer wish to receive these emails, please click the unsubscribe button below.</p>
                  
                  <a href="https://your-unsubscribe-link.com" style="display: inline-block; padding: 10px 20px; background-color: #e74c3c; color: #ffffff; text-decoration: none; border-radius: 4px;">Unsubscribe</a>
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
