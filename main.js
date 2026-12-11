// ===== Configuración =====
// Enlace a la ficha de registro de clientes.
const URL_REGISTRO = "https://pieroduenas-prog.github.io/gf-ficha-registro/";
// ===========================

document.querySelectorAll("[data-registro]").forEach((a) => {
  a.href = URL_REGISTRO;
  a.rel = "noopener";
});

// Formulario "Agenda una cita informativa": guarda el prospecto en Supabase (tabla prospectos).
(() => {
  const form = document.getElementById("cita");
  if (!form) return;
  const ok = document.getElementById("cita-ok");
  const btn = form.querySelector("button[type=submit]");
  const error = document.getElementById("cita-error");
  const campo = (n) => form.elements[n];
  const cfg = window.GF_CONFIG || {};
  const conectado = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);

  const validar = () => {
    const tipo = campo("tipo_documento").value;
    const num = campo("numero_documento").value.trim();
    const cel = campo("celular").value.replace(/[\s-]/g, "");
    const mail = campo("email").value.trim();
    const errores = [];
    if (campo("nombre").value.trim().length < 3) errores.push(["nombre", "Ingresa tus nombres y apellidos."]);
    if (tipo === "DNI" ? !/^\d{8}$/.test(num) : num.length < 6) errores.push(["numero_documento", tipo === "DNI" ? "El DNI tiene 8 dígitos." : "Revisa el número de documento."]);
    if (!/^\+?\d{9,15}$/.test(cel)) errores.push(["celular", "Ingresa un celular válido (9 dígitos)."]);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) errores.push(["email", "Ingresa un correo válido."]);
    return errores;
  };
  const completo = () =>
    ["nombre", "numero_documento", "celular", "email"].every((n) => campo(n).value.trim()) &&
    campo("acepta_terminos").checked && campo("acepta_declaracion").checked;
  const mostrarError = (msg) => { error.textContent = msg; error.hidden = false; };

  form.addEventListener("input", () => {
    btn.disabled = !completo();
    error.hidden = true;
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  });
  form.addEventListener("change", () => { btn.disabled = !completo(); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!completo() || btn.dataset.enviando) return;
    const errores = validar();
    if (errores.length) {
      errores.forEach(([n]) => campo(n).setAttribute("aria-invalid", "true"));
      mostrarError(errores.map(([, m]) => m).join(" "));
      campo(errores[0][0]).focus();
      return;
    }
    const prospecto = {
      nombre: campo("nombre").value.trim(),
      tipo_documento: campo("tipo_documento").value,
      numero_documento: campo("numero_documento").value.trim(),
      celular: campo("celular").value.trim(),
      email: campo("email").value.trim(),
      acepta_terminos: true,
      acepta_declaracion: true,
      origen: "web",
      estado: "nuevo",
    };
    if (!conectado) {
      console.warn("[Global Funding] Supabase no está configurado en config.js: el prospecto no se guardó.", prospecto);
      mostrarError("Por ahora no pudimos registrar tu solicitud. Inténtalo más tarde.");
      return;
    }
    btn.dataset.enviando = "1";
    btn.disabled = true;
    const texto = btn.innerHTML;
    btn.textContent = "Enviando…";
    try {
      const r = await fetch(`${cfg.supabaseUrl.replace(/\/$/, "")}/rest/v1/prospectos`, {
        method: "POST",
        headers: {
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${cfg.supabaseAnonKey}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(prospecto),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      // Autorización 4 de la declaración: estos datos no sensibles prellenan la ficha (mismo dominio).
      try {
        const previo = JSON.parse(localStorage.getItem("gf_ficha_borrador") || "null") || {};
        localStorage.setItem("gf_ficha_borrador", JSON.stringify({
          ...previo,
          tipo_documento: prospecto.tipo_documento,
          numero_documento: prospecto.numero_documento,
          celular: prospecto.celular,
          email: prospecto.email,
        }));
      } catch { /* sin almacenamiento */ }
      form.hidden = true;
      ok.hidden = false;
      ok.focus();
    } catch (err) {
      console.error("[Global Funding] No se pudo guardar el prospecto:", err);
      mostrarError("No pudimos enviar tus datos. Revisa tu conexión e inténtalo de nuevo.");
      btn.disabled = false;
    } finally {
      delete btn.dataset.enviando;
      btn.innerHTML = texto;
    }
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

/* Textos legales en ventana emergente (pop-up) */
(function () {
  const dlg = document.getElementById('modal-legal');
  const L = window.GF_LEGAL;
  if (!dlg || !L) return;
  const titulo = document.getElementById('modal-legal-titulo');
  const body = document.getElementById('modal-legal-body');
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function abrir(clave) {
    const d = L[clave]; if (!d) return;
    titulo.textContent = d.titulo;
    let html = `<p class="legal__meta">${esc(d.actualizado)}</p><p class="legal__draft">Borrador pendiente de revisión legal.</p>`;
    if (d.intro) html += `<p>${esc(d.intro)}</p>`;
    html += d.secciones.map(([t, ps]) => `<h3>${esc(t)}</h3>${ps.map((x) => `<p>${esc(x)}</p>`).join('')}`).join('');
    if (d.cierre) html += d.cierre.map((x) => `<p>${esc(x)}</p>`).join('');
    body.innerHTML = html;
    body.scrollTop = 0;
    if (!dlg.open) dlg.showModal();
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-legal]');
    if (a) { e.preventDefault(); abrir(a.dataset.legal); return; }
    if (e.target.closest('[data-cerrar]') || e.target === dlg) dlg.close();
  });
})();

/* El inicio ocupa exactamente la pantalla bajo el encabezado; los enlaces #inicio suben al tope */
(function () {
  const header = document.querySelector('.header');
  const fijar = () => document.documentElement.style.setProperty('--hdr', (header ? header.offsetHeight : 73) + 'px');
  fijar(); window.addEventListener('resize', fijar);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="#inicio"]');
    if (!a) return;
    e.preventDefault();
    document.getElementById('nav')?.classList.remove('is-open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    history.replaceState(null, '', location.pathname + location.search);
  });
})();
