import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Building2, MailCheck, MessageSquareMore } from "lucide-react";
import { Toaster, toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitContact, getPortalOverview } from "@/lib/api";

const initialForm = {
  name: "",
  institution: "",
  email: "",
  profile: "",
  interest_area: "",
  message: "",
};

export default function ContactPage() {
  const [portal, setPortal] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getPortalOverview().then(setPortal).catch(console.error);
  }, []);

  const profileOptions = useMemo(() => portal?.profiles ?? [], [portal]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await submitContact(formData);
      toast.success("Tu solicitud fue enviada correctamente.");
      setFormData(initialForm);
    } catch (error) {
      toast.error(error?.response?.data?.detail || "No fue posible enviar la solicitud.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:px-12">
      <Toaster richColors position="top-right" />
      <section className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2rem] bg-slate-900 p-8 text-white shadow-2xl shadow-slate-900/15">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-300">Contacto institucional</p>
          <h1 className="mt-4 font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl" data-testid="contact-page-title">
            Solicita información y prioriza los recursos adecuados para tu institución.
          </h1>
          <p className="mt-6 text-sm leading-8 text-slate-200 sm:text-base" data-testid="contact-page-description">
            Comparte el perfil de tu comunidad educativa, el área de interés y tus necesidades actuales para orientar la implementación del portal.
          </p>

          <div className="mt-10 space-y-4">
            <div className="rounded-[1.5rem] bg-white/10 p-5" data-testid="contact-benefit-response">
              <div className="flex items-center gap-3"><MailCheck className="h-5 w-5" /><p className="font-medium">Respuesta organizada</p></div>
              <p className="mt-2 text-sm leading-7 text-slate-300">Centraliza solicitudes de recursos, acompañamiento y capacitaciones.</p>
            </div>
            <div className="rounded-[1.5rem] bg-white/10 p-5" data-testid="contact-benefit-focus">
              <div className="flex items-center gap-3"><Building2 className="h-5 w-5" /><p className="font-medium">Priorización por perfil</p></div>
              <p className="mt-2 text-sm leading-7 text-slate-300">Define si el foco está en docentes, familias, estudiantes o gestión institucional.</p>
            </div>
            <div className="rounded-[1.5rem] bg-white/10 p-5" data-testid="contact-benefit-guidance">
              <div className="flex items-center gap-3"><MessageSquareMore className="h-5 w-5" /><p className="font-medium">Orientación clara</p></div>
              <p className="mt-2 text-sm leading-7 text-slate-300">Recibe una ruta de activación basada en las necesidades de tu contexto educativo.</p>
            </div>
          </div>
        </motion.div>

        <motion.form initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} onSubmit={handleSubmit} className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm sm:p-10" data-testid="contact-form">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="name" className="text-sm font-medium text-slate-700">Nombre</label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="contact-name-input" required />
            </div>
            <div>
              <label htmlFor="institution" className="text-sm font-medium text-slate-700">Institución</label>
              <Input id="institution" name="institution" value={formData.institution} onChange={handleChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="contact-institution-input" required />
            </div>
            <div>
              <label htmlFor="email" className="text-sm font-medium text-slate-700">Correo electrónico</label>
              <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="contact-email-input" required />
            </div>
            <div>
              <label htmlFor="interest_area" className="text-sm font-medium text-slate-700">Área de interés</label>
              <Input id="interest_area" name="interest_area" value={formData.interest_area} onChange={handleChange} placeholder="Ej. convivencia, PEI, regulación emocional" className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="contact-interest-input" required />
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="profile" className="text-sm font-medium text-slate-700">Perfil o público objetivo</label>
            <Input id="profile" name="profile" value={formData.profile} onChange={handleChange} list="profile-options" placeholder="Selecciona o escribe un perfil" className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="contact-profile-input" required />
            <datalist id="profile-options">
              {profileOptions.map((profile) => (
                <option key={profile.key} value={profile.label} />
              ))}
            </datalist>
          </div>

          <div className="mt-6">
            <label htmlFor="message" className="text-sm font-medium text-slate-700">Mensaje</label>
            <Textarea id="message" name="message" value={formData.message} onChange={handleChange} placeholder="Cuéntanos qué materiales o secciones necesitas priorizar." className="mt-3 min-h-[180px] rounded-[1.5rem] border-slate-300 px-4 py-4" data-testid="contact-message-input" required />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-md text-sm leading-7 text-slate-600" data-testid="contact-form-note">
              Este formulario ayuda a organizar solicitudes de recursos, acompañamiento y presentación institucional del portal.
            </p>
            <Button type="submit" disabled={submitting} className="rounded-full bg-[#1E3A8A] px-6 text-white hover:bg-[#1E40AF]" data-testid="contact-submit-button">
              {submitting ? "Enviando..." : "Enviar solicitud"}
            </Button>
          </div>
        </motion.form>
      </section>
    </div>
  );
}
