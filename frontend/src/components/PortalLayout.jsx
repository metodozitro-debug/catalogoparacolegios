import { NavLink } from "react-router-dom";
import { Building2, CalendarDays, HandHeart, LibraryBig, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const navItems = [
  { to: "/", label: "Inicio", icon: Building2 },
  { to: "/catalogo", label: "Para colegios", icon: LibraryBig },
  { to: "/iglesias-cristianas", label: "Para iglesias cristianas", icon: HandHeart },
  { href: "https://www.yenniferortiz.com", label: "Qué es Método Zitro?", icon: Building2, external: true },
  { to: "/donaciones", label: "Donaciones", icon: HandHeart },
  { to: "/contacto", label: "Contacto", icon: Mail },
  { to: "/novedades", label: "Novedades", icon: CalendarDays },
];

export const PortalLayout = ({ children }) => {
  const { userSession, logoutUser } = useAuth();
  const firstRowItems = navItems.slice(0, 4);
  const secondRowItems = navItems.slice(4);

  const renderNavItem = ({ to, href, label, icon: Icon, external }) => {
    const baseClasses = "inline-flex min-h-[68px] items-center justify-center gap-3 rounded-[1.85rem] border-2 border-transparent bg-white px-6 py-4 text-base font-medium text-slate-700 shadow-[0_12px_30px_rgba(15,23,42,0.06)] transition-all hover:-translate-y-0.5 hover:border-slate-200 hover:text-slate-900";

    if (external) {
      return (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          data-testid={`nav-link-${label.toLowerCase()}`}
          className={`${baseClasses} min-w-[240px]`}
        >
          <Icon className="h-5 w-5 shrink-0" />
          <span>{label}</span>
        </a>
      );
    }

    return (
      <NavLink
        key={to}
        to={to}
        data-testid={`nav-link-${label.toLowerCase()}`}
        className={({ isActive }) =>
          `${baseClasses} ${
            isActive
              ? "border-slate-900 text-slate-900 shadow-[0_18px_35px_rgba(15,23,42,0.08)]"
              : "border-transparent"
          }`
        }
      >
        <Icon className="h-5 w-5 shrink-0" />
        <span>{label}</span>
      </NavLink>
    );
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(30,58,138,0.08),_transparent_28%),linear-gradient(180deg,_#f8fafc_0%,_#eef3f8_52%,_#f8fafc_100%)] text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <NavLink
              to="/"
              className="flex items-center gap-5"
              data-testid="site-logo-link"
            >
              <div className="flex h-24 w-28 items-center justify-center rounded-[2rem] bg-white p-3 shadow-[0_20px_48px_rgba(15,23,42,0.08)] ring-1 ring-slate-200">
                <img src="/zitro-logo.png" alt="Logo Zitro" className="max-h-full w-full object-contain" data-testid="site-logo-image" />
              </div>
              <div className="flex flex-col justify-center">
                <p className="font-condensed text-2xl font-medium uppercase tracking-[0.24em] text-slate-500 sm:text-3xl">
                  Área educativa
                </p>
                <p className="font-condensed text-[4.2rem] font-semibold uppercase leading-[0.9] tracking-[-0.04em] text-slate-950 sm:text-[5rem] lg:text-[5.6rem]">
                  Portal institucional
                </p>
              </div>
            </NavLink>

            {userSession?.user ? (
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-[0_12px_30px_rgba(15,23,42,0.06)]" data-testid="header-user-session">
                <Building2 className="h-4 w-4" />
                <span>{userSession.user.name}</span>
                <button type="button" onClick={logoutUser} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700 hover:bg-slate-200" data-testid="header-logout-button">
                  Cerrar sesión
                </button>
              </div>
            ) : null}
          </div>

          <div className="space-y-4">
            <nav className="flex flex-wrap items-center gap-4" data-testid="primary-navigation">
              {firstRowItems.map(renderNavItem)}
            </nav>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <nav className="flex flex-wrap items-center gap-4" data-testid="secondary-navigation">
                {secondRowItems.map(renderNavItem)}
              </nav>

              <div className="flex flex-wrap items-center gap-4">
                <Button asChild variant="outline" className="min-h-[64px] rounded-[1.75rem] border-slate-200 bg-white px-6 text-base text-slate-700 shadow-[0_12px_30px_rgba(15,23,42,0.06)] hover:bg-slate-50" data-testid="header-admin-button">
                  <NavLink to="/admin/login">Admin</NavLink>
                </Button>

                <Button
                  asChild
                  className="min-h-[68px] rounded-[1.85rem] bg-[#2946A6] px-8 text-base text-white shadow-[0_18px_35px_rgba(41,70,166,0.32)] hover:bg-[#233E96]"
                  data-testid="header-contact-button"
                >
                  <NavLink to="/contacto">Solicitar información</NavLink>
                </Button>
              </div>
            </div>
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
