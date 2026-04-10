import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Image as ImageIcon, Search, Users } from "lucide-react";
import { ResourceCard } from "@/components/ResourceCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getResources } from "@/lib/api";

const schoolImages = {
  hero: "https://customer-assets.emergentagent.com/job_recursos-edu/artifacts/qa18auv6_image.png",
  meeting: "https://customer-assets.emergentagent.com/job_recursos-edu/artifacts/r30ooi9q_image.png",
  team: "https://customer-assets.emergentagent.com/job_recursos-edu/artifacts/r6pdgyzm_image.png",
  workshop: "https://customer-assets.emergentagent.com/job_recursos-edu/artifacts/w7lsw3vu_image.png",
  classroom: "https://customer-assets.emergentagent.com/job_recursos-edu/artifacts/i3plnh00_image.png",
};

const imageHighlights = [
  {
    title: "Acompañamiento pedagógico en equipo",
    description: "Reuniones, formación y planeación institucional para fortalecer procesos dentro del colegio.",
    image: schoolImages.meeting,
    testId: "catalog-highlight-meeting",
  },
  {
    title: "Trabajo directo con estudiantes",
    description: "Experiencias guiadas, talleres y actividades que conectan aprendizaje, emoción y convivencia.",
    image: schoolImages.workshop,
    testId: "catalog-highlight-workshop",
  },
  {
    title: "Comunidad educativa cercana",
    description: "Equipos humanos, cercanos y comprometidos con el bienestar integral de niños, jóvenes y docentes.",
    image: schoolImages.classroom,
    testId: "catalog-highlight-classroom",
  },
];

const audiences = [
  { value: "todos", label: "Todos" },
  { value: "docentes", label: "Docentes" },
  { value: "directivos", label: "Directivos" },
  { value: "estudiantes", label: "Estudiantes" },
  { value: "padres", label: "Padres" },
  { value: "home-school", label: "Home School" },
  { value: "cristiano", label: "Cristiano" },
  { value: "secular", label: "Secular" },
  { value: "transversal", label: "Transversal" },
];

const formats = ["todos", "DOCX", "PDF", "XLSX", "MP4"];

export default function CatalogPage() {
  const [resources, setResources] = useState([]);
  const [audience, setAudience] = useState("todos");
  const [format, setFormat] = useState("todos");
  const [search, setSearch] = useState("");

  useEffect(() => {
    getResources({ audience, format_type: format, search }).then(setResources).catch(console.error);
  }, [audience, format, search]);

  const highlightedCount = useMemo(() => resources.filter((item) => item.featured).length, [resources]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:px-12">
      <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Catálogo oficial</p>
          <h1 className="mt-4 font-heading text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl" data-testid="catalog-page-title">
            Para colegios: biblioteca descargable y experiencias reales de implementación.
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-8 text-slate-600 sm:text-base" data-testid="catalog-page-description">
            Filtra por perfil, formato y necesidad institucional para encontrar guías, plantillas, instrumentos y materiales listos para implementar.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.5rem] bg-white p-5 shadow-sm" data-testid="catalog-stat-results">
              <p className="font-heading text-3xl font-semibold text-slate-900">{resources.length}</p>
              <p className="text-sm text-slate-600">Resultados actuales</p>
            </div>
            <div className="rounded-[1.5rem] bg-white p-5 shadow-sm" data-testid="catalog-stat-highlighted">
              <p className="font-heading text-3xl font-semibold text-slate-900">{highlightedCount}</p>
              <p className="text-sm text-slate-600">Destacados visibles</p>
            </div>
            <div className="rounded-[1.5rem] bg-white p-5 shadow-sm" data-testid="catalog-stat-formats">
              <p className="font-heading text-3xl font-semibold text-slate-900">4</p>
              <p className="text-sm text-slate-600">Formatos disponibles</p>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
          <img src={schoolImages.hero} alt="Equipo Zitro en contexto escolar" className="aspect-[16/11] w-full object-cover object-center" data-testid="catalog-banner-image" />
        </motion.div>
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <motion.article initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm" data-testid="catalog-story-card">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1E3A8A]">
            <Users className="h-5 w-5" />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Presencia en colegios</p>
          <h2 className="mt-3 font-heading text-3xl font-semibold text-slate-900">Las imágenes ahora muestran experiencias reales del trabajo institucional.</h2>
          <p className="mt-4 text-sm leading-8 text-slate-600" data-testid="catalog-story-description">
            Integré tus fotos propias para que la sección “Para colegios” refleje mejor el acompañamiento con estudiantes, docentes, equipos de formación y comunidad educativa.
          </p>
        </motion.article>

        <div className="grid gap-6 sm:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm" data-testid="catalog-team-image-card">
            <img src={schoolImages.team} alt="Equipo institucional de Zitro" className="aspect-[4/3] w-full object-cover object-center" data-testid="catalog-team-image" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm" data-testid="catalog-outdoor-image-card">
            <img src={schoolImages.classroom} alt="Equipo profesional frente a institución educativa" className="aspect-[4/3] w-full object-cover object-center" data-testid="catalog-outdoor-image" />
          </motion.div>
        </div>
      </section>

      <section className="mt-12">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <ImageIcon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Galería institucional</p>
            <h2 className="mt-2 font-heading text-3xl font-semibold text-slate-900">Imágenes destacadas para la experiencia “Para colegios”.</h2>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {imageHighlights.map((item) => (
            <motion.article key={item.title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm" data-testid={item.testId}>
              <img src={item.image} alt={item.title} className="aspect-[4/3] w-full object-cover object-center" data-testid={`${item.testId}-image`} />
              <div className="p-6">
                <h3 className="font-heading text-2xl font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <div>
            <label className="text-sm font-medium text-slate-700" htmlFor="resource-search">Buscar recurso</label>
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input id="resource-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Ej. guía, PEI, regulación emocional" className="h-12 rounded-full border-slate-300 pl-11" data-testid="catalog-search-input" />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700" htmlFor="format-select">Formato</label>
            <Select value={format} onValueChange={setFormat}>
              <SelectTrigger id="format-select" className="mt-3 h-12 rounded-full border-slate-300 px-5" data-testid="catalog-format-select">
                <SelectValue placeholder="Seleccionar formato" />
              </SelectTrigger>
              <SelectContent>
                {formats.map((item) => (
                  <SelectItem key={item} value={item} data-testid={`catalog-format-option-${item.toLowerCase()}`}>
                    {item === "todos" ? "Todos los formatos" : item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto pb-2">
          <Tabs value={audience} onValueChange={setAudience} className="w-full">
            <TabsList className="h-auto flex-wrap justify-start gap-2 rounded-[1.5rem] bg-slate-100 p-2">
              {audiences.map((item) => (
                <TabsTrigger key={item.value} value={item.value} className="rounded-full px-4 py-2 data-[state=active]:bg-white data-[state=active]:text-slate-900" data-testid={`catalog-audience-tab-${item.value}`}>
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </section>

      <section className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {resources.map((resource) => (
          <ResourceCard key={resource.slug} resource={resource} />
        ))}
      </section>

      {resources.length === 0 && (
        <div className="mt-10 rounded-[1.75rem] border border-dashed border-slate-300 bg-white p-10 text-center" data-testid="catalog-empty-state">
          <p className="font-heading text-2xl font-semibold text-slate-900">No encontramos recursos con esos filtros.</p>
          <p className="mt-3 text-sm text-slate-600">Prueba otra búsqueda o cambia el perfil seleccionado para ver más materiales.</p>
        </div>
      )}
    </div>
  );
}
