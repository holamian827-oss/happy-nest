(function () {
  const config = window.SITE_CONFIG || {};
  const content = window.SITE_CONTENT || {};

  // ---- 安全渲染辅助 ----
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  // ---- 绑定站点基础配置 ----
  document.querySelectorAll("[data-config]").forEach((node) => {
    const key = node.dataset.config;
    if (config[key]) {
      node.textContent = config[key];
    }
  });

  if (config.siteName) {
    document.title = `${config.siteName} — 记录平凡生活里的小确幸`;
  }

  // 页脚版权与备案占位
  const currentYear = Math.max(new Date().getFullYear(), config.startYear || 2026);
  const yearRange =
    config.startYear && currentYear > config.startYear
      ? `${config.startYear}–${currentYear}`
      : `${currentYear}`;
  const copyrightEl = document.getElementById("copyrightLine");
  if (copyrightEl) {
    copyrightEl.textContent = `© ${yearRange} ${config.siteName || "我的快乐小窝"}`;
  }

  const filingEl = document.getElementById("filingLine");
  if (filingEl) {
    filingEl.replaceChildren();
    if (config.icpNumber) {
      const link = el("a", "", config.icpNumber);
      link.href = config.icpUrl || "https://beian.miit.gov.cn/";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      filingEl.appendChild(link);
    } else if (config.filingNotice) {
      filingEl.appendChild(el("span", "", config.filingNotice));
    }
    if (config.policeRecord) {
      const policeLink = el("a", "", config.policeRecord);
      policeLink.href = config.policeCode
        ? `https://www.beian.gov.cn/portal/registerSystemInfo?recordcode=${encodeURIComponent(config.policeCode)}`
        : "https://www.beian.gov.cn/";
      policeLink.target = "_blank";
      policeLink.rel = "noopener noreferrer";
      filingEl.appendChild(policeLink);
    }
  }

  // 概况统计
  const statArticles = document.getElementById("statArticles");
  const statShelf = document.getElementById("statShelf");
  if (statArticles && Array.isArray(content.articles)) {
    statArticles.textContent = `${content.articles.length} 篇`;
  }
  if (statShelf) {
    const count =
      (Array.isArray(content.books) ? content.books.length : 0) +
      (Array.isArray(content.films) ? content.films.length : 0);
    statShelf.textContent = `${count} 部`;
  }

  // ---- 滚动时导航底边 ----
  const siteHeader = document.getElementById("siteHeader");
  function updateHeaderScroll() {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  // ---- 移动端菜单 ----
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener("click", () => {
      const expanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      mobileMenuBtn.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });
    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileMenuBtn.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // ---- 暖阳 / 夜灯 主题切换 ----
  const themeToggle = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");
  function syncThemeUI() {
    const isDark = document.documentElement.dataset.theme === "dark";
    if (themeLabel) themeLabel.textContent = isDark ? "夜灯" : "暖阳";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#1A1613" : "#FAF6F0");
  }
  syncThemeUI();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("happy-nest-theme", next);
      } catch (_) {}
      syncThemeUI();
    });
  }

  // ---- 今日小确幸 & 氛围切换 ----
  const joys = Array.isArray(content.dailyJoys) ? content.dailyJoys : [];
  const dailyJoyText = document.getElementById("dailyJoyText");
  const nextJoyBtn = document.getElementById("nextJoyBtn");
  const heroJoyBtn = document.getElementById("heroJoyBtn");
  let joyIndex = 0;

  function showNextJoy() {
    if (!dailyJoyText || joys.length === 0) return;
    joyIndex = (joyIndex + 1 + Math.floor(Math.random() * Math.max(1, joys.length - 1))) % joys.length;
    dailyJoyText.classList.add("is-fading");
    window.setTimeout(() => {
      dailyJoyText.textContent = joys[joyIndex];
      dailyJoyText.classList.remove("is-fading");
    }, 180);
  }

  if (nextJoyBtn) nextJoyBtn.addEventListener("click", showNextJoy);
  if (heroJoyBtn) {
    heroJoyBtn.addEventListener("click", () => {
      showNextJoy();
      const moodSection = document.querySelector(".mood-section");
      if (moodSection) {
        moodSection.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  const moodPillsContainer = document.getElementById("moodPills");
  const moodNoteEl = document.getElementById("moodNote");
  const moods = Array.isArray(content.moods) ? content.moods : [];

  function setMood(moodId) {
    const found = moods.find((m) => m.id === moodId) || moods[0];
    if (!found) return;
    document.documentElement.dataset.mood = found.palette || found.id;
    try {
      localStorage.setItem("happy-nest-mood", found.id);
    } catch (_) {}
    if (moodNoteEl) moodNoteEl.textContent = found.note;
    moodPillsContainer?.querySelectorAll(".mood-pill").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.moodId === found.id));
    });
  }

  if (moodPillsContainer && moods.length > 0) {
    moods.forEach((mood) => {
      const btn = el("button", "mood-pill");
      btn.type = "button";
      btn.dataset.moodId = mood.id;
      btn.setAttribute("aria-pressed", "false");
      btn.appendChild(el("span", "", mood.emoji));
      btn.appendChild(el("span", "", mood.label));
      btn.addEventListener("click", () => setMood(mood.id));
      moodPillsContainer.appendChild(btn);
    });
    setMood(document.documentElement.dataset.mood || moods[0].id);
  }

  // ---- 内联 SVG 封面（零外部图片依赖） ----
  function createCoverSVG(variant) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 400 180");
    svg.setAttribute("aria-hidden", "true");

    const palettes = {
      sunlight: ["#F6E3CA", "#E9B87D", "#C46243", "#7B9876"],
      books: ["#E0EAE1", "#A8C3AB", "#52735B", "#D9A043"],
      cinema: ["#DCE6EC", "#98B4C3", "#4C7385", "#D79E72"],
      desk: ["#F1E4D5", "#D7BA9B", "#9A6F4F", "#6B8E71"],
      rain: ["#DDE5EB", "#9BB2C4", "#4D6D82", "#E2BA82"],
      walk: ["#ECE8D8", "#C8C19B", "#6F7F5B", "#CF7A56"]
    };
    const [bg, mid, primary, accent] = palettes[variant] || palettes.sunlight;

    function add(tag, attrs) {
      const n = document.createElementNS(svgNS, tag);
      Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
      svg.appendChild(n);
      return n;
    }

    add("rect", { width: "400", height: "180", fill: bg });
    add("circle", { cx: "310", cy: "56", r: "46", fill: mid, opacity: "0.45" });

    if (variant === "sunlight") {
      add("circle", { cx: "110", cy: "62", r: "26", fill: "#F5C66B" });
      add("path", { d: "M0 142 Q120 100 240 132 T400 116 V180 H0Z", fill: mid, opacity: "0.7" });
      add("path", { d: "M0 156 Q160 120 300 148 T400 142 V180 H0Z", fill: accent, opacity: "0.55" });
      add("path", { d: "M240 124 L290 88 L340 124", stroke: primary, "stroke-width": "5", "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
    } else if (variant === "books") {
      add("rect", { x: "78", y: "64", width: "36", height: "90", rx: "5", fill: primary });
      add("rect", { x: "120", y: "48", width: "42", height: "106", rx: "5", fill: accent });
      add("rect", { x: "168", y: "74", width: "34", height: "80", rx: "5", fill: mid });
      add("rect", { x: "212", y: "58", width: "40", height: "96", rx: "5", fill: "#C46243", opacity: "0.85" });
      add("line", { x1: "54", y1: "154", x2: "346", y2: "154", stroke: primary, "stroke-width": "5", "stroke-linecap": "round" });
    } else if (variant === "cinema") {
      add("circle", { cx: "145", cy: "90", r: "38", fill: primary, opacity: "0.85" });
      add("circle", { cx: "145", cy: "90", r: "14", fill: bg });
      add("circle", { cx: "250", cy: "94", r: "28", fill: accent, opacity: "0.85" });
      add("path", { d: "M48 148 Q200 116 352 148", stroke: primary, "stroke-width": "4", fill: "none", "stroke-linecap": "round", opacity: "0.5" });
    } else if (variant === "desk") {
      add("rect", { x: "56", y: "130", width: "288", height: "14", rx: "7", fill: primary, opacity: "0.8" });
      add("rect", { x: "110", y: "88", width: "44", height: "42", rx: "10", fill: "#FFFDF9" });
      add("path", { d: "M154 98 h8 a8 8 0 0 1 0 16 h-8", stroke: "#FFFDF9", "stroke-width": "4", fill: "none" });
      add("rect", { x: "194", y: "98", width: "92", height: "32", rx: "6", fill: accent, opacity: "0.85" });
      add("circle", { cx: "306", cy: "72", r: "18", fill: mid });
    } else if (variant === "rain") {
      for (let i = 0; i < 9; i++) {
        const x = 68 + i * 34;
        const y = 34 + (i % 3) * 18;
        add("line", { x1: String(x), y1: String(y), x2: String(x - 10), y2: String(y + 26), stroke: primary, "stroke-width": "3", "stroke-linecap": "round", opacity: "0.5" });
      }
      add("path", { d: "M120 144 Q200 84 280 144Z", fill: accent, opacity: "0.88" });
      add("path", { d: "M200 144 V166", stroke: primary, "stroke-width": "4", "stroke-linecap": "round" });
    } else {
      add("path", { d: "M0 132 Q120 90 220 128 T400 112 V180 H0Z", fill: mid, opacity: "0.65" });
      add("path", { d: "M130 180 Q190 120 265 114 Q315 110 350 96", stroke: bg, "stroke-width": "14", fill: "none", "stroke-linecap": "round" });
      add("circle", { cx: "95", cy: "78", r: "18", fill: accent, opacity: "0.85" });
      add("rect", { x: "92", y: "94", width: "6", height: "42", rx: "3", fill: primary });
    }

    return svg;
  }

  // ---- 随笔分类 Tabs 与列表 ----
  const categories = Array.isArray(content.categories) ? content.categories : [];
  const articles = Array.isArray(content.articles) ? content.articles : [];
  const tabsEl = document.getElementById("categoryTabs");
  const gridEl = document.getElementById("articlesGrid");
  let activeCategory = "all";
  let currentFiltered = articles.slice();

  function renderArticles(catId) {
    activeCategory = catId;
    currentFiltered = catId === "all" ? articles.slice() : articles.filter((a) => a.category === catId);

    if (!gridEl) return;
    gridEl.replaceChildren();
    gridEl.setAttribute("aria-labelledby", `tab-${catId}`);

    currentFiltered.forEach((article) => {
      const card = el("article", "article-card reveal-item");

      const cover = el("div", "article-cover");
      cover.appendChild(createCoverSVG(article.coverVariant));
      card.appendChild(cover);

      const body = el("div", "article-body");

      const meta = el("div", "article-meta");
      meta.appendChild(el("span", "badge", article.categoryLabel || article.category));
      meta.appendChild(el("span", "", article.date));
      body.appendChild(meta);

      const title = el("h3", "article-title", article.title);
      body.appendChild(title);

      body.appendChild(el("p", "article-excerpt", article.excerpt));

      const footer = el("div", "article-footer");
      const btn = el("button", "read-more-btn", "阅读全文 →");
      btn.type = "button";
      btn.addEventListener("click", () => openReader(article.id));
      footer.appendChild(btn);
      footer.appendChild(el("span", "read-time", article.readTime));
      body.appendChild(footer);

      card.appendChild(body);
      gridEl.appendChild(card);
    });
  }

  if (tabsEl && categories.length > 0) {
    categories.forEach((cat, idx) => {
      const btn = el("button", "tab-btn", cat.label);
      btn.type = "button";
      btn.id = `tab-${cat.id}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(idx === 0));
      btn.setAttribute("tabindex", idx === 0 ? "0" : "-1");

      btn.addEventListener("click", () => {
        selectTab(cat.id, btn);
      });

      btn.addEventListener("keydown", (event) => {
        const buttons = Array.from(tabsEl.querySelectorAll(".tab-btn"));
        const i = buttons.indexOf(btn);
        let nextIndex = -1;
        if (event.key === "ArrowRight") nextIndex = (i + 1) % buttons.length;
        else if (event.key === "ArrowLeft") nextIndex = (i - 1 + buttons.length) % buttons.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = buttons.length - 1;
        if (nextIndex >= 0) {
          event.preventDefault();
          const target = buttons[nextIndex];
          target.focus();
          selectTab(categories[nextIndex].id, target);
        }
      });

      tabsEl.appendChild(btn);
    });

    function selectTab(catId, activeBtn) {
      tabsEl.querySelectorAll(".tab-btn").forEach((b) => {
        const isSelected = b === activeBtn;
        b.setAttribute("aria-selected", String(isSelected));
        b.setAttribute("tabindex", isSelected ? "0" : "-1");
      });
      activeBtn.scrollIntoView({ block: "nearest", inline: "nearest" });
      renderArticles(catId);
    }

    renderArticles(categories[0].id);
  }

  // ---- 书架与影单 ----
  function renderShelf(containerId, items, metaField) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(items)) return;
    items.forEach((item) => {
      const card = el("div", "shelf-card reveal-item");
      const spine = el("div", "shelf-spine");
      if (item.accent) spine.style.setProperty("--spine-color", item.accent);
      card.appendChild(spine);

      const contentBox = el("div", "shelf-content");
      const top = el("div", "shelf-top");
      top.appendChild(el("h4", "shelf-title", item.title));
      const metaText = item[metaField] || [item.author, item.year].filter(Boolean).join(" · ");
      top.appendChild(el("span", "shelf-meta", metaText));
      contentBox.appendChild(top);
      contentBox.appendChild(el("p", "shelf-note", item.note));
      card.appendChild(contentBox);

      container.appendChild(card);
    });
  }
  renderShelf("booksList", content.books);
  renderShelf("filmsList", content.films, "meta");

  // ---- 时光碎片时间线 ----
  const timelineList = document.getElementById("timelineList");
  if (timelineList && Array.isArray(content.timeline)) {
    content.timeline.forEach((item) => {
      const li = el("li", "timeline-item reveal-item");
      const meta = el("div", "timeline-meta");
      meta.appendChild(el("span", "", item.date));
      meta.appendChild(el("span", "badge", item.mood));
      li.appendChild(meta);
      li.appendChild(el("p", "timeline-text", item.text));
      timelineList.appendChild(li);
    });
  }

  // ---- 关于小窝 ----
  const aboutParagraphs = document.getElementById("aboutParagraphs");
  if (aboutParagraphs && Array.isArray(config.aboutParagraphs)) {
    config.aboutParagraphs.forEach((text) => {
      aboutParagraphs.appendChild(el("p", "", text));
    });
  }
  const principleList = document.getElementById("principleList");
  if (principleList && Array.isArray(config.aboutPrinciples)) {
    config.aboutPrinciples.forEach((row) => {
      const wrap = document.createElement("div");
      wrap.appendChild(el("dt", "", row.label));
      wrap.appendChild(el("dd", "", row.value));
      principleList.appendChild(wrap);
    });
  }

  const copyUrlBtn = document.getElementById("copyUrlBtn");
  const copyFeedback = document.getElementById("copyFeedback");
  if (copyUrlBtn) {
    copyUrlBtn.addEventListener("click", async () => {
      const url = window.location.href.split("#")[0];
      try {
        await navigator.clipboard.writeText(url);
        if (copyFeedback) copyFeedback.textContent = "已复制链接，欢迎随时回来坐坐。";
      } catch (_) {
        if (copyFeedback) copyFeedback.textContent = `请手动复制：${url}`;
      }
      window.setTimeout(() => {
        if (copyFeedback) copyFeedback.textContent = "";
      }, 3200);
    });
  }

  // ---- 原生 <dialog> 阅读器 ----
  const readerDialog = document.getElementById("readerDialog");
  const readerCategory = document.getElementById("readerCategory");
  const readerDate = document.getElementById("readerDate");
  const readerReadTime = document.getElementById("readerReadTime");
  const readerTitle = document.getElementById("readerTitle");
  const readerTags = document.getElementById("readerTags");
  const readerContent = document.getElementById("readerContent");
  const readerPrev = document.getElementById("readerPrev");
  const readerNext = document.getElementById("readerNext");
  const readerClose = document.getElementById("readerClose");
  const fontSizeToggle = document.getElementById("fontSizeToggle");
  let currentArticleId = null;

  function openReader(articleId) {
    const list = currentFiltered.length > 0 ? currentFiltered : articles;
    const idx = list.findIndex((a) => a.id === articleId);
    const article = idx >= 0 ? list[idx] : articles.find((a) => a.id === articleId);
    if (!article || !readerDialog) return;

    currentArticleId = article.id;
    readerCategory.textContent = article.categoryLabel || article.category;
    readerDate.textContent = article.date;
    readerReadTime.textContent = article.readTime;
    readerTitle.textContent = article.title;

    readerTags.replaceChildren();
    (article.tags || []).forEach((tag) => {
      readerTags.appendChild(el("span", "tag-chip", `# ${tag}`));
    });

    readerContent.replaceChildren();
    (article.paragraphs || []).forEach((p) => {
      readerContent.appendChild(el("p", "", p));
    });

    const activeIdx = list.findIndex((a) => a.id === article.id);
    if (readerPrev) {
      readerPrev.disabled = activeIdx <= 0;
      readerPrev.style.opacity = activeIdx <= 0 ? "0.45" : "1";
    }
    if (readerNext) {
      readerNext.disabled = activeIdx < 0 || activeIdx >= list.length - 1;
      readerNext.style.opacity = readerNext.disabled ? "0.45" : "1";
    }

    if (!readerDialog.open) {
      readerDialog.showModal();
    }
    const bodyScroll = readerDialog.querySelector(".reader-body");
    if (bodyScroll) bodyScroll.scrollTop = 0;
  }

  readerPrev?.addEventListener("click", () => {
    const list = currentFiltered.length > 0 ? currentFiltered : articles;
    const idx = list.findIndex((a) => a.id === currentArticleId);
    if (idx > 0) openReader(list[idx - 1].id);
  });

  readerNext?.addEventListener("click", () => {
    const list = currentFiltered.length > 0 ? currentFiltered : articles;
    const idx = list.findIndex((a) => a.id === currentArticleId);
    if (idx >= 0 && idx < list.length - 1) openReader(list[idx + 1].id);
  });

  readerClose?.addEventListener("click", () => readerDialog?.close());

  // 点击弹窗遮罩空白处关闭
  readerDialog?.addEventListener("click", (event) => {
    if (event.target === readerDialog) {
      readerDialog.close();
    }
  });

  // 字号切换
  fontSizeToggle?.addEventListener("click", () => {
    const isLarge = readerContent.classList.toggle("is-large");
    fontSizeToggle.textContent = isLarge ? "A-" : "A+";
    fontSizeToggle.setAttribute("aria-label", isLarge ? "恢复标准字号" : "放大阅读字号");
  });
})();
