/* DBP Mining Group — lógica de la aplicación web */
const CONFIG = {
  business: "DBP Mining Group",
  whatsapp: "56941472211",
  phone: "+56225444703",
  email: "contacto@dbpmininggroup.com",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Av.+Ca%C3%B1averal+1070%2C+Bodega+6%2C+Quilicura",
  instagramUrl: "https://www.instagram.com/dbpmininggroup/",
  linkedinUrl: "https://www.linkedin.com/company/dbp-mining-group/",
  youtubeUrl: "https://www.youtube.com/@DBPMINING",
  defaultWhatsApp:
    "Hola DBP Mining Group, estoy en la app y necesito más información.",
};

function whatsAppUrl(text) {
  const msg = text || CONFIG.defaultWhatsApp;
  return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg);
}

function applyBindings() {
  document.querySelectorAll("[data-wa]").forEach((el) => {
    el.setAttribute("href", whatsAppUrl(el.getAttribute("data-wa-text") || CONFIG.defaultWhatsApp));
  });
  document.querySelectorAll("[data-call]").forEach((el) => {
    el.setAttribute("href", "tel:" + CONFIG.phone);
  });
  document.querySelectorAll("[data-email]").forEach((el) => {
    el.setAttribute("href", "mailto:" + CONFIG.email);
  });
  document.querySelectorAll("[data-instagram]").forEach((el) => {
    el.setAttribute("href", CONFIG.instagramUrl);
  });
  document.querySelectorAll("[data-linkedin]").forEach((el) => {
    el.setAttribute("href", CONFIG.linkedinUrl);
  });
  document.querySelectorAll("[data-youtube]").forEach((el) => {
    el.setAttribute("href", CONFIG.youtubeUrl);
  });
  document.querySelectorAll("[data-maps-link]").forEach((el) => {
    el.setAttribute("href", CONFIG.mapsUrl);
  });
}

function setupMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  const backdrop = document.querySelector(".nav-backdrop");
  if (!toggle || !nav) return;

  const close = () => {
    nav.classList.remove("is-open");
    backdrop?.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };
  const open = () => {
    nav.classList.add("is-open");
    backdrop?.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
  };

  toggle.addEventListener("click", () => {
    if (nav.classList.contains("is-open")) close();
    else open();
  });
  backdrop?.addEventListener("click", close);
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}

function setupForm() {
  const form = document.getElementById("cotizacion-form");
  if (!form) return;

  const fields = {
    nombre: form.querySelector("#nombre"),
    empresa: form.querySelector("#empresa"),
    servicio: form.querySelector("#servicio"),
    mensaje: form.querySelector("#mensaje"),
  };

  const setError = (input, message) => {
    const wrap = input.closest(".field");
    const err = wrap.querySelector(".error");
    wrap.classList.add("invalid");
    if (err) err.textContent = message;
    input.setAttribute("aria-invalid", "true");
  };
  const clearError = (input) => {
    const wrap = input.closest(".field");
    wrap.classList.remove("invalid");
    input.removeAttribute("aria-invalid");
  };

  [fields.nombre, fields.servicio, fields.mensaje].forEach((input) => {
    input.addEventListener("input", () => clearError(input));
    input.addEventListener("change", () => clearError(input));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    const nombre = fields.nombre.value.trim();
    const empresa = fields.empresa.value.trim();
    const servicio = fields.servicio.value.trim();
    const mensaje = fields.mensaje.value.trim();

    if (!nombre) {
      setError(fields.nombre, "Indica tu nombre.");
      ok = false;
    }
    if (!servicio) {
      setError(fields.servicio, "Selecciona qué necesitas.");
      ok = false;
    }
    if (!mensaje) {
      setError(fields.mensaje, "Cuéntanos qué necesitas cotizar.");
      ok = false;
    }
    if (!ok) {
      const first = form.querySelector(".field.invalid input, .field.invalid select, .field.invalid textarea");
      first?.focus();
      return;
    }

    const lines = [
      "Hola DBP Mining Group, quiero pedir una cotización.",
      "",
      "Nombre: " + nombre,
    ];
    if (empresa) lines.push("Empresa: " + empresa);
    lines.push("Necesito: " + servicio, "Detalle: " + mensaje);

    window.location.href = whatsAppUrl(lines.join("\n"));
  });
}

function setupInstall() {
  const btns = document.querySelectorAll("[data-install]");
  const modal = document.getElementById("install-modal");
  if (!btns.length) return;
  const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (standalone) { btns.forEach((b) => (b.hidden = true)); return; }
  const ua = navigator.userAgent || "";
  const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let deferred = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; });
  window.addEventListener("appinstalled", () => { btns.forEach((b) => (b.hidden = true)); closeModal(); });

  function openModal() {
    if (!modal) return;
    modal.querySelectorAll(".install-steps").forEach((el) => {
      const os = el.getAttribute("data-os");
      el.hidden = isIOS ? os !== "ios" : /android/i.test(ua) ? os !== "android" : false;
    });
    modal.hidden = false;
    document.body.classList.add("modal-open");
  }
  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
  }
  btns.forEach((b) => b.addEventListener("click", async () => {
    if (deferred) {
      deferred.prompt();
      try { await deferred.userChoice; } catch (_) {}
      deferred = null;
      return;
    }
    openModal();
  }));
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal || e.target.closest("[data-install-close]")) closeModal();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  }
}

function registerWorker() {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

function setupFollow() {
  const widget = document.getElementById("follow-widget");
  const toggle = document.getElementById("follow-toggle");
  const menu = document.getElementById("follow-menu");
  if (!widget || !toggle || !menu) return;

  const close = () => {
    widget.classList.remove("is-open");
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  };
  const open = () => {
    widget.classList.add("is-open");
    menu.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
  };

  toggle.addEventListener("click", (e) => {
    e.stopPropagation();
    if (widget.classList.contains("is-open")) close();
    else open();
  });
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
  document.addEventListener("click", (e) => {
    if (!widget.contains(e.target)) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}


function setupVisits() {
  const el = document.getElementById("visitas");
  if (!el) return;

  const show = (value) => {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 1) return;
    el.textContent = "Visitas: " + n.toLocaleString("es-CL");
    el.hidden = false;
  };

  try {
    if (sessionStorage.getItem("dbp-visitas") === "1") {
      show(sessionStorage.getItem("dbp-visitas-total"));
      return;
    }
  } catch (_) {}

  const url =
    "https://hitscounter.dev/api/hit?url=" +
    encodeURIComponent("https://nikojorquera.github.io/dbp-mining-group/") +
    "&output=json";

  fetch(url, { cache: "no-store", credentials: "omit" })
    .then((res) => (res.ok ? res.json() : Promise.reject()))
    .then((data) => {
      const total = Number(data && data.total_hits);
      if (!Number.isFinite(total)) return;
      try {
        sessionStorage.setItem("dbp-visitas", "1");
        sessionStorage.setItem("dbp-visitas-total", String(total));
      } catch (_) {}
      show(total);
    })
    .catch(() => {});
}

document.addEventListener("DOMContentLoaded", () => {
  applyBindings();
  setupMenu();
  setupFollow();
  setupForm();
  setupInstall();
  registerWorker();
  setupVisits();
});
