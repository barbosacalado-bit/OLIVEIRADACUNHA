/**
 * Configuração White-Label da Área Restrita
 * Centraliza identidade visual, logotipo, etiquetas e credenciais de acesso.
 */
window.ADMIN_CONFIG = {
  brand: {
    name: "Advocacia Oliveira da Cunha",
    subtitle: "Área Restrita • Andamentos Processuais",
    logoUrl: "assets/images/logo-hero-transparent.png",
    symbolUrl: "assets/images/logo-symbol.png",
    siteUrl: "index.html"
  },
  theme: {
    bordeaux: "#591115",
    bordeauxDark: "#3A0B0E",
    bordeauxDeep: "#240507",
    gold: "#B19154",
    goldLight: "#C9A96E",
    goldDark: "#8E7036",
    cream: "#F8F4EC",
    champagne: "#EFE6D4"
  },
  origins: ["ABASP", "Particular"],
  auth: {
    mode: "pin",
    // PIN de acesso local (em produção será validado via Firebase Auth / Worker)
    pin: "Bia2005%#",
    sessionKey: "odc_admin_unlocked_v1"
  },
  storageKey: "odc_admin_andamentos_v2"
};
