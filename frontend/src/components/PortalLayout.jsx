import { NavLink } from "react-router-dom";
import { Building2, CalendarDays, HandHeart, LibraryBig, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const navItems = [
  { to: "/", label: "Inicio", icon: Building2 },
  { to: "/catalogo", label: "Catálogo", icon: LibraryBig },
  { to: "/iglesias-cristianas", label: "Recursos para iglesias cristianas", icon: HandHeart },
  { to: "/novedades", label: "Novedades", icon: CalendarDays },
  { to: "/donaciones", label: "Donaciones", icon: HandHeart },
  { href: "https://www.yenniferortiz.com", label: "Qué es Método Zitro", icon: Building2, external: true },
  { to: "/contacto", label: "Contacto", icon: Mail },
];

export const PortalLayout = ({ children }) => {
  const { userSession, logoutUser } = useAuth();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(30,58,138,0.08),_transparent_28%),linear-gradient(180deg,_#f8fafc_0%,_#eef3f8_52%,_#f8fafc_100%)] text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-8 lg:px-12">
          <NavLink
            to="/"
            className="flex items-center gap-3"
            data-testid="site-logo-link"
          >
            <div className="flex h-14 w-20 items-center justify-center rounded-2xl bg-white p-2 shadow-lg shadow-blue-900/10 ring-1 ring-slate-200">
              <img src="/zitro-logo.png" alt="Logo Zitro" className="max-h-full w-full object-contain" data-testid="site-logo-image" />
            </div>
            <div>
              <p className="font-heading text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                Área educativa
              </p>
              <p className="font-heading text-lg font-semibold text-slate-900">
                Portal institucional
              </p>
            </div>
          </NavLink>

          <nav className="flex flex-wrap items-center gap-2" data-testid="primary-navigation">
            {navItems.map(({ to, href, label, icon: Icon, external }) => {
              if (external) {
                return (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    data-testid={`nav-link-${label.toLowerCase()}`}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </a>
                );
              }

              return (
                <NavLink
                  key={to}
                  to={to}
                  data-testid={`nav-link-${label.toLowerCase()}`}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-slate-900 text-white"
                        : "bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              );
            })}
          </nav>

          <div className="flex flex-wrap items-center gap-3">
            {userSession?.user ? (
              <div className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm text-white" data-testid="header-user-session">
                <Building2 className="h-4 w-4" />
                <span>{userSession.user.name}</span>
                <button type="button" onClick={logoutUser} className="rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/20" data-testid="header-logout-button">
                  Cerrar sesión
                </button>
              </div>
            ) : null}

            <Button asChild variant="outline" className="rounded-full border-slate-300 px-5 text-slate-700 hover:bg-slate-100" data-testid="header-admin-button">
              <NavLink to="/admin/login">Admin</NavLink>
            </Button>

            <Button
              asChild
              className="rounded-full bg-[#1E3A8A] px-5 text-white hover:bg-[#1E40AF]"
              data-testid="header-contact-button"
            >
              <NavLink to="/contacto">Solicitar información</NavLink>
            </Button>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="mt-20 bg-slate-900 py-16 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 sm:px-8 lg:grid-cols-[1.5fr_1fr_1fr] lg:px-12">
          <div className="space-y-4">
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
              Recursos para instituciones educativas
            </p>
            <h2 className="font-heading text-3xl font-semibold text-white" data-testid="footer-heading">
              Un portal claro para docentes, directivos, familias y estudiantes.
            </h2>
            <p className="max-w-xl text-sm leading-7 text-slate-400" data-testid="footer-description">
              Accede a materiales descargables, novedades institucionales y rutas de implementación para fortalecer la comunidad educativa.
            </p>
          </div>

          <div>
            <p className="font-heading text-sm font-semibold text-white">Secciones</p>
            <div className="mt-4 flex flex-col gap-3">
              {navItems.map(({ to, href, label, external }) =>
                external ? (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                    data-testid={`footer-link-${label.toLowerCase()}`}
                  >
                    {label}
                  </a>
                ) : (
                  <NavLink
                    key={to}
                    to={to}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                    data-testid={`footer-link-${label.toLowerCase()}`}
                  >
                    {label}
                  </NavLink>
                )
              )}
            </div>
          </div>

          <div>
            <p className="font-heading text-sm font-semibold text-white">Valor del portal</p>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li data-testid="footer-value-library">Biblioteca descargable por perfiles</li>
              <li data-testid="footer-value-followup">Seguimiento institucional y alertas</li>
              <li data-testid="footer-value-news">Novedades y eventos centralizados</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};
