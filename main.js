// ===== Configuración: edita estos dos valores =====
// Enlace a la ficha de registro de clientes.
const URL_REGISTRO = "https://pieroduenas-prog.github.io/gf-ficha-registro/";
// Número de WhatsApp con código de país, solo dígitos (ej. "51987654321").
// Mientras esté vacío, los botones de WhatsApp llevan a la sección de contacto.
const WHATSAPP = "";
const WHATSAPP_MSG = "Hola, quisiera información para invertir con Global Funding.";
// ==================================================

document.querySelectorAll("[data-registro]").forEach((a) => {
  a.href = URL_REGISTRO;
  a.rel = "noopener";
});

if (WHATSAPP) {
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(WHATSAPP_MSG)}`;
  document.querySelectorAll("[data-whatsapp]").forEach((a) => {
    a.href = wa;
    a.target = "_blank";
    a.rel = "noopener";
  });
}

const burger = document.getElementById("burger");
const nav = document.getElementById("nav");
burger.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  burger.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  })
);

document.getElementById("year").textContent = new Date().getFullYear();
