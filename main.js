// ===== Configuración =====
// Enlace a la ficha de registro de clientes.
const URL_REGISTRO = "https://pieroduenas-prog.github.io/gf-ficha-registro/";
// Clave del borrador que usa la ficha (mismo dominio, así que los datos pasan sin ir en la URL).
const CLAVE_BORRADOR = "gf_ficha_borrador";
// ===========================

// Formulario de inicio: valida y lleva a la ficha con estos datos ya llenados.
(() => {
  const form = document.getElementById("registro");
  if (!form) return;
  const btn = form.querySelector("button[type=submit]");
  const error = document.getElementById("registro-error");
  const campo = (n) => form.elements[n];

  const validar = () => {
    const tipo = campo("tipo_documento").value;
    const num = campo("numero_documento").value.trim();
    const cel = campo("celular").value.replace(/[\s-]/g, "");
    const mail = campo("email").value.trim();
    const errores = [];
    if (tipo === "DNI" ? !/^\d{8}$/.test(num) : num.length < 6) errores.push(["numero_documento", tipo === "DNI" ? "El DNI tiene 8 dígitos." : "Revisa el número de documento."]);
    if (!/^\+?\d{9,15}$/.test(cel)) errores.push(["celular", "Ingresa un celular válido (9 dígitos)."]);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) errores.push(["email", "Ingresa un correo válido."]);
    return errores;
  };
  const completo = () =>
    ["numero_documento", "celular", "email"].every((n) => campo(n).value.trim()) &&
    campo("acepta_terminos").checked && campo("acepta_registro").checked;

  form.addEventListener("input", () => {
    btn.disabled = !completo();
    error.hidden = true;
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  });
  form.addEventListener("change", () => { btn.disabled = !completo(); });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!completo()) return;
    const errores = validar();
    if (errores.length) {
      errores.forEach(([n]) => campo(n).setAttribute("aria-invalid", "true"));
      error.textContent = errores.map(([, m]) => m).join(" ");
      error.hidden = false;
      campo(errores[0][0]).focus();
      return;
    }
    try {
      const previo = JSON.parse(localStorage.getItem(CLAVE_BORRADOR) || "null") || {};
      localStorage.setItem(CLAVE_BORRADOR, JSON.stringify({
        ...previo,
        tipo_documento: campo("tipo_documento").value,
        numero_documento: campo("numero_documento").value.trim(),
        celular: campo("celular").value.trim(),
        email: campo("email").value.trim(),
      }));
    } catch { /* sin almacenamiento: la ficha se abre vacía */ }
    window.location.href = URL_REGISTRO;
  });
})();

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

// Pantalla de carga: se muestra al menos 1,2 s y se oculta cuando la página termina de cargar (máx. 5 s).
(() => {
  const loader = document.getElementById("loader");
  if (!loader) return;
  const inicio = performance.now();
  let hecho = false;
  const ocultar = () => {
    if (hecho) return;
    hecho = true;
    const espera = Math.max(0, 1200 - (performance.now() - inicio));
    setTimeout(() => {
      loader.classList.add("is-done");
      document.body.classList.remove("is-loading");
      setTimeout(() => loader.remove(), 700);
    }, espera);
  };
  if (document.readyState === "complete") ocultar();
  else window.addEventListener("load", ocultar);
  setTimeout(ocultar, 5000);
})();
