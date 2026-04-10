const WHATSAPP_NUMBER = "573218443009";

export const buildWhatsAppUrl = (message) => {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
};

export const buildDonationMessage = ({ name, phone, amount, country, context }) => {
  return [
    "Hola, quiero apoyar la misión de ONG Zitro Internacional.",
    "",
    `Nombre: ${name}`,
    `Teléfono: ${phone}`,
    `País: ${country}`,
    `Aporte estimado: ${amount}`,
    context ? `Interés: ${context}` : null,
    "",
    "Agradezco que un asesor me contacte para continuar el proceso.",
  ]
    .filter(Boolean)
    .join("\n");
};

export const buildImpactProjectMessage = () => {
  return [
    "Hola, deseo conversar sobre un proyecto de impacto social con ONG Zitro Internacional.",
    "",
    "Agradezco la orientación de un asesor por este medio.",
  ].join("\n");
};
