const CONTENT_PATH = "./content/site.json";

const hasText = (value) => typeof value === "string" && value.trim() !== "";

const link = (label, href) => {
  const element = document.createElement("a");
  element.textContent = label;
  element.href = href;
  if (/^https?:\/\//.test(href)) {
    element.target = "_blank";
    element.rel = "noopener noreferrer";
  }
  return element;
};

const paragraph = (text, className = "") => {
  const element = document.createElement("p");
  element.textContent = text;
  element.className = className;
  return element;
};

const emptyState = (message) => {
  const element = paragraph(message, "empty-state");
  return element;
};

const setCommonContent = (content) => {
  document.documentElement.lang = content.site?.language || "en";
  document.querySelectorAll("[data-profile-name]").forEach((element) => {
    element.textContent = content.profile.name;
  });
  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });
};

const renderHome = (content) => {
  document.title = content.site?.title || content.profile.name;
  const description = document.querySelector('meta[name="description"]');
  if (hasText(content.site?.description)) description.content = content.site.description;

  document.getElementById("profile-name-secondary").textContent = content.profile.nameZh || "";
  document.getElementById("profile-role").textContent = content.profile.role || "";
  document.getElementById("profile-affiliation").textContent = content.profile.affiliation || "";
  document.getElementById("profile-headline").textContent = content.profile.headline || "";

  if (hasText(content.profile.photo)) {
    const photo = document.getElementById("profile-photo");
    photo.src = content.profile.photo;
    photo.alt = `${content.profile.name} portrait`;
    photo.hidden = false;
    document.querySelector(".home-intro").classList.add("has-photo");
  }

  const about = document.getElementById("about-content");
  (content.about || []).filter(hasText).forEach((text) => about.append(paragraph(text)));
  if (!about.children.length) about.append(emptyState("Biography available soon."));

  const contact = document.getElementById("contact-details");
  const details = [
    ["Email", content.profile.email, content.profile.email ? `mailto:${content.profile.email}` : ""],
    ["Location", content.profile.location, ""],
  ].filter(([, value]) => hasText(value));
  details.forEach(([label, value, href]) => {
    const wrapper = document.createElement("div");
    const term = document.createElement("dt");
    const definition = document.createElement("dd");
    term.textContent = label;
    definition.append(href ? link(value, href) : document.createTextNode(value));
    wrapper.append(term, definition);
    contact.append(wrapper);
  });

  const links = document.getElementById("profile-links");
  if (hasText(content.profile.cv)) {
    const item = document.createElement("li");
    item.append(link("Curriculum vitae", content.profile.cv));
    links.append(item);
  }
  (content.links || []).forEach((item) => {
    if (!hasText(item.label) || !hasText(item.url)) return;
    const listItem = document.createElement("li");
    listItem.append(link(item.label, item.url));
    links.append(listItem);
  });

  if (!details.length && !links.children.length) {
    document.getElementById("contact-section").hidden = true;
  }
};

const pageHref = (slug) => {
  if (slug === "education" || slug === "projects") return `./${slug}.html`;
  return `./page.html?page=${encodeURIComponent(slug)}`;
};

const renderAttachments = (container, attachments) => {
  const links = document.createElement("div");
  links.className = "record-links";
  (attachments || []).forEach(({ label, file }) => {
    if (hasText(label) && hasText(file)) links.append(link(label, file));
  });
  if (links.children.length) container.append(links);
};

const renderSubpage = (page, profileName) => {
  const heading = document.getElementById("page-title");
  if (!page) {
    heading.textContent = "Page not found";
    document.title = `Page not found · ${profileName}`;
    return;
  }

  heading.textContent = page.title;
  document.title = `${page.title} · ${profileName}`;
  renderAttachments(document.getElementById("page-attachments"), page.attachments);

  const list = document.getElementById("page-entries");
  const timeline = page.layout === "timeline";
  (page.entries || []).filter((item) => hasText(item.title)).forEach((item) => {
    const article = document.createElement("article");
    const body = document.createElement("div");
    if (timeline) {
      article.className = "record";
      const period = document.createElement("div");
      period.className = "record-period";
      period.textContent = item.period || "";
      article.append(period);
    } else {
      article.className = "heading-entry";
    }

    const level = String(item.level);
    const tag = timeline || !["1", "2", "3"].includes(level) ? "h2" : `h${level}`;
    const title = document.createElement(tag);
    title.append(hasText(item.url) ? link(item.title, item.url) : document.createTextNode(item.title));
    body.append(title);
    if (hasText(item.organization)) body.append(paragraph(item.organization, "record-meta"));
    if (hasText(item.description)) body.append(paragraph(item.description, "record-description"));

    const attachments = item.attachments || [];
    renderAttachments(body, hasText(item.file)
      ? [{ label: "Project file", file: item.file }, ...attachments]
      : attachments);

    if (hasText(item.image)) {
      const image = document.createElement("img");
      image.className = "project-image";
      image.src = item.image;
      image.alt = item.imageAlt || item.title;
      image.loading = "lazy";
      body.append(image);
    }
    article.append(body);
    list.append(article);
  });
};

const render = (content) => {
  setCommonContent(content);
  const page = document.body.dataset.page;
  const slug = page === "custom" ? new URLSearchParams(location.search).get("page") : page;
  const pages = new Map();
  const records = content.pages ?? [
    { slug: "education", title: "Education", layout: "timeline", entries: content.education },
    { slug: "projects", title: "Projects", layout: "timeline", entries: content.projects },
  ];
  records.forEach((item) => {
    if (hasText(item.title) && hasText(item.slug) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.slug) && !pages.has(item.slug)) {
      pages.set(item.slug, item);
    }
  });

  const nav = document.querySelector(".site-header nav");
  const homeLink = nav.querySelector('a[href="./index.html"]');
  nav.replaceChildren(homeLink);
  pages.forEach((item) => {
    const element = link(item.title, pageHref(item.slug));
    if (page !== "home" && item.slug === slug) element.setAttribute("aria-current", "page");
    nav.append(element);
  });

  if (page === "home") renderHome(content);
  else renderSubpage(pages.get(slug), content.profile.name);
};

fetch(CONTENT_PATH, { cache: "no-cache" })
  .then((response) => {
    if (!response.ok) throw new Error(`Content request failed: ${response.status}`);
    return response.json();
  })
  .then(render)
  .catch((error) => {
    console.error(error);
    const message = paragraph("The site content could not be loaded.", "load-error");
    document.querySelector(".main-content").prepend(message);
  });
