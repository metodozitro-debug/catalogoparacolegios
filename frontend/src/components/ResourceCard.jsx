import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowDownToLine, FileSpreadsheet, FileText, MonitorPlay, Shapes } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { downloadProtectedResource, getStreamUrl } from "@/lib/api";
import { buildDonationMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { useAuth } from "@/context/AuthContext";
import { UserAccessDialog } from "@/components/UserAccessDialog";

const formatIcons = {
  DOCX: FileText,
  PDF: Shapes,
  XLSX: FileSpreadsheet,
  MP4: MonitorPlay,
};

export const ResourceCard = ({ resource, compact = false }) => {
  const { userSession, logoutUser } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAccessDialogOpen, setIsAccessDialogOpen] = useState(false);
  const [downloadStarted, setDownloadStarted] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const Icon = formatIcons[resource.format] || FileText;

  const openAccessFlow = () => {
    setDownloadError("");
    if (userSession?.token) {
      setIsDialogOpen(true);
      return;
    }
    setIsAccessDialogOpen(true);
  };

  const handleContinueDownload = async () => {
    if (!userSession?.token) {
      setIsDialogOpen(false);
      setIsAccessDialogOpen(true);
      return;
    }

    setIsDownloading(true);
    setDownloadError("");
    try {
      await downloadProtectedResource(resource.slug, userSession.token);
      setDownloadStarted(true);
      setIsDialogOpen(false);
    } catch (error) {
      const detail = error?.response?.data?.detail;
      if (typeof detail === "string" && detail.includes("iniciar sesión")) {
        logoutUser();
        setIsDialogOpen(false);
        setIsAccessDialogOpen(true);
      }
      setDownloadError(detail || "No fue posible iniciar la descarga.");
    } finally {
      setIsDownloading(false);
    }
  };

  const donationMessage = buildDonationMessage({
    name: "",
    phone: "",
    amount: "",
    country: "",
    context: `Quiero apoyar la causa después de conocer el recurso: ${resource.title}.`,
  });

  const mediaPreview = resource.has_custom_file && resource.media_kind ? (
    resource.media_kind === "video" ? (
      <video controls className="mt-4 aspect-video w-full rounded-[1.25rem] bg-slate-950 object-cover" data-testid={`resource-video-${resource.slug}`}>
        <source src={getStreamUrl(resource.slug)} type="video/mp4" />
      </video>
    ) : (
      <div className="mt-4 rounded-[1.25rem] bg-slate-50 p-4" data-testid={`resource-audio-wrapper-${resource.slug}`}>
        <audio controls className="w-full" data-testid={`resource-audio-${resource.slug}`}>
          <source src={getStreamUrl(resource.slug)} type={resource.format === "OGG" ? "audio/ogg" : resource.format === "WAV" ? "audio/wav" : "audio/mpeg"} />
        </audio>
      </div>
    )
  ) : null;

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
        <Card className="h-full rounded-[1.5rem] border-slate-200 bg-white/95 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl">
          <CardContent className={`flex h-full flex-col ${compact ? "p-5" : "p-6"}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <Icon className="h-5 w-5" />
              </div>
              <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500" data-testid={`resource-format-${resource.slug}`}>
                {resource.format}
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-500">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-800" data-testid={`resource-audience-${resource.slug}`}>
                  {resource.profile_label}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1" data-testid={`resource-type-${resource.slug}`}>
                  {resource.resource_type}
                </span>
              </div>

              <h3 className="font-heading text-xl font-semibold text-slate-900" data-testid={`resource-title-${resource.slug}`}>
                {resource.title}
              </h3>
              <p className="text-sm leading-7 text-slate-600" data-testid={`resource-description-${resource.slug}`}>
                {resource.description}
              </p>
              {mediaPreview}
            </div>

            <div className="mt-4 rounded-[1.25rem] bg-amber-50 p-4 text-sm leading-7 text-amber-900" data-testid={`resource-donation-note-${resource.slug}`}>
              Antes de descargar, puedes apoyar esta causa desde la pestaña Donaciones o continuar directamente con tu recurso.
            </div>

            <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-200 pt-5 text-sm text-slate-500">
              <div>
                <p data-testid={`resource-area-${resource.slug}`}>{resource.area_label}</p>
                <p className="mt-1 font-medium text-slate-700" data-testid={`resource-size-${resource.slug}`}>
                  {resource.file_size}
                </p>
                {resource.media_kind ? (
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#1E3A8A]" data-testid={`resource-media-kind-${resource.slug}`}>
                    Reproducible en línea
                  </p>
                ) : null}
                {downloadStarted ? (
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700" data-testid={`resource-download-started-${resource.slug}`}>
                    Descarga iniciada
                  </p>
                ) : null}
              </div>

              <Button className="rounded-full bg-[#1E3A8A] px-4 text-white hover:bg-[#1E40AF]" data-testid={`resource-download-${resource.slug}`} onClick={openAccessFlow}>
                Descargar
                <ArrowDownToLine className="h-4 w-4" />
              </Button>
            </div>

            {downloadError ? (
              <div className="mt-4 rounded-[1.25rem] bg-red-50 p-4 text-sm text-red-700" data-testid={`resource-download-error-${resource.slug}`}>
                {downloadError}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </motion.div>

      <UserAccessDialog
        open={isAccessDialogOpen}
        onOpenChange={setIsAccessDialogOpen}
        onAuthenticated={() => setIsDialogOpen(true)}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-xl rounded-[1.75rem] border-slate-200 bg-white p-8">
          <DialogHeader>
            <DialogTitle className="font-heading text-3xl font-semibold text-slate-900" data-testid={`download-dialog-title-${resource.slug}`}>
              Antes de descargar tu recurso
            </DialogTitle>
            <DialogDescription className="mt-3 text-sm leading-7 text-slate-600" data-testid={`download-dialog-description-${resource.slug}`}>
              Estos materiales son financiados por ONG Zitro Internacional. Si deseas apoyar esta misión, puedes hacer un aporte voluntario por WhatsApp o continuar con la descarga de inmediato.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-[1.5rem] bg-slate-50 p-5 text-sm leading-7 text-slate-700" data-testid={`download-dialog-resource-${resource.slug}`}>
            <span className="font-semibold text-slate-900">Recurso:</span> {resource.title}
          </div>

          <DialogFooter className="mt-2 flex-col gap-3 sm:flex-row sm:justify-between sm:space-x-0">
            <Button asChild variant="outline" className="rounded-full border-[#1E3A8A] px-6 text-[#1E3A8A] hover:bg-blue-50" data-testid={`download-dialog-donate-${resource.slug}`}>
              <a href={buildWhatsAppUrl(donationMessage)} target="_blank" rel="noreferrer">
                Apoyar por WhatsApp
              </a>
            </Button>
            <Button className="rounded-full bg-[#1E3A8A] px-6 text-white hover:bg-[#1E40AF]" onClick={handleContinueDownload} disabled={isDownloading} data-testid={`download-dialog-continue-${resource.slug}`}>
              {isDownloading ? "Preparando..." : "Continuar descarga"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
