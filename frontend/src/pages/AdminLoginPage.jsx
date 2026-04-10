import { useState } from "react";
import { Navigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAdmin } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function AdminLoginPage() {
  const { adminSession, setAdminSession } = useAuth();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (adminSession?.token) {
    return <Navigate to="/admin" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const session = await loginAdmin(formData);
      setAdminSession(session);
    } catch (error) {
      setErrorMessage(error?.response?.data?.detail || "No fue posible ingresar al panel.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(30,58,138,0.12),_transparent_30%),linear-gradient(180deg,_#f8fafc_0%,_#eef3f8_100%)] px-6 py-12">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[2rem] bg-slate-900 p-8 text-white shadow-2xl shadow-slate-900/15 sm:p-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">Panel administrador</p>
          <h1 className="mt-4 font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl" data-testid="admin-login-title">
            Gestiona recursos, categorías y seguimiento del portal.
          </h1>
          <p className="mt-6 text-sm leading-8 text-slate-300" data-testid="admin-login-description">
            Desde aquí podrás subir archivos reales, editar el catálogo y revisar usuarios, descargas y contactos registrados.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm sm:p-10" data-testid="admin-login-form">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Acceso seguro</p>
          <h2 className="mt-4 font-heading text-3xl font-semibold text-slate-900">Ingresa con tu usuario administrador.</h2>

          <div className="mt-8 space-y-6">
            <div>
              <Label htmlFor="admin-username">Usuario</Label>
              <Input id="admin-username" name="username" value={formData.username} onChange={handleChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="admin-username-input" required />
            </div>
            <div>
              <Label htmlFor="admin-password">Contraseña</Label>
              <Input id="admin-password" name="password" type="password" value={formData.password} onChange={handleChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="admin-password-input" required />
            </div>
          </div>

          {errorMessage ? (
            <div className="mt-6 rounded-[1.25rem] bg-red-50 p-4 text-sm text-red-700" data-testid="admin-login-error-message">
              {errorMessage}
            </div>
          ) : null}

          <div className="mt-8 flex justify-end">
            <Button type="submit" disabled={submitting} className="rounded-full bg-[#1E3A8A] px-6 text-white hover:bg-[#1E40AF]" data-testid="admin-login-submit-button">
              {submitting ? "Ingresando..." : "Entrar al panel"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
