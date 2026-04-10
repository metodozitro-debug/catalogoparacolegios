import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CalendarClock, Newspaper, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { NewsCarousel } from "@/components/NewsCarousel";
import { getPortalOverview } from "@/lib/api";

const teacherImage = "https://images.unsplash.com/photo-1758685733926-00cba008215b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzd8MHwxfHNlYXJjaHwxfHx0ZWFjaGVyJTIwaGVscGluZyUyMHN0dWRlbnRzJTIwY2xhc3Nyb29tfGVufDB8fHx8MTc3NTgzNDYxM3ww&ixlib=rb-4.1.0&q=85";

const summaryCards = [
  { icon: Newspaper, title: "Actualizaciones del catálogo", text: "Mantén visibles las nuevas guías, formatos y recursos añadidos a la biblioteca institucional." },
  { icon: CalendarClock, title: "Agenda de formación", text: "Consulta talleres, jornadas y sesiones de acompañamiento para equipos docentes y directivos." },
  { icon: Users, title: "Vinculación de familias", text: "Comparte eventos y acciones para que padres y cuidadores participen activamente." },
];

export default function NewsPage() {
  const [portal, setPortal] = useState(null);

  useEffect(() => {
    getPortalOverview().then(setPortal).catch(console.error);
  }, []);

  if (!portal) {
    return <div className="mx-auto max-w-7xl px-6 py-24 text-sm text-slate-600" data-testid="news-loading">Cargando novedades...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:px-12">
      <section className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Novedades y eventos</p>
          <h1 className="mt-4 font-heading text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl" data-testid="news-page-title">
            Comunicación institucional centralizada y lista para compartir.
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-8 text-slate-600 sm:text-base" data-testid="news-page-description">
            Organiza próximos eventos, actualizaciones del catálogo y acciones de acompañamiento con una vista clara para toda la comunidad educativa.
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
          <img src={teacherImage} alt="Docente acompañando a estudiantes" className="aspect-[16/11] w-full object-cover object-center" data-testid="news-hero-image" />
        </motion.div>
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-3">
        {summaryCards.map(({ icon: Icon, title, text }) => (
          <Card key={title} className="rounded-[1.75rem] border-slate-200 bg-white shadow-sm" data-testid={`news-summary-card-${title.toLowerCase().replaceAll(" ", "-")}`}>
            <CardContent className="p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1E3A8A]"><Icon className="h-5 w-5" /></div>
              <h2 className="mt-5 font-heading text-2xl font-semibold text-slate-900">{title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{text}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="mt-12">
        <NewsCarousel items={portal.news_events} />
      </section>

      <section className="mt-14 grid gap-5 md:grid-cols-3">
        {portal.news_events.map((item, index) => (
          <motion.article key={item.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.05 }} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm" data-testid={`news-card-${item.id}`}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{item.type}</p>
            <h3 className="mt-4 font-heading text-2xl font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-3 text-sm font-medium text-[#1E3A8A]">{item.date}</p>
            <p className="mt-4 text-sm leading-7 text-slate-600">{item.summary}</p>
          </motion.article>
        ))}
      </section>
    </div>
  );
}
