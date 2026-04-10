import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BookOpenCheck, CircleAlert, GraduationCap, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ResourceCard } from "@/components/ResourceCard";
import { NewsCarousel } from "@/components/NewsCarousel";
import { getPortalOverview } from "@/lib/api";

const heroImage = "https://static.prod-images.emergentagent.com/jobs/8b456a58-36c4-490e-b25d-9fbe4636f6a2/images/0b4dafd9b05b5991f28a0a1634ebcae138c203068511bb3e125145c7fcf17c4b.png";
const campusImage = "https://images.unsplash.com/photo-1612277107663-a65c0f67be64?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjB1bml2ZXJzaXR5JTIwY2FtcHVzJTIwc3R1ZGVudHN8ZW58MHx8fHwxNzc1ODM0NjEzfDA&ixlib=rb-4.1.0&q=85";

const valueIcons = [BookOpenCheck, CircleAlert, ShieldCheck];

export default function HomePage() {
  const [portal, setPortal] = useState(null);

  useEffect(() => {
    getPortalOverview().then(setPortal).catch(console.error);
  }, []);

  const featuredResources = useMemo(() => portal?.featured_resources ?? [], [portal]);

  if (!portal) {
    return <div className="mx-auto max-w-7xl px-6 py-24 text-sm text-slate-600" data-testid="home-loading">Cargando portal educativo...</div>;
  }

  return (
    <div>
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:px-12 lg:py-16">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2rem] bg-slate-900 p-8 text-white shadow-2xl shadow-slate-900/15 sm:p-10 lg:p-12" style={{ backgroundImage: `linear-gradient(135deg, rgba(15,23,42,0.9), rgba(30,58,138,0.88)), url(${heroImage})`, backgroundSize: "cover", backgroundPosition: "center" }}>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-300" data-testid="hero-eyebrow">{portal.hero.eyebrow}</p>
          <h1 className="mt-6 max-w-3xl font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl" data-testid="hero-title">{portal.hero.title}</h1>
          <p className="mt-6 max-w-2xl text-sm leading-8 text-slate-200 sm:text-base" data-testid="hero-subtitle">{portal.hero.subtitle}</p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Button asChild className="rounded-full bg-white px-6 text-slate-900 hover:bg-slate-100" data-testid="hero-primary-button">
              <Link to="/catalogo">Explorar catálogo <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full border-white/40 bg-transparent px-6 text-white hover:bg-white/10" data-testid="hero-secondary-button">
              <Link to="/contacto">Solicitar acompañamiento</Link>
            </Button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid gap-6">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Indicadores clave</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              {portal.stats.map((stat) => (
                <div key={stat.label} className="rounded-[1.5rem] bg-slate-50 p-5" data-testid={`hero-stat-${stat.label.toLowerCase()}`}>
                  <p className="font-heading text-3xl font-semibold text-slate-900">{stat.value}</p>
                  <p className="mt-1 text-sm text-slate-600">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
            <img src={campusImage} alt="Comunidad educativa en campus moderno" className="aspect-[16/10] w-full object-cover object-center" data-testid="hero-side-image" />
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8 sm:px-8 lg:px-12">
        <div className="grid gap-6 lg:grid-cols-3">
          {portal.spotlights.map((item, index) => {
            const Icon = valueIcons[index];
            return (
              <motion.article key={item.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="rounded-[1.75rem] border border-slate-200 bg-white p-7 shadow-sm" data-testid={`spotlight-card-${index}`}>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1E3A8A]"><Icon className="h-5 w-5" /></div>
                <h2 className="mt-6 font-heading text-2xl font-semibold text-slate-900">{item.title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
              </motion.article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Perfiles cubiertos</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-slate-900">Recursos organizados por cada actor de la comunidad educativa.</h2>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {portal.profiles.map((profile) => (
            <motion.div key={profile.key} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm" data-testid={`profile-card-${profile.key}`}>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{profile.resource_count} recursos</p>
              <h3 className="mt-4 font-heading text-2xl font-semibold text-slate-900">{profile.label}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{profile.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Selección destacada</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-slate-900">Recursos listos para descargar y activar.</h2>
          </div>
          <Button asChild variant="outline" className="rounded-full border-[#1E3A8A] px-5 text-[#1E3A8A] hover:bg-blue-50" data-testid="featured-view-all-button">
            <Link to="/catalogo">Ver catálogo completo</Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {featuredResources.map((resource) => (
            <ResourceCard key={resource.slug} resource={resource} compact />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr]">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Ruta de implementación</p>
            <h2 className="mt-4 font-heading text-3xl font-semibold text-slate-900">Un proceso ordenado para activar el ecosistema.</h2>
            <div className="mt-8 space-y-5">
              {portal.implementation_steps.map((step) => (
                <div key={step.step} className="rounded-[1.5rem] bg-slate-50 p-5" data-testid={`implementation-step-${step.step}`}>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1E3A8A]">Paso {step.step}</p>
                  <h3 className="mt-2 font-heading text-xl font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">{step.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Novedades institucionales</p>
              <h2 className="mt-3 font-heading text-3xl font-semibold text-slate-900">Eventos, actualizaciones y sesiones de formación.</h2>
            </div>
            <NewsCarousel items={portal.news_events} />
          </div>
        </div>
      </section>
    </div>
  );
}