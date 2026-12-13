// ---------------------------------------------------------------------------
// Navegação principal
// ---------------------------------------------------------------------------
// Seleciona apenas os links internos da navegação principal.
const navigationLinks = document.querySelectorAll(".hero-nav a[href^='#']");
const navigationBar = document.querySelector(".hero-nav");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const navigationToggle = document.querySelector(".hero-nav-toggle");
const navigationMenu = document.querySelector(".hero-nav-links");
let scrollFrame;
const stopScroll = () => cancelAnimationFrame(scrollFrame);

const closeNavigationMenu = () => {
  if (!navigationToggle || !navigationMenu) return;
  navigationToggle.setAttribute("aria-expanded", "false");
  navigationToggle.setAttribute("aria-label", "Abrir menu");
  navigationMenu.classList.remove("is-open");
};

if (navigationToggle && navigationMenu) {
  navigationToggle.addEventListener("click", () => {
    const isOpen = navigationToggle.getAttribute("aria-expanded") === "true";
    navigationToggle.setAttribute("aria-expanded", String(!isOpen));
    navigationToggle.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
    navigationMenu.classList.toggle("is-open", !isOpen);
  });

  navigationLinks.forEach((link) => link.addEventListener("click", closeNavigationMenu));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNavigationMenu();
  });

  document.addEventListener("click", (event) => {
    if (!navigationBar.contains(event.target)) closeNavigationMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 700) closeNavigationMenu();
  });
}

// ---------------------------------------------------------------------------
// Dados e galerias dos projetos
// ---------------------------------------------------------------------------
// Os dados dos projetos são preparados a partir dos cards escritos no HTML.
const portfolioGrid = document.querySelector(".portfolio-grid");
const portfolioProjects = Array.from(portfolioGrid.querySelectorAll(".portfolio-item")).map((item) => {
  const galleryTemplate = item.querySelector(".project-gallery");
  const gallery = galleryTemplate
    ? Array.from(galleryTemplate.content.querySelectorAll("img"), (image) => image.getAttribute("src")).filter(Boolean)
    : [];
  const projectCopy = item.querySelector(".project-copy").content;
  const card = item.querySelector(".portfolio-card");
  const cardHeading = card.querySelector("h3");
  const cover = item.querySelector(".portfolio-art-image");
  const title = cardHeading.textContent.trim();
  const resources = Array.from(item.querySelectorAll(".project-resource")).map((resource) => ({
    type: resource.dataset.type,
    src: resource.dataset.src,
    label: resource.dataset.label,
    downloadName: resource.dataset.downloadName
  }));

  return {
    title,
    description: projectCopy.querySelector(".project-summary").textContent.trim(),
    development: projectCopy.querySelector(".project-development").content.cloneNode(true),
    image: gallery[0] || (cover && !cover.classList.contains("portfolio-art-image--placeholder") ? cover.getAttribute("src") : ""),
    imageAlt: title,
    gallery: gallery.slice(1),
    resources
  };
});

const projectDetail = document.querySelector(".project-detail");
const projectDetailCloseButton = document.querySelector(".project-detail-close");
const projectDetailBackButton = document.querySelector(".project-detail-back");
const projectDetailTitle = document.querySelector("#project-detail-title");
const projectDetailDescription = document.querySelector(".project-detail-description");
const projectDetailDevelopment = document.querySelector(".project-detail-development");
const projectDetailStage = document.querySelector(".project-detail-stage");
const projectDetailImage = document.querySelector(".project-detail-image");
const projectDetailVideo = document.querySelector(".project-detail-video");
const projectDetailGalleryControls = document.querySelector(".project-detail-gallery-controls");
const projectDetailGalleryCount = document.querySelector(".project-detail-gallery-count");
const projectDetailThumbnails = document.querySelector(".project-detail-thumbnails");
const projectDetailImageDownload = document.querySelector(".project-detail-image-download");
const projectDetailGalleryReturn = document.querySelector(".project-detail-gallery-return");
const projectDetailActions = document.querySelector(".project-detail-actions");
const previousProjectImageButton = document.querySelector(".project-detail-gallery-previous");
const nextProjectImageButton = document.querySelector(".project-detail-gallery-next");
let projectDetailImages = [];
let projectDetailImageIndex = 0;
let projectDetailOpener = null;

const renderProjectDetailImage = (index) => {
  if (!projectDetailImages.length) return;

  projectDetailImageIndex = (index + projectDetailImages.length) % projectDetailImages.length;
  const image = projectDetailImages[projectDetailImageIndex];
  projectDetailImage.src = image.src;
  projectDetailImage.alt = image.alt;
  projectDetailImage.classList.toggle("project-detail-image--placeholder", image.isPlaceholder);
  projectDetailImage.style.setProperty("--detail-art-hue", `${projectDetailImageIndex * 42}deg`);
  projectDetailGalleryCount.textContent = `${projectDetailImageIndex + 1} / ${projectDetailImages.length}`;
  projectDetailThumbnails.querySelectorAll(".project-detail-thumbnail").forEach((thumbnail, thumbnailIndex) => {
    thumbnail.setAttribute("aria-current", String(thumbnailIndex === projectDetailImageIndex));
  });
  if (image.downloadSrc) {
    projectDetailImageDownload.href = image.downloadSrc;
    projectDetailImageDownload.download = image.downloadName || "";
    projectDetailImageDownload.textContent = `Baixar imagem ${projectDetailImageIndex + 1}`;
    projectDetailImageDownload.hidden = false;
  } else {
    projectDetailImageDownload.removeAttribute("href");
    projectDetailImageDownload.removeAttribute("download");
    projectDetailImageDownload.hidden = true;
  }
  projectDetailStage.classList.toggle("project-detail-stage--interactive", projectDetailImages.length > 1);
  projectDetailGalleryControls.hidden = projectDetailImages.length < 2;
  projectDetailThumbnails.hidden = projectDetailImages.length < 2;
};

const showProjectGallery = () => {
  projectDetailVideo.pause();
  projectDetailVideo.removeAttribute("src");
  projectDetailVideo.load();
  projectDetailVideo.hidden = true;
  projectDetailStage.hidden = false;
  projectDetailGalleryControls.hidden = projectDetailImages.length < 2;
  projectDetailThumbnails.hidden = projectDetailImages.length < 2;
  projectDetailGalleryReturn.hidden = true;
  renderProjectDetailImage(projectDetailImageIndex);
};

const showProjectVideo = (resource) => {
  projectDetailStage.hidden = true;
  projectDetailVideo.hidden = false;
  projectDetailGalleryControls.hidden = true;
  projectDetailThumbnails.hidden = true;
  projectDetailImageDownload.hidden = true;
  projectDetailGalleryReturn.hidden = false;
  projectDetailVideo.src = resource.src;
  projectDetailVideo.load();
};

const createProjectResourceLink = (label, resource, downloadName, downloadable = false) => {
  const link = document.createElement("a");
  link.className = "project-detail-action";
  link.href = resource.src;
  link.textContent = label;
  if (downloadable) link.download = downloadName || "";
  return link;
};

const renderProjectResources = (project) => {
  projectDetailActions.replaceChildren();
  const resources = Array.isArray(project.resources) ? project.resources : [];

  resources.forEach((resource) => {
    if (!resource || !resource.src) return;
    const label = resource.label || "Arquivo";

    if (resource.type === "image") {
      projectDetailActions.append(createProjectResourceLink(`Baixar ${label}`, resource, resource.downloadName, true));
    } else if (resource.type === "video") {
      const watchButton = document.createElement("button");
      watchButton.className = "project-detail-action";
      watchButton.type = "button";
      watchButton.textContent = `Assistir ${label}`;
      watchButton.addEventListener("click", () => showProjectVideo(resource));
      projectDetailActions.append(watchButton);
      projectDetailActions.append(createProjectResourceLink(`Baixar ${label}`, resource, resource.downloadName, true));
    } else if (resource.type === "pdf") {
      const viewLink = createProjectResourceLink(`Visualizar ${label}`, resource);
      viewLink.target = "_blank";
      viewLink.rel = "noreferrer";
      projectDetailActions.append(viewLink);
      projectDetailActions.append(createProjectResourceLink(`Baixar ${label}`, resource, resource.downloadName, true));
    }
  });

  projectDetailActions.hidden = projectDetailActions.childElementCount === 0;
};

const openProjectDetail = (project, opener) => {
  projectDetailOpener = opener;
  projectDetailTitle.textContent = project.title;
  projectDetailDescription.textContent = project.fullDescription || project.description;
  projectDetailDevelopment.replaceChildren(project.development.cloneNode(true));

  const cover = project.image
    ? [{ src: project.image, alt: project.imageAlt || project.title, downloadSrc: project.imageDownload, downloadName: project.imageDownloadName }]
    : [];
  const gallery = Array.isArray(project.gallery) ? project.gallery : [];
  const suppliedImages = [...cover, ...gallery]
    .map((image) => typeof image === "string" ? { src: image, alt: project.title } : image)
    .filter((image) => image && image.src)
    .map((image, index) => {
      return {
        src: image.src,
        alt: image.alt || project.title,
        isPlaceholder: false,
        downloadSrc: image.downloadSrc || image.src,
        downloadName: image.downloadName || ""
      };
    });
  projectDetailImages = suppliedImages;

  projectDetailThumbnails.replaceChildren();
  projectDetailImages.forEach((image, index) => {
    const thumbnail = document.createElement("button");
    thumbnail.className = "project-detail-thumbnail";
    thumbnail.type = "button";
    thumbnail.setAttribute("aria-label", `Mostrar imagem ${index + 1} de ${projectDetailImages.length}`);
    thumbnail.setAttribute("aria-current", "false");
    thumbnail.addEventListener("click", () => renderProjectDetailImage(index));

    const thumbnailImage = document.createElement("img");
    thumbnailImage.src = image.src;
    thumbnailImage.alt = "";
    thumbnailImage.loading = "lazy";
    thumbnailImage.style.setProperty("--detail-art-hue", `${index * 42}deg`);
    if (image.isPlaceholder) thumbnailImage.classList.add("project-detail-thumbnail-image--placeholder");
    thumbnail.append(thumbnailImage);
    projectDetailThumbnails.append(thumbnail);
  });

  renderProjectDetailImage(0);
  showProjectGallery();
  renderProjectResources(project);
  projectDetail.showModal();
  window.requestAnimationFrame(() => projectDetailCloseButton.focus());
};

// ---------------------------------------------------------------------------
// Interações dos cards escritos no HTML
// ---------------------------------------------------------------------------
const portfolioItems = portfolioGrid.querySelectorAll(".portfolio-item");
portfolioProjects.forEach((project, index) => {
  const card = portfolioItems[index]?.querySelector(".portfolio-card");
  if (card) card.addEventListener("click", () => openProjectDetail(project, card));
});

// ---------------------------------------------------------------------------
// Controles de navegação do carrossel
// ---------------------------------------------------------------------------
const portfolioFeed = document.querySelector(".portfolio-feed");
const portfolioViewport = document.querySelector(".portfolio-viewport");
const previousPortfolioButton = document.querySelector(".portfolio-feed-arrow--previous");
const nextPortfolioButton = document.querySelector(".portfolio-feed-arrow--next");
const portfolioFeedStatus = document.querySelector(".portfolio-feed-status");
const portfolioFeedDots = document.querySelector(".portfolio-feed-dots");
let portfolioPageIndex = 0;
let portfolioSwipeStart = null;

const getVisibleProjectCount = () => {
  if (window.matchMedia("(max-width: 700px)").matches) return 2;
  if (window.matchMedia("(max-width: 1000px)").matches) return 4;
  return 6;
};

const getPortfolioGap = () => {
  if (window.matchMedia("(max-width: 700px)").matches) return 14;
  if (window.matchMedia("(max-width: 1000px)").matches) return 14;
  return 18;
};

const updatePortfolioFeed = () => {
  const visibleCount = getVisibleProjectCount();
  const pageCount = 2;
  portfolioPageIndex = Math.min(portfolioPageIndex, pageCount - 1);

  const firstCard = portfolioGrid.querySelector(".portfolio-item");
  if (!firstCard) return;

  const offset = portfolioPageIndex * portfolioViewport.getBoundingClientRect().width;
  portfolioGrid.style.transform = `translateX(${-offset}px)`;

  previousPortfolioButton.disabled = portfolioPageIndex === 0;
  nextPortfolioButton.disabled = portfolioPageIndex === pageCount - 1;

  portfolioFeedStatus.textContent = `PÁGINA ${String(portfolioPageIndex + 1).padStart(2, "0")} / 02`;

  portfolioFeedDots.replaceChildren();
  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    const dot = document.createElement("button");
    dot.className = "portfolio-feed-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Ir para a página ${pageIndex + 1}`);
    dot.setAttribute("aria-current", String(pageIndex === portfolioPageIndex));
    dot.addEventListener("click", () => {
      portfolioPageIndex = pageIndex;
      updatePortfolioFeed();
    });
    portfolioFeedDots.append(dot);
  }
};

const movePortfolioFeed = (direction) => {
  const pageCount = 2;
  portfolioPageIndex = Math.max(0, Math.min(pageCount - 1, portfolioPageIndex + direction));
  updatePortfolioFeed();
};

previousPortfolioButton.addEventListener("click", () => movePortfolioFeed(-1));
nextPortfolioButton.addEventListener("click", () => movePortfolioFeed(1));

portfolioViewport.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch") portfolioSwipeStart = event.clientX;
});

portfolioViewport.addEventListener("pointerup", (event) => {
  if (portfolioSwipeStart === null) return;
  const difference = event.clientX - portfolioSwipeStart;
  portfolioSwipeStart = null;
  if (Math.abs(difference) < 45) return;
  movePortfolioFeed(difference < 0 ? 1 : -1);
});

portfolioViewport.addEventListener("pointercancel", () => {
  portfolioSwipeStart = null;
});

window.addEventListener("resize", updatePortfolioFeed);
window.requestAnimationFrame(updatePortfolioFeed);

let projectGalleryPointerStart = null;
projectDetailCloseButton.addEventListener("click", () => projectDetail.close());
projectDetailBackButton.addEventListener("click", () => projectDetail.close());
projectDetailGalleryReturn.addEventListener("click", showProjectGallery);
previousProjectImageButton.addEventListener("click", () => renderProjectDetailImage(projectDetailImageIndex - 1));
nextProjectImageButton.addEventListener("click", () => renderProjectDetailImage(projectDetailImageIndex + 1));

projectDetail.addEventListener("click", (event) => {
  if (event.target === projectDetail) projectDetail.close();
});
projectDetail.addEventListener("close", () => {
  showProjectGallery();
  const opener = projectDetailOpener;
  projectDetailOpener = null;
  window.requestAnimationFrame(() => {
    if (opener && opener.isConnected) opener.focus();
  });
});
projectDetail.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    projectDetail.close();
    return;
  }
  if (!projectDetailVideo.hidden || projectDetailImages.length < 2) return;
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    renderProjectDetailImage(projectDetailImageIndex - 1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    renderProjectDetailImage(projectDetailImageIndex + 1);
  }
});
projectDetailStage.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch") projectGalleryPointerStart = event.clientX;
});
projectDetailStage.addEventListener("pointerup", (event) => {
  if (projectGalleryPointerStart === null) return;
  const difference = event.clientX - projectGalleryPointerStart;
  projectGalleryPointerStart = null;
  if (Math.abs(difference) < 45 || projectDetailImages.length < 2) return;
  renderProjectDetailImage(projectDetailImageIndex + (difference < 0 ? 1 : -1));
});
projectDetailStage.addEventListener("pointercancel", () => {
  projectGalleryPointerStart = null;
});
projectDetailStage.addEventListener("click", (event) => {
  if (event.target === projectDetailImage && projectDetailImages.length > 1) {
    renderProjectDetailImage(projectDetailImageIndex + 1);
  }
});

const contactEmailAddress = "lannanubiagds@gmail.com";
const contactEmailCopyButton = document.querySelector(".contact-email-copy-button");
const contactEmailStatus = document.querySelector(".contact-email-status");
let contactEmailStatusTimer;

contactEmailCopyButton.addEventListener("click", async () => {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(contactEmailAddress);
    } else {
      const emailField = document.createElement("textarea");
      emailField.value = contactEmailAddress;
      emailField.setAttribute("readonly", "");
      emailField.style.position = "fixed";
      emailField.style.opacity = "0";
      document.body.append(emailField);
      emailField.select();

      let copied;
      try {
        copied = document.execCommand("copy");
      } finally {
        emailField.remove();
      }

      if (!copied) throw new Error("Clipboard copy was not available.");
    }

    contactEmailStatus.textContent = "E-mail copiado para a área de transferência.";
  } catch (error) {
    console.error("Não foi possível copiar o e-mail.", error);
    contactEmailStatus.textContent = "Não foi possível copiar. Clique no endereço para enviar uma mensagem.";
  }

  window.clearTimeout(contactEmailStatusTimer);
  contactEmailStatusTimer = window.setTimeout(() => {
    contactEmailStatus.textContent = "";
  }, 4000);
});

const contactForm = document.querySelector(".contact-form");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const name = String(formData.get("name")).trim();
  const email = String(formData.get("email")).trim();
  const message = String(formData.get("message")).trim();

  const body = [
    `Nome: ${name}`,
    `E-mail: ${email}`,
    "",
    "Mensagem:",
    message
  ].filter(Boolean).join("\n");
  const subject = `Contato sobre um projeto - ${name}`;

  window.location.href = `mailto:${contactEmailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

// Mantém a seção atual destacada na navegação durante a rolagem.
const sectionNavigationLinks = document.querySelectorAll(".hero-nav-links a[href^='#']");
const pageSections = document.querySelectorAll("main > section[id]");

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const activeEntry = entries
      .filter((entry) => entry.isIntersecting)
      .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];

    if (!activeEntry) return;

    const currentHash = activeEntry.target.dataset.navTarget || `#${activeEntry.target.id}`;
    const activeLink = Array.from(sectionNavigationLinks)
      .find((link) => link.hash === currentHash);

    if (!activeLink) return;

    sectionNavigationLinks.forEach((link) => {
      if (link === activeLink) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }, {
    rootMargin: "-30% 0px -55% 0px",
    threshold: [0, 0.1, 0.25, 0.5]
  });

  pageSections.forEach((section) => sectionObserver.observe(section));
}

// Cancela a animação quando a pessoa começa a rolar ou interagir manualmente.
["wheel", "touchstart", "pointerdown"].forEach((eventName) => {
  window.addEventListener(eventName, stopScroll, { passive: true });
});

// Anima o deslocamento até a seção selecionada, respeitando a preferência por menos movimento.
navigationLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.hash);
    if (!target) return;

    event.preventDefault();
    stopScroll();
    const start = window.scrollY;
    const destination = Math.max(
      0,
      target.getBoundingClientRect().top + start - navigationBar.getBoundingClientRect().height
    );
    const distance = destination - start;
    history.pushState(null, "", link.hash);

    if (reducedMotion.matches || Math.abs(distance) < 2) {
      window.scrollTo(0, destination);
      return;
    }

    const duration = Math.min(1200, Math.max(650, Math.abs(distance) * 0.45));
    const startedAt = performance.now();

    const animateScroll = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      window.scrollTo(0, start + distance * eased);
      if (progress < 1) scrollFrame = requestAnimationFrame(animateScroll);
    };

    scrollFrame = requestAnimationFrame(animateScroll);
  });
});