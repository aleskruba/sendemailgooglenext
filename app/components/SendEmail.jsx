"use client"
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Label } from "../../components/ui/label";
import { ChangeEvent, useState, useEffect } from "react";
import { usePathname } from "next/navigation";

function UserForm() {
  const initialUser = {
    emails: [],
    link: "",
    message: "",
    subject: "", // Add subject to the state
  };

  const [user, setUser] = useState(initialUser);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState(null);
  const [pending, setPending] = useState(false);
  const [emailsFromDB, setEmailsFromDB] = useState([]);
  const pathname = usePathname();
  const lang = pathname.split("/")[1];

  const fetchEmails = async () => {
    try {
      // Fetch emails from the API
      const response = await fetch('/api/getemails');
  
      if (!response.ok) {
        throw new Error('Failed to fetch emails');
      }
  
      const data = await response.json();
      console.log(data);
      setEmailsFromDB(data); // Set the emails from DB
    } catch (error) {
      console.error('Chyba při získávání e-mailů:', error);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  useEffect(() => {
    // Once emailsFromDB is set, update the user state with emails
    if (emailsFromDB.length > 0) {
      setUser((prevUser) => ({
        ...prevUser,
        emails: emailsFromDB, // Set emails to user state
      }));
    }
  }, [emailsFromDB]); // This effect runs when emailsFromDB changes

  const onChangeHandler = (event) => {
    const { name, value } = event.target;

    if (name === "emails") {
      const emailArray = value.split(",").map((email) => email.trim());
      setUser((prevState) => ({
        ...prevState,
        [name]: emailArray,
      }));
    } else {
      setUser((prevState) => ({
        ...prevState,
        [name]: value,
      }));
    }

    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: "",
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (!user.link.trim()) {
      newErrors.link = lang === 'en' ? 'Link cannot be empty.' : 'Odkaz nemůže být prázdný';
    }
    if (!user.message.trim()) {
      newErrors.message = lang === 'en' ? 'Message cannot be empty.' : 'Zpráva nemůže být prázdná';
    }
    if (!user.subject.trim()) { // Validate the subject field
      newErrors.subject = lang === 'en' ? 'Subject cannot be empty.' : 'Předmět nemůže být prázdný';
    }
    if (user.emails.length === 0 || user.emails.some((email) => !/^\S+@\S+\.\S+$/.test(email))) {
      newErrors.emails = lang === 'en' ? 'At least one valid email is required.' : 'Alespoň jeden platný email je požadován';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitEmail = async (event) => {
    event.preventDefault();

    if (validate()) {
      setPending(true);
      try {
        const response = await fetch("/api/sendmail", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            emails: user.emails,
            link: user.link,
            message: user.message,
            subject: user.subject, // Include the subject in the request body
          }),
        });

        const result = await response.json();
        if (result.success) {
          setSuccessMessage(
            lang === "en"
              ? "Your message has been sent successfully!"
              : "Vaše zpráva byla úspěšně odeslána!"
          );
          setUser(initialUser); // Reset form
          
          setTimeout(() => setSuccessMessage(null), 3000);
        } else {
          alert(lang === "en" ? "Error sending email." : "Chyba při odesílání zprávy.");
        }
      } catch (error) {
        console.error("Unexpected error:", error);
        alert(lang === "en" ? "An unexpected error occurred." : "Došlo k neočekávané chybě.");
      } finally {
        setPending(false); // End pending state
      }
    }
  };

  return (
    <div className="flex gap-8">

    
   

      <form className="space-y-6 w-[300px]" onSubmit={handleSubmitEmail}>
      {successMessage && (
        <div className="bg-green-700 text-gray-100 mt-4 text-center">
          {successMessage}
        </div>
      )}
        <div>
          <Label htmlFor="subject">{lang === 'en' ? 'Subject' : 'Předmět'}</Label>
          <Input
            id="subject"
            name="subject"
            value={user.subject}
            onChange={onChangeHandler}
            placeholder={lang === 'en' ? 'Enter the subject' : 'Zadejte předmět'}
            maxLength={100}
          />
          {errors.subject && <span className="text-xs font-bold dark:text-red-400 text-red-700">{errors.subject}</span>}
        </div>

        <div>
          <Label htmlFor="link">{lang === 'en' ? 'Link' : 'Odkaz'}</Label>
          <Input
            id="link"
            name="link"
            value={user.link}
            onChange={onChangeHandler}
            placeholder={lang === 'en' ? 'Enter the link' : 'Zadejte odkaz'}
            maxLength={500}
          />
          {errors.link && <span className="text-xs font-bold dark:text-red-400 text-red-700">{errors.link}</span>}
        </div>

        <div>
          <Label htmlFor="message">{lang === 'en' ? 'Your Message' : 'Tvoje Zpráva'}</Label>
          <Textarea
            id="message"
            rows={4}
            name="message"
            value={user.message}
            onChange={onChangeHandler}
            placeholder={lang === 'en' ? 'Type your message here...' : 'Napište svou zprávu sem...'}
            maxLength={2000}
          />
          {errors.message && <span className="text-xs font-bold dark:text-red-400 text-red-700">{errors.message}</span>}
        </div>

        <Button type="submit" className="w-full text-gray-200 bg-gray-900 hover:bg-gray-700">
          {lang === 'en' ? 'Send Message' : 'Odešli zprávu'}
        </Button>
      </form>

    
      <div style={{ fontFamily: "Arial, sans-serif", backgroundColor: "#f9f9f9", margin: 0, padding: 0 }}>
      <h1>{`Subject : Nuevo boletín - ${user.subject}`}</h1>
      <div
        style={{
          backgroundColor: "#ffffff",
          padding: "30px",
          maxWidth: "600px",
          margin: "auto",
          borderRadius: "8px",
          boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
          textAlign: "center",
        }}
      >
        <h1 style={{ color: "#333333", fontSize: "24px" }}>
          <span style={{ color: "#0073e6" }}>Čeština</span> s{" "}
          <span style={{ color: "#d32f2f" }}>Alešem </span>
        </h1>

        <p style={{ color: "#666666", fontSize: "16px",marginBottom:"10px" }}>
          ¡Hola, te deseo un hermoso día! / Ahoj, přeji ti krásný den!
        </p>

        <p style={{ fontSize: "16px", color: "#333333" }}>
          Te envío un boletín que te ayudará a practicar el idioma checo.<br />
          Posílám vám newsletter, který vám pomůže procvičit češtinu.
        </p>

        <h2 style={{ color: "#444", fontSize: "20px", fontWeight: "bold", marginBottom: "10px" }}>
          {user.message}
        </h2>

        <p style={{ fontSize: "16px", color: "#333333" }}>
          Más información en el siguiente enlace: <br />
          Více se dozvíte na tomto odkazu:
        </p>

        <a
          href={user.link}
          target="_blank"
          style={{ color: "#0073e6", textDecoration: "none", fontWeight: "bold", fontSize: "16px" }}
        >
          haz clic aquí / klikněte zde
        </a>

        <hr style={{ marginTop: "30px", border: "0", borderTop: "1px solid #eeeeee" }} />

        <p style={{ fontSize: "14px", color: "#888888" }}>
          Puedes encontrar más lecciones y exámenes en / Více lekcí a testů najdete na <br />
          <a
            href="https://aprendercheco.com"
            target="_blank"
            style={{ color: "#0073e6", textDecoration: "none", fontWeight: "bold" }}
          >
            www.aprendercheco.com
          </a>
        </p>

        <p style={{ fontSize: "14px", color: "#888888",marginTop:'80px' }}>
          Si ya no desea recibir estos correos electrónicos, puede cancelar la suscripción aquí:
        </p>

        <a
          href={`https://aprendercheco.com/unsubscribe?email=`}
          target="_blank"
          style={{
            display: "inline-block",
            
            backgroundColor: "#d32f2f",
            color: "#ffffff",
            textDecoration: "none",
            fontSize: '10px',
            padding: '4px',
            borderRadius: "4px",
            marginTop: "10px",
          }}
        >
          Cancelar suscripción
        </a>

        <hr style={{ marginTop: "30px", border: "0", borderTop: "1px solid #eeeeee" }} />

        <p style={{ fontSize: "12px", color: "#888888", textAlign: "left" }}>
          Este correo electrónico se envía a suscriptores de <strong>aprendercheco.com</strong>. Si ha recibido este correo por error, puede darse de baja en cualquier momento. <br />
          Tento e-mail je zasílán odběratelům <strong>aprendercheco.com</strong>. Pokud jste tento e-mail obdrželi omylem, můžete se kdykoli odhlásit.
        </p>

        <p style={{ fontSize: "12px", color: "#888888", textAlign: "left" }}>
          De acuerdo con el <strong>Reglamento General de Protección de Datos (GDPR)</strong>, respetamos su privacidad y sus datos personales nunca serán compartidos con terceros.
          <br />
          V souladu s <strong>Obecným nařízením o ochraně osobních údajů (GDPR)</strong> respektujeme vaše soukromí a vaše osobní údaje nebudou nikdy sdíleny s třetími stranami.
        </p>
      </div>
    </div>
    </div>
  );
}

export default UserForm;
