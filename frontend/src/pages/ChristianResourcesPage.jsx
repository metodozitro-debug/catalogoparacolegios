import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BookOpenCheck, Church, Headphones, Mic2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ResourceCard } from "@/components/ResourceCard";
import { getResources } from "@/lib/api";

const pillarCards = [
  {
    icon: Church,
    title: "Formación para iglesias cristianas",
    description:
      "Esta página queda preparada para organizar materiales, currículos y acompañamiento enfocados en ministerios, colegios cristianos e iniciativas de impacto social.",
  },
  {
    icon: Headphones,
    title: "Contenido multimedia",
    description:
      "Podrás subir canciones, podcasts, audios y videos para reproducirlos dentro del portal y también ofrecer su descarga.",
  },
  {
    icon: Mic2,
    title: "Espacio listo para nuevos textos",
    description:
      "Dejé esta sección preparada para recibir el contenido nuevo que luego quieras incorporar sobre Método Zitro en contextos cristianos.",
  },
];

export default function ChristianResourcesPage() {
  const [resources, setResources] = useState([]);

  useEffect(() => {
    getResources({ audience: "cristiano" }).then(setResources).catch(console.error);
  }, []);

  const mediaResources = useMemo(
    () => resources.filter((resource) => resource.has_custom_file && resource.media_kind),
    [resources]
  );

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:px-12">
      <section className="grid gap-8 lg:grid-cols-[1fr_0.95fr] lg:items-center">
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2rem] bg-slate-900 p-8 text-white shadow-2xl shadow-slate-900/15 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-300">Recursos para iglesias cristianas</p>
          <h1 className="mt-4 font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl" data-testid="christian-page-title">
            Un espacio dedicado para fe, formación y acompañamiento integral.
          </h1>
          <p className="mt-6 text-sm leading-8 text-slate-200 sm:text-base" data-testid="christian-page-description">
            Aquí podrás reunir documentos, canciones, videos, podcasts y materiales pedagógicos enfocados en iglesias, ministerios, colegios cristianos y proyectos de transformación social.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Button asChild className="rounded-full bg-white px-6 text-slate-900 hover:bg-slate-100" data-testid="christian-page-catalog-button">
              <Link to="/catalogo">Ver catálogo general</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full border-white/40 bg-transparent px-6 text-white hover:bg-white/10" data-testid="christian-page-contact-button">
              <Link to="/contacto">Solicitar acompañamiento</Link>
            </Button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Estado de esta sección</p>
          <h2 className="mt-4 font-heading text-3xl font-semibold text-slate-900">Base creada para que luego añadas tu contenido propio.</h2>
          <p className="mt-4 text-sm leading-7 text-slate-600" data-testid="christian-page-placeholder-text">
            Por ahora dejé el diseño, la estructura y el catálogo inicial listos. Cuando me compartas los textos y recursos nuevos, esta página se puede ampliar sin volver a construir la base.
          </p>
          <div className="mt-8 rounded-[1.5rem] bg-amber-50 p-5 text-sm leading-7 text-amber-900" data-testid="christian-page-admin-note">
            Desde el panel administrador ya puedes cargar videos, canciones, podcasts, documentos y más archivos para esta sección.
          </div>
        </motion.div>
      </section>

      <section className="mt-10 grid gap-5 md:grid-cols-3">
        {pillarCards.map(({ icon: Icon, title, description }) => (
          <article key={title} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm" data-testid={`christian-pillar-${title.toLowerCase().replaceAll(" ", "-")}`}>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1E3A8A]"><Icon className="h-5 w-5" /></div>
            <h3 className="mt-5 font-heading text-2xl font-semibold text-slate-900">{title}</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">{description}</p>
          </article>
        ))}
      </section>

      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Multimedia cristiana</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-slate-900">Reproducciones activas dentro del portal.</h2>
          </div>
        </div>

        {mediaResources.length === 0 ? (
          <div className="mt-8 rounded-[1.75rem] border border-dashed border-slate-300 bg-white p-10 text-center" data-testid="christian-media-empty-state">
            <p className="font-heading text-2xl font-semibold text-slate-900">Todavía no hay videos, canciones o podcasts publicados aquí.</p>
            <p className="mt-3 text-sm text-slate-600">Cuando los subas desde el panel administrador, quedarán listos para reproducirse y descargarse en esta página.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {mediaResources.map((resource) => (
              <ResourceCard key={resource.slug} resource={resource} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-14">
        <div className="flex items-center gap-3">
          <BookOpenCheck className="h-6 w-6 text-[#1E3A8A]" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Catálogo inicial</p>
            <h2 className="mt-2 font-heading text-3xl font-semibold text-slate-900">Recursos base para iglesias cristianas.</h2>
          </div>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {resources.map((resource) => (
            <ResourceCard key={resource.slug} resource={resource} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
