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
    <>
      {successMessage && (
        <div className="bg-green-700 text-gray-100 mt-4 text-center">
          {successMessage}
        </div>
      )}

      <form className="space-y-6" onSubmit={handleSubmitEmail}>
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
    </>
  );
}

export default UserForm;
