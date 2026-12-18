/* =========================================================
   PORTFOLIO – ALI OUATTARA
   Fichier JavaScript principal (vanilla, sans dépendance)
   Sommaire :
   1.  Initialisation
   2.  Menu mobile
   3.  Défilement : navbar, progression, lien actif, bouton "haut"
   4.  Animations d'apparition
   5.  Images manquantes (photo, certificats, projets)
   6.  Formulaire de contact
   7.  Divers (année, liens vides)
   ========================================================= */

(() => {
  "use strict";

  /* ---------- 1. INITIALISATION ---------- */

  // Indique au CSS que JavaScript fonctionne (active les animations d'apparition)
  document.documentElement.classList.add("js");

  // L'utilisateur a-t-il demandé de réduire les animations ?
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const navbar      = document.getElementById("navbar");
  const progressBar = document.getElementById("scroll-progress");
  const toTopButton = document.getElementById("to-top");


  /* ---------- 2. MENU MOBILE ---------- */

  const menuToggle = document.getElementById("menu-toggle");
  const menu       = document.getElementById("nav-menu");

  // Ouvre ou ferme le menu et met à jour l'accessibilité
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  }

  menuToggle.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  // Fermer le menu : clic sur un lien, touche Échap, clic à l'extérieur, passage en grand écran
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
  });

  window.matchMedia("(min-width: 961px)").addEventListener("change", () => setMenu(false));


  /* ---------- 3. DÉFILEMENT ---------- */

  // Associe chaque lien de la navbar à sa section
  const tracked = [...document.querySelectorAll(".nav-link")]
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter((item) => item.section);

  function updateActiveLink() {
    const marker = window.scrollY + window.innerHeight * 0.35;
    let current = tracked[0];

    tracked.forEach((item) => {
      if (item.section.offsetTop <= marker) current = item;
    });

    // En bas de page, la dernière section (Contact) devient active
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) current = tracked[tracked.length - 1];

    tracked.forEach(({ link }) => {
      const isActive = link === current.link;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  function onScroll() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    // Barre de progression
    progressBar.style.width = (maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0) + "%";

    // Navbar translucide dès que l'on défile
    navbar.classList.toggle("is-scrolled", scrollTop > 20);

    // Bouton "retour en haut"
    toTopButton.classList.toggle("is-visible", scrollTop > 600);

    updateActiveLink();
  }

  // requestAnimationFrame : un seul calcul par image, pour rester fluide
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      onScroll();
      ticking = false;
    });
  }, { passive: true });

  window.addEventListener("resize", onScroll);
  onScroll(); // état initial

  toTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });


  /* ---------- 4. ANIMATIONS D'APPARITION ---------- */

  const revealItems = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    // Pas d'animation : tout est affiché directement
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    // Petit décalage entre les éléments frères (effet en cascade)
    revealItems.forEach((el) => {
      const siblings = [...el.parentElement.children].filter((child) => child.classList.contains("reveal"));
      el.style.transitionDelay = Math.min(siblings.indexOf(el), 5) * 80 + "ms";
    });

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("is-visible");
        obs.unobserve(el); // l'animation ne se joue qu'une fois

        // Une fois l'apparition terminée, on retire la classe pour que
        // les effets de survol des cartes reprennent leur vitesse normale.
        setTimeout(() => {
          el.classList.remove("reveal", "is-visible");
          el.style.transitionDelay = "";
        }, 1200);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealItems.forEach((el) => observer.observe(el));
  }


  /* ---------- 5. IMAGES MANQUANTES ---------- */

  // Si une image est introuvable, on affiche le cadre "à ajouter" prévu dans le HTML
  document.querySelectorAll("img[data-placeholder]").forEach((img) => {
    const markEmpty = () => img.parentElement.classList.add("is-empty");
    if (img.complete && img.naturalWidth === 0) markEmpty();
    else img.addEventListener("error", markEmpty);
  });


  /* ---------- 6. FORMULAIRE DE CONTACT ---------- */

  /*
    ★ ENVOI RÉEL : un site statique ne peut pas envoyer d'e-mail seul.
    Pour activer l'envoi, crée un compte sur un service de formulaires
    (par exemple Formspree), puis colle ici l'adresse (endpoint) fournie.
    Tant que cette valeur est vide, le formulaire est validé mais rien n'est envoyé.
  */
  const FORM_ENDPOINT = "";

  const form       = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  // Règles de validation : renvoient un message d'erreur, ou "" si tout va bien
  const rules = {
    nom:     (v) => (v.length >= 2  ? "" : "Veuillez saisir votre nom (2 caractères minimum)."),
    email:   (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Veuillez saisir une adresse e-mail valide."),
    sujet:   (v) => (v.length >= 3  ? "" : "Veuillez indiquer un sujet (3 caractères minimum)."),
    message: (v) => (v.length >= 10 ? "" : "Votre message doit contenir au moins 10 caractères."),
  };

  function validateField(input) {
    const message = rules[input.name](input.value.trim());
    input.closest(".field").classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
    document.getElementById(input.id + "-erreur").textContent = message;
    return !message;
  }

  function setStatus(text, type) {
    formStatus.textContent = text;
    formStatus.className = "form__status" + (type ? " is-" + type : "");
  }

  if (form) {
    const inputs = [...form.querySelectorAll("input, textarea")];

    // Correction en direct : dès qu'un champ a été signalé, il se revalide à la frappe
    inputs.forEach((input) => {
      input.addEventListener("blur", () => { if (input.value.trim() !== "") validateField(input); });
      input.addEventListener("input", () => {
        if (input.closest(".field").classList.contains("has-error")) validateField(input);
      });
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      setStatus("", "");

      const results = inputs.map(validateField);
      if (results.includes(false)) {
        inputs[results.indexOf(false)].focus(); // place le curseur sur le premier champ en erreur
        setStatus("Veuillez corriger les champs signalés.", "error");
        return;
      }

      // Aucun service d'envoi configuré : on le dit honnêtement
      if (!FORM_ENDPOINT) {
        setStatus("Formulaire valide, mais l'envoi n'est pas encore configuré sur ce site (mode démonstration).", "");
        return;
      }

      // Envoi réel vers le service configuré
      const button = form.querySelector("button[type='submit']");
      button.disabled = true;
      setStatus("Envoi en cours…", "");

      try {
        const response = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(Object.fromEntries(new FormData(form))),
        });
        if (!response.ok) throw new Error("Réponse " + response.status);

        form.reset();
        setStatus("Merci ! Votre message a bien été envoyé.", "success");
      } catch (error) {
        setStatus("L'envoi a échoué. Veuillez réessayer plus tard ou m'écrire directement par e-mail.", "error");
      } finally {
        button.disabled = false;
      }
    });
  }


  /* ---------- 7. DIVERS ---------- */

  // Copyright dynamique
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Les liens vides (href="#") des projets ne doivent pas faire remonter la page
  document.querySelectorAll('a[href="#"]').forEach((link) => {
    link.addEventListener("click", (event) => event.preventDefault());
  });

})();