import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { Database, FolderOpen, LogOut, Settings2, ShieldCheck, Users, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  createAdminResource,
  createAdminAccount,
  createCategory,
  deleteAdminAccount,
  getAdminAdmins,
  getAdminCategories,
  getAdminContacts,
  getAdminDownloads,
  getAdminOverview,
  getAdminResources,
  getAdminSyncEvents,
  getAdminUsers,
  updateAdminResource,
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const emptyResourceForm = {
  title: "",
  description: "",
  category_key: "",
  resource_type: "Guía",
  format_value: "PDF",
  featured: false,
  file: null,
};

export default function AdminDashboardPage() {
  const { adminSession, logoutAdmin } = useAuth();
  const [overview, setOverview] = useState(null);
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [users, setUsers] = useState([]);
  const [downloads, setDownloads] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [syncEvents, setSyncEvents] = useState([]);
  const [selectedResourceId, setSelectedResourceId] = useState(null);
  const [resourceForm, setResourceForm] = useState(emptyResourceForm);
  const [categoryForm, setCategoryForm] = useState({ label: "", profile: "", description: "" });
  const [adminForm, setAdminForm] = useState({ username: "", password: "" });
  const [savingResource, setSavingResource] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const token = adminSession?.token;

  const loadAdminData = useCallback(async () => {
    if (!token) return;
    const [overviewData, resourcesData, categoriesData, adminsData, usersData, downloadsData, contactsData, syncEventsData] = await Promise.all([
      getAdminOverview(token),
      getAdminResources(token),
      getAdminCategories(token),
      getAdminAdmins(token),
      getAdminUsers(token),
      getAdminDownloads(token),
      getAdminContacts(token),
      getAdminSyncEvents(token),
    ]);
    setOverview(overviewData);
    setResources(resourcesData);
    setCategories(categoriesData);
    setAdmins(adminsData);
    setUsers(usersData);
    setDownloads(downloadsData);
    setContacts(contactsData);
    setSyncEvents(syncEventsData);
    setResourceForm((current) => ({
      ...current,
      category_key: current.category_key || categoriesData[0]?.key || "",
    }));
  }, [token]);

  useEffect(() => {
    loadAdminData().catch(() => setFeedbackMessage("No fue posible cargar toda la información del panel."));
  }, [token]);

  const selectedResource = useMemo(
    () => resources.find((resource) => resource.id === selectedResourceId),
    [resources, selectedResourceId]
  );

  if (!adminSession?.token) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleResourceChange = (event) => {
    const { name, value, type, checked, files } = event.target;
    setResourceForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : files ? files[0] : value,
    }));
  };

  const handleCategoryChange = (event) => {
    const { name, value } = event.target;
    setCategoryForm((current) => ({ ...current, [name]: value }));
  };

  const handleAdminChange = (event) => {
    const { name, value } = event.target;
    setAdminForm((current) => ({ ...current, [name]: value }));
  };

  const startEditing = (resource) => {
    setSelectedResourceId(resource.id);
    setResourceForm({
      title: resource.title,
      description: resource.description,
      category_key: resource.audience_key,
      resource_type: resource.resource_type,
      format_value: resource.format,
      featured: resource.featured,
      file: null,
    });
    setFeedbackMessage(`Editando: ${resource.title}`);
  };

  const resetResourceForm = () => {
    setSelectedResourceId(null);
    setResourceForm({ ...emptyResourceForm, category_key: categories[0]?.key || "" });
  };

  const submitResource = async (event) => {
    event.preventDefault();
    setSavingResource(true);
    try {
      if (selectedResourceId) {
        await updateAdminResource(token, selectedResourceId, resourceForm);
        setFeedbackMessage("Recurso actualizado correctamente.");
      } else {
        await createAdminResource(token, resourceForm);
        setFeedbackMessage("Recurso creado correctamente.");
      }
      resetResourceForm();
      await loadAdminData();
    } catch (error) {
      setFeedbackMessage(error?.response?.data?.detail || "No fue posible guardar el recurso.");
    } finally {
      setSavingResource(false);
    }
  };

  const submitCategory = async (event) => {
    event.preventDefault();
    setSavingCategory(true);
    try {
      await createCategory(token, categoryForm);
      setCategoryForm({ label: "", profile: "", description: "" });
      setFeedbackMessage("Categoría creada correctamente.");
      await loadAdminData();
    } catch (error) {
      setFeedbackMessage(error?.response?.data?.detail || "No fue posible crear la categoría.");
    } finally {
      setSavingCategory(false);
    }
  };

  const submitAdmin = async (event) => {
    event.preventDefault();
    setSavingAdmin(true);
    try {
      await createAdminAccount(token, adminForm);
      setAdminForm({ username: "", password: "" });
      setFeedbackMessage("Administrador agregado correctamente.");
      await loadAdminData();
    } catch (error) {
      setFeedbackMessage(error?.response?.data?.detail || "No fue posible crear el administrador.");
    } finally {
      setSavingAdmin(false);
    }
  };

  const removeAdmin = async (adminId) => {
    try {
      await deleteAdminAccount(token, adminId);
      setFeedbackMessage("Administrador eliminado correctamente.");
      await loadAdminData();
    } catch (error) {
      setFeedbackMessage(error?.response?.data?.detail || "No fue posible eliminar el administrador.");
    }
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,_#f8fafc_0%,_#eef3f8_100%)] px-6 py-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-slate-900 p-6 text-white shadow-xl shadow-slate-900/15">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-300">Administración</p>
            <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight" data-testid="admin-dashboard-title">
              Panel de control del portal educativo
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300" data-testid="admin-dashboard-description">
              Gestiona archivos, recursos, categorías y seguimiento institucional desde un solo lugar.
            </p>
          </div>

          <Button onClick={logoutAdmin} className="rounded-full bg-white text-slate-900 hover:bg-slate-100" data-testid="admin-logout-button">
            <LogOut className="h-4 w-4" />
            Salir
          </Button>
        </div>

        {overview ? (
          <section className="mt-8 grid gap-5 md:grid-cols-3 xl:grid-cols-8">
            {[
              { icon: ShieldCheck, label: "Admins", value: overview.admins_count },
              { icon: Users, label: "Usuarios", value: overview.users_count },
              { icon: FolderOpen, label: "Descargas", value: overview.downloads_count },
              { icon: Database, label: "Contactos", value: overview.contacts_count },
              { icon: Settings2, label: "Recursos", value: overview.resources_count },
              { icon: FolderOpen, label: "Categorías", value: overview.categories_count },
              { icon: Wifi, label: "Pendientes", value: overview.pending_syncs_count },
              { icon: Database, label: "Sheets", value: overview.sheets.configured ? "Lista" : "Pendiente" },
            ].map(({ icon: Icon, label, value }) => (
              <article key={label} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm" data-testid={`admin-stat-${label.toLowerCase()}`}>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-[#1E3A8A]"><Icon className="h-5 w-5" /></div>
                <p className="mt-5 font-heading text-3xl font-semibold text-slate-900">{value}</p>
                <p className="mt-1 text-sm text-slate-600">{label}</p>
              </article>
            ))}
          </section>
        ) : null}

        <div className="mt-6 rounded-[1.5rem] bg-amber-50 p-4 text-sm leading-7 text-amber-900" data-testid="admin-sheet-status-message">
          {overview?.sheets.message || "Cargando estado de Google Sheets..."}
        </div>

        {feedbackMessage ? (
          <div className="mt-6 rounded-[1.5rem] bg-slate-900 p-4 text-sm text-white" data-testid="admin-feedback-message">
            {feedbackMessage}
          </div>
        ) : null}

        <Tabs defaultValue="recursos" className="mt-8 w-full">
          <TabsList className="h-auto flex-wrap justify-start gap-2 rounded-[1.5rem] bg-white p-2 shadow-sm">
            <TabsTrigger value="recursos" data-testid="admin-tab-resources">Recursos</TabsTrigger>
            <TabsTrigger value="administradores" data-testid="admin-tab-admins">Administradores</TabsTrigger>
            <TabsTrigger value="sincronizacion" data-testid="admin-tab-sync">Sincronización</TabsTrigger>
            <TabsTrigger value="categorias" data-testid="admin-tab-categories">Categorías</TabsTrigger>
            <TabsTrigger value="usuarios" data-testid="admin-tab-users">Usuarios</TabsTrigger>
            <TabsTrigger value="descargas" data-testid="admin-tab-downloads">Descargas</TabsTrigger>
            <TabsTrigger value="contactos" data-testid="admin-tab-contacts">Contactos</TabsTrigger>
          </TabsList>

          <TabsContent value="recursos" className="mt-6">
            <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
              <form onSubmit={submitResource} className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm" data-testid="admin-resource-form">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Gestión de recursos</p>
                    <h2 className="mt-3 font-heading text-3xl font-semibold text-slate-900">
                      {selectedResource ? "Editar recurso" : "Crear nuevo recurso"}
                    </h2>
                  </div>
                  {selectedResource ? (
                    <Button type="button" variant="outline" className="rounded-full" onClick={resetResourceForm} data-testid="admin-resource-reset-button">
                      Nuevo recurso
                    </Button>
                  ) : null}
                </div>

                <div className="mt-8 grid gap-5 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <Label htmlFor="resource-title">Título</Label>
                    <Input id="resource-title" name="title" value={resourceForm.title} onChange={handleResourceChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="admin-resource-title-input" required />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="resource-description">Descripción</Label>
                    <Textarea id="resource-description" name="description" value={resourceForm.description} onChange={handleResourceChange} className="mt-3 min-h-[140px] rounded-[1.5rem] border-slate-300" data-testid="admin-resource-description-input" required />
                  </div>
                  <div>
                    <Label htmlFor="resource-category">Categoría</Label>
                    <Select value={resourceForm.category_key} onValueChange={(value) => setResourceForm((current) => ({ ...current, category_key: value }))}>
                      <SelectTrigger id="resource-category" className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="admin-resource-category-select">
                        <SelectValue placeholder="Seleccionar categoría" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.key} data-testid={`admin-resource-category-option-${category.key}`}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="resource-type">Tipo de recurso</Label>
                    <Input id="resource-type" name="resource_type" value={resourceForm.resource_type} onChange={handleResourceChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="admin-resource-type-input" required />
                  </div>
                  <div>
                    <Label htmlFor="resource-format">Formato</Label>
                    <Select value={resourceForm.format_value} onValueChange={(value) => setResourceForm((current) => ({ ...current, format_value: value }))}>
                      <SelectTrigger id="resource-format" className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="admin-resource-format-select">
                        <SelectValue placeholder="Formato" />
                      </SelectTrigger>
                      <SelectContent>
                        {["PDF", "DOCX", "XLSX", "MP4", "MP3", "WAV", "OGG"].map((item) => (
                          <SelectItem key={item} value={item} data-testid={`admin-resource-format-option-${item.toLowerCase()}`}>
                            {item}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="resource-file">Archivo real</Label>
                    <Input id="resource-file" name="file" type="file" onChange={handleResourceChange} className="mt-3 h-12 rounded-2xl border-slate-300 pt-2.5" data-testid="admin-resource-file-input" />
                    <p className="mt-2 text-xs leading-6 text-slate-500" data-testid="admin-resource-file-help">
                      Puedes subir documentos, videos, canciones y podcasts. Los formatos multimedia quedarán listos para reproducirse y descargarse.
                    </p>
                  </div>
                  <label className="md:col-span-2 flex items-center gap-3 rounded-[1.25rem] bg-slate-50 p-4 text-sm text-slate-700" data-testid="admin-resource-featured-toggle">
                    <input type="checkbox" name="featured" checked={resourceForm.featured} onChange={handleResourceChange} className="h-4 w-4" />
                    Marcar como recurso destacado
                  </label>
                </div>

                <div className="mt-8 flex justify-end">
                  <Button type="submit" disabled={savingResource} className="rounded-full bg-[#1E3A8A] px-6 text-white hover:bg-[#1E40AF]" data-testid="admin-resource-submit-button">
                    {savingResource ? "Guardando..." : selectedResource ? "Actualizar recurso" : "Crear recurso"}
                  </Button>
                </div>
              </form>

              <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Biblioteca actual</p>
                <h2 className="mt-3 font-heading text-3xl font-semibold text-slate-900">Recursos disponibles</h2>
                <div className="mt-8 grid gap-4 max-h-[900px] overflow-y-auto pr-2">
                  {resources.map((resource) => (
                    <article key={resource.id} className="rounded-[1.5rem] border border-slate-200 p-5" data-testid={`admin-resource-card-${resource.slug}`}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{resource.format}</p>
                          <h3 className="mt-2 font-heading text-2xl font-semibold text-slate-900">{resource.title}</h3>
                          <p className="mt-2 text-sm text-slate-600">{resource.area_label} · {resource.resource_type}</p>
                        </div>
                        <Button type="button" variant="outline" className="rounded-full" onClick={() => startEditing(resource)} data-testid={`admin-resource-edit-${resource.slug}`}>
                          Editar
                        </Button>
                      </div>
                      <p className="mt-4 text-sm leading-7 text-slate-600">{resource.description}</p>
                      <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                        <span data-testid={`admin-resource-file-status-${resource.slug}`}>{resource.has_custom_file ? "Con archivo real" : "Descarga generada"}</span>
                        {resource.featured ? <span data-testid={`admin-resource-featured-${resource.slug}`}>Destacado</span> : null}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="administradores" className="mt-6">
            <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
              <form onSubmit={submitAdmin} className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm" data-testid="admin-account-form">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Accesos del panel</p>
                <h2 className="mt-3 font-heading text-3xl font-semibold text-slate-900">Agregar administrador</h2>
                <div className="mt-8 space-y-5">
                  <div>
                    <Label htmlFor="admin-account-username">Usuario</Label>
                    <Input id="admin-account-username" name="username" value={adminForm.username} onChange={handleAdminChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="admin-account-username-input" required />
                  </div>
                  <div>
                    <Label htmlFor="admin-account-password">Contraseña</Label>
                    <Input id="admin-account-password" name="password" value={adminForm.password} onChange={handleAdminChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="admin-account-password-input" required />
                  </div>
                </div>
                <div className="mt-8 flex justify-end">
                  <Button type="submit" disabled={savingAdmin} className="rounded-full bg-[#1E3A8A] px-6 text-white hover:bg-[#1E40AF]" data-testid="admin-account-submit-button">
                    {savingAdmin ? "Guardando..." : "Crear administrador"}
                  </Button>
                </div>
              </form>

              <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Administradores activos</p>
                <h2 className="mt-3 font-heading text-3xl font-semibold text-slate-900">Usuarios con acceso al panel</h2>
                <div className="mt-8 grid gap-4">
                  {admins.map((admin) => (
                    <article key={admin.id} className="rounded-[1.5rem] border border-slate-200 p-5" data-testid={`admin-account-card-${admin.username.toLowerCase()}`}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{admin.source === "configured" ? "Definitivo" : admin.source === "temporary" ? "Temporal" : "Manual"}</p>
                          <h3 className="mt-2 font-heading text-2xl font-semibold text-slate-900">{admin.username}</h3>
                          <p className="mt-2 text-sm text-slate-600">Creado: {admin.created_at}</p>
                        </div>
                        {admin.username !== adminSession?.user?.username ? (
                          <Button type="button" variant="outline" className="rounded-full border-red-300 text-red-700 hover:bg-red-50" onClick={() => removeAdmin(admin.id)} data-testid={`admin-account-delete-${admin.username.toLowerCase()}`}>
                            Eliminar
                          </Button>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="sincronizacion" className="mt-6">
            <div className="grid gap-5">
              {syncEvents.map((event) => (
                <article key={event.id} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm" data-testid={`admin-sync-card-${event.id}`}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{event.kind}</p>
                      <h3 className="mt-2 font-heading text-2xl font-semibold text-slate-900">{event.target_label || event.target_id}</h3>
                      <p className="mt-2 text-sm text-slate-600">Intentos: {event.attempts} / {event.max_attempts}</p>
                    </div>
                    <span className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] ${event.status === "pending" ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`} data-testid={`admin-sync-status-${event.id}`}>
                      {event.status}
                    </span>
                  </div>
                  <p className="mt-4 text-sm text-slate-600">Acción: {event.action}</p>
                  <p className="mt-2 text-sm text-slate-600">Actualizado: {event.updated_at}</p>
                  {event.last_error ? (
                    <div className="mt-4 rounded-[1.25rem] bg-red-50 p-4 text-sm text-red-700" data-testid={`admin-sync-error-${event.id}`}>
                      {event.last_error}
                    </div>
                  ) : null}
                </article>
              ))}

              {syncEvents.length === 0 ? (
                <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white p-10 text-center" data-testid="admin-sync-empty-state">
                  <p className="font-heading text-2xl font-semibold text-slate-900">Todavía no hay eventos de sincronización registrados.</p>
                  <p className="mt-3 text-sm text-slate-600">Cuando el sistema envíe usuarios, descargas o contactos a Google Sheets, verás aquí el resultado.</p>
                </div>
              ) : null}
            </div>
          </TabsContent>

          <TabsContent value="categorias" className="mt-6">
            <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
              <form onSubmit={submitCategory} className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm" data-testid="admin-category-form">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Nuevas categorías</p>
                <h2 className="mt-3 font-heading text-3xl font-semibold text-slate-900">Crea y amplía el catálogo.</h2>
                <div className="mt-8 space-y-5">
                  <div>
                    <Label htmlFor="category-label">Nombre visible</Label>
                    <Input id="category-label" name="label" value={categoryForm.label} onChange={handleCategoryChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="admin-category-label-input" required />
                  </div>
                  <div>
                    <Label htmlFor="category-profile">Perfil asociado</Label>
                    <Input id="category-profile" name="profile" value={categoryForm.profile} onChange={handleCategoryChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="admin-category-profile-input" required />
                  </div>
                  <div>
                    <Label htmlFor="category-description">Descripción</Label>
                    <Textarea id="category-description" name="description" value={categoryForm.description} onChange={handleCategoryChange} className="mt-3 min-h-[160px] rounded-[1.5rem] border-slate-300" data-testid="admin-category-description-input" required />
                  </div>
                </div>
                <div className="mt-8 flex justify-end">
                  <Button type="submit" disabled={savingCategory} className="rounded-full bg-[#1E3A8A] px-6 text-white hover:bg-[#1E40AF]" data-testid="admin-category-submit-button">
                    {savingCategory ? "Guardando..." : "Crear categoría"}
                  </Button>
                </div>
              </form>

              <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Categorías activas</p>
                <h2 className="mt-3 font-heading text-3xl font-semibold text-slate-900">Estructura actual del portal</h2>
                <div className="mt-8 grid gap-4">
                  {categories.map((category) => (
                    <article key={category.id} className="rounded-[1.5rem] border border-slate-200 p-5" data-testid={`admin-category-card-${category.key}`}>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{category.profile}</p>
                      <h3 className="mt-2 font-heading text-2xl font-semibold text-slate-900">{category.label}</h3>
                      <p className="mt-2 text-sm leading-7 text-slate-600">{category.description}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="usuarios" className="mt-6">
            <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm" data-testid="admin-users-table">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Nombre</th><th className="px-5 py-4">Correo</th><th className="px-5 py-4">Institución</th><th className="px-5 py-4">Teléfono</th><th className="px-5 py-4">Último acceso</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-t border-slate-200" data-testid={`admin-user-row-${user.id}`}>
                        <td className="px-5 py-4">{user.name}</td><td className="px-5 py-4">{user.email}</td><td className="px-5 py-4">{user.institution}</td><td className="px-5 py-4">{user.phone}</td><td className="px-5 py-4">{user.last_login_at || "Sin acceso"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="descargas" className="mt-6">
            <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm" data-testid="admin-downloads-table">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Fecha</th><th className="px-5 py-4">Usuario</th><th className="px-5 py-4">Institución</th><th className="px-5 py-4">Recurso</th><th className="px-5 py-4">Archivo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {downloads.map((download) => (
                      <tr key={download.id} className="border-t border-slate-200" data-testid={`admin-download-row-${download.id}`}>
                        <td className="px-5 py-4">{download.downloaded_at}</td><td className="px-5 py-4">{download.name}</td><td className="px-5 py-4">{download.institution}</td><td className="px-5 py-4">{download.resource_title}</td><td className="px-5 py-4">{download.file_name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="contactos" className="mt-6">
            <div className="grid gap-5">
              {contacts.map((contact) => (
                <article key={contact.id} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm" data-testid={`admin-contact-card-${contact.id}`}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">{contact.profile}</p>
                      <h3 className="mt-2 font-heading text-2xl font-semibold text-slate-900">{contact.name}</h3>
                      <p className="mt-2 text-sm text-slate-600">{contact.email} · {contact.institution}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">{contact.status}</span>
                  </div>
                  <p className="mt-4 text-sm font-medium text-[#1E3A8A]">{contact.interest_area}</p>
                  <p className="mt-4 text-sm leading-7 text-slate-600">{contact.message}</p>
                </article>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
