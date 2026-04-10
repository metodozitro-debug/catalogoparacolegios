import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { HandHeart, Landmark, MessageCircleMore } from "lucide-react";
import { Toaster, toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildDonationMessage, buildImpactProjectMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

const initialForm = {
  name: "",
  phone: "",
  amount: "",
  country: "",
};

const commitments = [
  {
    icon: HandHeart,
    title: "Aportes voluntarios con propósito",
    description:
      "Cada contribución ayuda a sostener la investigación, la producción pedagógica y el acceso a materiales de alta calidad para comunidades educativas en LATAM.",
  },
  {
    icon: Landmark,
    title: "Impacto social para más instituciones",
    description:
      "La financiación solidaria permite acompañar a organizaciones que muchas veces no cuentan con recursos económicos suficientes para acceder a estas herramientas.",
  },
  {
    icon: MessageCircleMore,
    title: "Atención directa por asesor",
    description:
      "Al enviar tu mensaje por WhatsApp, un asesor podrá orientarte sobre aportes voluntarios o proyectos de impacto social.",
  },
];

export default function DonationsPage() {
  const [formData, setFormData] = useState(initialForm);

  const donationMessage = useMemo(
    () =>
      buildDonationMessage({
        ...formData,
        context: "Deseo apoyar la causa para ampliar el acceso a recursos educativos.",
      }),
    [formData]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleDonationClick = () => {
    if (!formData.name || !formData.phone || !formData.amount || !formData.country) {
      toast.error("Completa nombre, teléfono, monto y país antes de continuar.");
      return;
    }

    window.open(buildWhatsAppUrl(donationMessage), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:px-12">
      <Toaster richColors position="top-right" />

      <section className="grid gap-8 lg:grid-cols-[1fr_0.95fr] lg:items-start">
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2rem] bg-slate-900 p-8 text-white shadow-2xl shadow-slate-900/15 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-300">Donaciones</p>
          <h1 className="mt-4 font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl" data-testid="donations-page-title">
            Ayuda a que más instituciones accedan a recursos educativos de alta calidad.
          </h1>
          <div className="mt-6 space-y-5 text-sm leading-8 text-slate-200 sm:text-base">
            <p data-testid="donations-main-text">
              Estos materiales y recursos son financiados por ONG Zitro Internacional, una organización sin ánimo de lucro que trabaja para apoyar el mejoramiento de la educación y la formación social en la región.
            </p>
            <p data-testid="donations-secondary-text">
              Su labor parte del reconocimiento del ser humano como un ser integral — espíritu, alma y cuerpo — que necesita atención, comprensión de sus capacidades y acompañamiento en sus limitaciones. Este proceso de investigación científica y creación de contenido pedagógico permite apoyar a miles de organizaciones en LATAM que, en muchos casos, no tienen acceso económico a este tipo de herramientas.
            </p>
            <p data-testid="donations-cta-text">
              Si deseas hacer un aporte voluntario o conversar sobre un proyecto de impacto social, estaremos agradecidos de atenderte por WhatsApp para orientarte de inmediato.
            </p>
          </div>

          <div className="mt-10 grid gap-4">
            {commitments.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-[1.5rem] bg-white/10 p-5" data-testid={`donation-commitment-${title.toLowerCase().replaceAll(" ", "-")}`}>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-heading text-2xl font-semibold text-white">{title}</h2>
                <p className="mt-2 text-sm leading-7 text-slate-300">{description}</p>
              </article>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Aporte voluntario</p>
          <h2 className="mt-4 font-heading text-3xl font-semibold text-slate-900" data-testid="donations-form-title">
            Comparte tus datos y pasa directamente al asesor por WhatsApp.
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-600" data-testid="donations-form-description">
            Al continuar, se abrirá WhatsApp con un mensaje prellenado para facilitar la atención inmediata.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div>
              <Label htmlFor="donor-name">Nombre</Label>
              <Input id="donor-name" name="name" value={formData.name} onChange={handleChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="donation-name-input" />
            </div>
            <div>
              <Label htmlFor="donor-phone">Teléfono</Label>
              <Input id="donor-phone" name="phone" value={formData.phone} onChange={handleChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="donation-phone-input" />
            </div>
            <div>
              <Label htmlFor="donor-amount">Monto estimado</Label>
              <Input id="donor-amount" name="amount" value={formData.amount} onChange={handleChange} placeholder="Ej. USD 25" className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="donation-amount-input" />
            </div>
            <div>
              <Label htmlFor="donor-country">País</Label>
              <Input id="donor-country" name="country" value={formData.country} onChange={handleChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="donation-country-input" />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <Button onClick={handleDonationClick} className="rounded-full bg-[#1E3A8A] px-6 text-white hover:bg-[#1E40AF]" data-testid="donation-whatsapp-button">
              Donar por WhatsApp
            </Button>
            <Button asChild variant="outline" className="rounded-full border-[#1E3A8A] px-6 text-[#1E3A8A] hover:bg-blue-50" data-testid="impact-project-whatsapp-button">
              <a href={buildWhatsAppUrl(buildImpactProjectMessage())} target="_blank" rel="noreferrer">
                Hablar sobre impacto social
              </a>
            </Button>
          </div>

          <div className="mt-8 rounded-[1.5rem] bg-amber-50 p-5 text-sm leading-7 text-amber-900" data-testid="donations-note">
            Tu mensaje será enviado al asesor de inmediato al número de WhatsApp configurado para atención: +57 321 844 3009.
          </div>
        </motion.div>
      </section>
    </div>
  );
}
