import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginUser, registerUser } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const initialRegisterData = {
  name: "",
  email: "",
  institution: "",
  phone: "",
};

const initialLoginData = {
  email: "",
  password: "",
};

export const UserAccessDialog = ({ open, onOpenChange, onAuthenticated }) => {
  const { setUserSession } = useAuth();
  const [registerData, setRegisterData] = useState(initialRegisterData);
  const [loginData, setLoginData] = useState(initialLoginData);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    setRegisterData((current) => ({ ...current, [name]: value }));
  };

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginData((current) => ({ ...current, [name]: value }));
  };

  const completeAuth = (session) => {
    setUserSession(session);
    setErrorMessage("");
    onAuthenticated?.(session);
    onOpenChange(false);
  };

  const submitRegister = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const session = await registerUser(registerData);
      completeAuth(session);
    } catch (error) {
      setErrorMessage(error?.response?.data?.detail || "No fue posible crear tu acceso.");
    } finally {
      setLoading(false);
    }
  };

  const submitLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const session = await loginUser(loginData);
      completeAuth(session);
    } catch (error) {
      setErrorMessage(error?.response?.data?.detail || "No fue posible iniciar sesión.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-[1.75rem] border-slate-200 bg-white p-8">
        <DialogHeader>
          <DialogTitle className="font-heading text-3xl font-semibold text-slate-900" data-testid="user-access-dialog-title">
            Acceso antes de descargar
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm leading-7 text-slate-600" data-testid="user-access-dialog-description">
            Regístrate o inicia sesión. Tu contraseña es tu número telefónico.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="registro" className="mt-4 w-full">
          <TabsList className="grid h-auto w-full grid-cols-2 rounded-[1.25rem] bg-slate-100 p-2">
            <TabsTrigger value="registro" data-testid="user-access-register-tab">Crear acceso</TabsTrigger>
            <TabsTrigger value="ingreso" data-testid="user-access-login-tab">Ingresar</TabsTrigger>
          </TabsList>

          <TabsContent value="registro" className="mt-6">
            <form onSubmit={submitRegister} className="grid gap-5 md:grid-cols-2" data-testid="user-register-form">
              <div>
                <Label htmlFor="register-name">Nombre</Label>
                <Input id="register-name" name="name" value={registerData.name} onChange={handleRegisterChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="register-name-input" required />
              </div>
              <div>
                <Label htmlFor="register-email">Correo</Label>
                <Input id="register-email" name="email" type="email" value={registerData.email} onChange={handleRegisterChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="register-email-input" required />
              </div>
              <div>
                <Label htmlFor="register-institution">Institución</Label>
                <Input id="register-institution" name="institution" value={registerData.institution} onChange={handleRegisterChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="register-institution-input" required />
              </div>
              <div>
                <Label htmlFor="register-phone">Teléfono</Label>
                <Input id="register-phone" name="phone" value={registerData.phone} onChange={handleRegisterChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="register-phone-input" required />
              </div>
              <div className="md:col-span-2 rounded-[1.25rem] bg-blue-50 p-4 text-sm leading-7 text-blue-900" data-testid="register-password-note">
                La contraseña se asigna automáticamente con el mismo número telefónico que registres.
              </div>
              <div className="md:col-span-2 flex justify-end">
                <Button type="submit" disabled={loading} className="rounded-full bg-[#1E3A8A] px-6 text-white hover:bg-[#1E40AF]" data-testid="register-submit-button">
                  {loading ? "Creando..." : "Crear acceso"}
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="ingreso" className="mt-6">
            <form onSubmit={submitLogin} className="grid gap-5 md:grid-cols-2" data-testid="user-login-form">
              <div>
                <Label htmlFor="login-email">Usuario / correo</Label>
                <Input id="login-email" name="email" type="email" value={loginData.email} onChange={handleLoginChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="login-email-input" required />
              </div>
              <div>
                <Label htmlFor="login-password">Contraseña / teléfono</Label>
                <Input id="login-password" name="password" value={loginData.password} onChange={handleLoginChange} className="mt-3 h-12 rounded-2xl border-slate-300" data-testid="login-password-input" required />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <Button type="submit" disabled={loading} className="rounded-full bg-[#1E3A8A] px-6 text-white hover:bg-[#1E40AF]" data-testid="login-submit-button">
                  {loading ? "Ingresando..." : "Ingresar"}
                </Button>
              </div>
            </form>
          </TabsContent>
        </Tabs>

        {errorMessage ? (
          <div className="rounded-[1.25rem] bg-red-50 p-4 text-sm text-red-700" data-testid="user-access-error-message">
            {errorMessage}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};
