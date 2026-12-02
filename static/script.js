
const SITE_CONFIG = {
  githubUsername: "aceyen0969-new",
  featuredRepository: "quasar",
  projectsEndpoint: "/api/projects",
  contactEndpoint: "/api/contact"
};

const DEMO_URLS = {
  "still-form-barbershop": "https://still-form-barbershop.onrender.com/",
  "sunday-table-restaurant": "https://sunday-table-restaurant.onrender.com/",
  "kinetiq-studio": "https://kinetiq-studio-x3fd.onrender.com/",
  "noir-atelier": "https://noir-atelier-g9re.onrender.com/",
  "velora-wellness": "https://velora-wellness.onrender.com/",
  "ember-house-restaurant": "https://ember-house-restaurant-76jv.onrender.com/"
};

const contactForm = document.querySelector("#contact-form");
const formNote = document.querySelector("#form-note");
const projectGrid = document.querySelector("#project-grid");

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[character];
  });
}

function safeImageURL(value) {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function getPreviewURL(repository) {
  const repositoryName = String(repository.name || "").toLowerCase();
  const demoURL = DEMO_URLS[repositoryName];

  if (demoURL) {
    return `https://image.thum.io/get/width/1200/crop/675/noanimate/${demoURL}`;
  }

  return safeImageURL(repository.image_url);
}

function renderProjectCover(repository) {
  const name = String(repository.name || "Untitled project");
  const language = String(repository.language || "Various");
  const monogram = name
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase()
    .slice(0, 2) || "</>";

  return `
    <div class="project-cover">
      <span class="project-cover-kicker">PROJECT / ${escapeHTML(language)}</span>
      <span class="project-cover-monogram">${escapeHTML(monogram)}</span>
      <span class="project-cover-name">${escapeHTML(name)}</span>
      <span class="project-cover-caption">BUILT WITH CURIOSITY.</span>
    </div>
  `;
}

function renderProjectPreview(repository) {
  const imageURL = getPreviewURL(repository);

  if (!imageURL) {
    return renderProjectCover(repository);
  }

  const alt = `${repository.name || "Project"} preview`;

  return `
    <img
      class="project-preview-image"
      src="${escapeHTML(imageURL)}"
      alt="${escapeHTML(alt)}"
      loading="lazy"
      referrerpolicy="no-referrer"
    >
  `;
}

function initializeNavigation() {
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".nav-links");

  if (!menuToggle || !navigation) {
    return;
  }

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    navigation.classList.toggle("active", !isExpanded);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

function initializeFooter() {
  const yearElement = document.querySelector("#current-year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}

function renderProjects(repositories) {
  if (!projectGrid) {
    return;
  }

  if (!Array.isArray(repositories) || repositories.length === 0) {
    projectGrid.innerHTML = `
      <p class="projects-message">
        No public projects are available to display yet.
      </p>
    `;

    projectGrid.setAttribute("aria-busy", "false");
    return;
  }

  const featuredName = SITE_CONFIG.featuredRepository.toLowerCase();

  const orderedRepositories = [...repositories].sort((first, second) => {
    const firstFeatured = first.name?.toLowerCase() === featuredName;
    const secondFeatured = second.name?.toLowerCase() === featuredName;

    if (firstFeatured !== secondFeatured) {
      return firstFeatured ? -1 : 1;
    }

    return (
      new Date(second.updated_at || 0).getTime() -
      new Date(first.updated_at || 0).getTime()
    );
  });

  projectGrid.innerHTML = orderedRepositories.map((repository) => {
    const name = escapeHTML(repository.name || "Untitled project");
    const description = escapeHTML(
      repository.description || "Explore this project on GitHub."
    );
    const language = escapeHTML(repository.language || "Various");
    const stars = Number(repository.stargazers_count) || 0;
    const forks = Number(repository.forks_count) || 0;
    const rawURL = String(repository.html_url || "");

    const validURL =
      /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/i.test(rawURL);

    const url = validURL ? rawURL : "#";
    const isFeatured = repository.name?.toLowerCase() === featuredName;

    return `
      <article class="project-card">
        <div class="project-preview">
          ${renderProjectPreview(repository)}
        </div>

        <div class="project-card-content">
          <div class="project-card-top">
            <span class="project-icon" aria-hidden="true">&lt;/&gt;</span>
            <span class="project-visibility">
              ${isFeatured ? "Featured project" : "Public repository"}
            </span>
          </div>

          <h3>${name}</h3>

          <p class="project-description">${description}</p>

          <div class="project-meta">
            <span class="project-language">
              <span class="language-dot" aria-hidden="true"></span>
              ${language}
            </span>
            <span>&#9733; ${stars}</span>
            <span>&#8919; ${forks}</span>
          </div>

          <a
            class="project-link"
            href="${escapeHTML(url)}"
            target="_blank"
            rel="noopener noreferrer"
            ${validURL ? "" : 'aria-disabled="true"'}
          >
            View project <span aria-hidden="true">&#8599;</span>
          </a>
        </div>
      </article>
    `;
  }).join("");

  projectGrid.querySelectorAll(".project-preview-image").forEach((image) => {
    image.addEventListener("error", () => {
      const repositoryCard = image.closest(".project-card");
      const title = repositoryCard?.querySelector("h3")?.textContent || "Project";
      const language =
        repositoryCard?.querySelector(".project-language")?.textContent?.trim() ||
        "Various";
      const preview = image.closest(".project-preview");

      if (preview) {
        preview.innerHTML = renderProjectCover({
          name: title,
          language
        });
      }
    }, { once: true });
  });

  projectGrid.setAttribute("aria-busy", "false");
}

function renderFeaturedFallback() {
  renderProjects([
    {
      name: "Quasar",
      description:
        "My Discord AI assistant project, featuring multi-provider AI fallback and approval-based workflows.",
      language: "Python",
      stargazers_count: 0,
      forks_count: 0,
      html_url: "https://github.com/aceyen0969-new/Quasar",
      updated_at: "",
      fallback: true,
      featured: true
    }
  ]);
}

async function initializeProjects() {
  if (!projectGrid) {
    return;
  }

  projectGrid.setAttribute("aria-busy", "true");

  try {
    const response = await fetch(SITE_CONFIG.projectsEndpoint, {
      headers: {
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`Projects request failed: ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data.projects) || data.projects.length === 0) {
      renderFeaturedFallback();
      return;
    }

    renderProjects(data.projects);

    const existingNotice = document.querySelector("#projects-notice");

    if (existingNotice) {
      existingNotice.remove();
    }

    if (data.github_available === false) {
      const notice = document.createElement("p");
      notice.id = "projects-notice";
      notice.className = "projects-message";
      notice.textContent =
        "GitHub is temporarily unavailable. Showing cached or featured projects.";

      projectGrid.before(notice);
    }
  } catch (error) {
    console.error("Unable to load GitHub projects:", error);
    renderFeaturedFallback();

    if (!document.querySelector("#projects-notice")) {
      const notice = document.createElement("p");
      notice.id = "projects-notice";
      notice.className = "projects-message";
      notice.textContent =
        "GitHub is temporarily unavailable. Showing cached or featured projects.";

      projectGrid.before(notice);
    }
  }
}

function initializeContactForm() {
  if (!contactForm) {
    return;
  }

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (formNote) {
      formNote.textContent = "Sending your message...";
    }

    const submitButton = contactForm.querySelector(
      'button[type="submit"], input[type="submit"]'
    );

    if (submitButton) {
      submitButton.disabled = true;
    }

    try {
      const formData = new FormData(contactForm);
      const payload = Object.fromEntries(formData.entries());

      const response = await fetch(SITE_CONFIG.contactEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Unable to send your message."
        );
      }

      if (formNote) {
        formNote.textContent =
          result.message || "Your message was sent successfully!";
      }

      contactForm.reset();
    } catch (error) {
      console.error("Contact form submission failed:", error);

      if (formNote) {
        formNote.textContent =
          error.message || "Something went wrong. Please try again later.";
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });
}

initializeNavigation();
initializeFooter();
initializeProjects();
initializeContactForm();


const CONSOLE_LANGUAGES = [
  {
    filename: "index.html",
    label: "HTML5",
    lines: [
      '<span class="code-purple">&lt;main</span> <span class="code-blue">class</span>=<span class="code-green">"portfolio"</span><span class="code-purple">&gt;</span>',
      '  <span class="code-purple">&lt;h1&gt;</span><span class="code-yellow">Hello, world.</span><span class="code-purple">&lt;/h1&gt;</span>',
      '  <span class="code-purple">&lt;p&gt;</span>Ideas into reality.<span class="code-purple">&lt;/p&gt;</span>',
      '  <span class="code-purple">&lt;button</span> <span class="code-blue">type</span>=<span class="code-green">"button"</span><span class="code-purple">&gt;</span>',
      '    Explore projects',
      '  <span class="code-purple">&lt;/button&gt;</span>',
      '<span class="code-purple">&lt;/main&gt;</span>'
    ]
  },
  {
    filename: "style.css",
    label: "CSS3",
    lines: [
      '<span class="code-yellow">.portfolio</span> {',
      '  <span class="code-blue">display</span>: <span class="code-green">grid</span>;',
      '  <span class="code-blue">min-height</span>: <span class="code-orange">100vh</span>;',
      '  <span class="code-blue">place-items</span>: <span class="code-green">center</span>;',
      '  <span class="code-blue">color</span>: <span class="code-green">#eafaff</span>;',
      '  <span class="code-blue">background</span>: <span class="code-green">#08111b</span>;',
      '}'
    ]
  },
  {
    filename: "app.js",
    label: "JavaScript",
    lines: [
      '<span class="code-purple">const</span> <span class="code-yellow">developer</span> = {',
      '  name: <span class="code-green">"Ace"</span>,',
      '  mindset: <span class="code-green">"keep building"</span>,',
      '  skills: [<span class="code-green">"JS"</span>, <span class="code-green">"Python"</span>]',
      '};',
      '',
      '<span class="code-purple">function</span> <span class="code-blue">create</span>() {',
      '  <span class="code-purple">return</span> developer.skills;',
      '}'
    ]
  },
  {
    filename: "app.ts",
    label: "TypeScript",
    lines: [
      '<span class="code-purple">type</span> <span class="code-yellow">Project</span> = {',
      '  name: <span class="code-blue">string</span>;',
      '  status: <span class="code-blue">"building"</span> | <span class="code-blue">"shipped"</span>;',
      '};',
      '',
      '<span class="code-purple">const</span> project: <span class="code-yellow">Project</span> = {',
      '  name: <span class="code-green">"ACE Portfolio"</span>,',
      '  status: <span class="code-green">"building"</span>'
      ,'};'
    ]
  },
  {
    filename: "developer.py",
    label: "Python 3",
    lines: [
      '<span class="code-purple">class</span> <span class="code-yellow">Developer</span>:',
      '    <span class="code-purple">def</span> <span class="code-blue">__init__</span>(self):',
      '        self.name = <span class="code-green">"Ace"</span>',
      '        self.level = <span class="code-green">"building"</span>',
      '        self.curiosity = <span class="code-orange">True</span>',
      '',
      '    <span class="code-purple">def</span> <span class="code-blue">keep_learning</span>(self):',
      '        self.build_projects()',
      '        self.get_better()'
    ]
  },
  {
    filename: "Main.java",
    label: "Java",
    lines: [
      '<span class="code-purple">public class</span> <span class="code-yellow">Developer</span> {',
      '  <span class="code-purple">public static void</span> <span class="code-blue">main</span>(String[] args) {',
      '    String name = <span class="code-green">"Ace"</span>;',
      '    <span class="code-purple">boolean</span> learning = <span class="code-orange">true</span>;',
      '',
      '    System.out.println(',
      '      <span class="code-green">"Keep building, "</span> + name);',
      '  }',
      '}'
    ]
  },
  {
    filename: "main.cpp",
    label: "C++",
    lines: [
      '<span class="code-purple">#include</span> <span class="code-green">&lt;iostream&gt;</span>',
      '',
      '<span class="code-purple">int</span> <span class="code-blue">main</span>() {',
      '  std::string name = <span class="code-green">"Ace"</span>;',
      '  std::cout &lt;&lt; <span class="code-green">"Hello, "</span>',
      '            &lt;&lt; name &lt;&lt; <span class="code-green">"!"</span>;',
      '  <span class="code-purple">return</span> <span class="code-orange">0</span>;',
      '}'
    ]
  },
  {
    filename: "Program.cs",
    label: "C#",
    lines: [
      '<span class="code-purple">using</span> System;',
      '',
      '<span class="code-purple">class</span> <span class="code-yellow">Program</span> {',
      '  <span class="code-purple">static void</span> <span class="code-blue">Main</span>() {',
      '    <span class="code-purple">var</span> goal = <span class="code-green">"Build useful things"</span>;',
      '    Console.WriteLine(goal);',
      '  }',
      '}'
    ]
  },
  {
    filename: "server.go",
    label: "Go",
    lines: [
      '<span class="code-purple">package</span> main',
      '',
      '<span class="code-purple">import</span> <span class="code-green">"fmt"</span>',
      '',
      '<span class="code-purple">func</span> <span class="code-blue">main</span>() {',
      '  message := <span class="code-green">"Keep creating."</span>',
      '  fmt.Println(message)',
      '}'
    ]
  },
  {
    filename: "main.rs",
    label: "Rust",
    lines: [
      '<span class="code-purple">fn</span> <span class="code-blue">main</span>() {',
      '  <span class="code-purple">let</span> developer = <span class="code-green">"Ace"</span>;',
      '  <span class="code-purple">let</span> projects_built = <span class="code-orange">3</span>;',
      '',
      '  println!(<span class="code-green">"{} keeps building!"</span>,',
      '           developer);',
      '  <span class="code-purple">let _</span> = projects_built;',
      '}'
    ]
  },
  {
    filename: "query.sql",
    label: "SQL",
    lines: [
      '<span class="code-purple">SELECT</span>',
      '  name, status, language',
      '<span class="code-purple">FROM</span> projects',
      '<span class="code-purple">WHERE</span> status = <span class="code-green">&quot;building&quot;</span>',
      '<span class="code-purple">ORDER BY</span> updated_at <span class="code-purple">DESC</span>;',
      '',
      '<span class="code-orange">-- Keep the momentum going</span>'
    ]
  },
  {
    filename: "deploy.sh",
    label: "Bash",
    lines: [
      '<span class="code-purple">#!/bin/bash</span>',
      '',
      'PROJECT=<span class="code-green">"ace-portfolio"</span>',
      'echo <span class="code-green">"Building $PROJECT..."</span>',
      '',
      '<span class="code-purple">if</span> [ -d <span class="code-green">"static"</span> ]; <span class="code-purple">then</span>',
      '  echo <span class="code-green">"Assets ready."</span>',
      '<span class="code-purple">fi</span>'
    ]
  }
];

function initializeCodeConsole() {
  const consoleElement = document.querySelector(".code-window");
  const codeElement = document.querySelector("#console-code");
  const filenameElement = document.querySelector("#console-filename");
  const languageElement = document.querySelector("#console-language");

  if (!consoleElement || !codeElement || !filenameElement || !languageElement) {
    return;
  }

  let activeIndex = 4;
  let rotationTimer;

  const renderLanguage = (index) => {
    const language = CONSOLE_LANGUAGES[index];
    codeElement.classList.add("is-changing");

    window.setTimeout(() => {
      filenameElement.textContent = language.filename;
      languageElement.textContent = language.label;
      consoleElement.setAttribute("aria-label", language.label + " code editor");
      codeElement.innerHTML = language.lines.map((line, lineIndex) => {
        const number = String(lineIndex + 1).padStart(2, "0");
        return '<div><span class="line-number">' + number + '</span>' +
          (line || "&nbsp;") +
          (lineIndex === language.lines.length - 1 ? '<span class="cursor"></span>' : "") +
          '</div>';
      }).join("");
      codeElement.classList.remove("is-changing");
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 260);
  };

  const startRotation = () => {
    if (rotationTimer || document.hidden) {
      return;
    }

    rotationTimer = window.setInterval(() => {
      activeIndex = (activeIndex + 1) % CONSOLE_LANGUAGES.length;
      renderLanguage(activeIndex);
    }, 3600);
  };

  const stopRotation = () => {
    if (rotationTimer) {
      window.clearInterval(rotationTimer);
      rotationTimer = null;
    }
  };

  renderLanguage(activeIndex);
  startRotation();

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopRotation();
    } else {
      startRotation();
    }
  });
}

initializeCodeConsole();


const QUASAR_CONFIG = {
  endpoint: "https://quasar-website-preview.onrender.com/api/website-chat"
};

function initializeQuasarChat() {
  const launcher = document.querySelector("#quasar-launcher");
  const panel = document.querySelector("#quasar-panel");
  const closeButton = document.querySelector("#quasar-close");
  const form = document.querySelector("#quasar-form");
  const input = document.querySelector("#quasar-input");
  const sendButton = document.querySelector("#quasar-send");
  const messages = document.querySelector("#quasar-messages");
  const suggestions = document.querySelector("#quasar-suggestions");

  if (!launcher || !panel || !form || !input || !messages || !sendButton) {
    return;
  }

  let conversationId = null;
  let isSending = false;

  const setOpen = (open) => {
    panel.classList.toggle("is-open", open);
    panel.setAttribute("aria-hidden", String(!open));
    launcher.setAttribute("aria-expanded", String(open));
    launcher.setAttribute("aria-label", open ? "Close chat with Quasar" : "Open chat with Quasar");

    if (open) {
      window.setTimeout(() => input.focus(), 180);
    } else {
      launcher.focus();
    }
  };

  const scrollToLatest = () => {
    messages.scrollTop = messages.scrollHeight;
  };

  const appendInlineMarkdown = (parent, source) => {
    const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|\x60[^`]+\x60|\[[^\]]+\]\(https:\/\/[^\s)]+\))/g;
    const parts = String(source).split(pattern);

    parts.forEach((part) => {
      if (!part) {
        return;
      }

      if (part.startsWith("**") && part.endsWith("**")) {
        const strong = document.createElement("strong");
        strong.textContent = part.slice(2, -2);
        parent.append(strong);
        return;
      }

      if (part.startsWith("*") && part.endsWith("*")) {
        const emphasis = document.createElement("em");
        emphasis.textContent = part.slice(1, -1);
        parent.append(emphasis);
        return;
      }

      if (part.startsWith("`") && part.endsWith("`")) {
        const code = document.createElement("code");
        code.textContent = part.slice(1, -1);
        parent.append(code);
        return;
      }

      const linkMatch = part.match(/^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        const link = document.createElement("a");
        link.textContent = linkMatch[1];
        link.href = linkMatch[2];
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        parent.append(link);
        return;
      }

      parent.append(document.createTextNode(part));
    });
  };

  const renderAssistantMarkdown = (container, source) => {
    const lines = String(source).replace(/\r\n?/g, "\n").split("\n");
    let paragraph = [];
    let activeList = null;
    let activeListType = null;

    const flushParagraph = () => {
      if (!paragraph.length) {
        return;
      }

      const element = document.createElement("p");
      appendInlineMarkdown(element, paragraph.join(" "));
      container.append(element);
      paragraph = [];
    };

    const closeList = () => {
      activeList = null;
      activeListType = null;
    };

    lines.forEach((line) => {
      const trimmed = line.trim();
      const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);
      const orderedMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);

      if (!trimmed) {
        flushParagraph();
        closeList();
        return;
      }

      if (bulletMatch || orderedMatch) {
        flushParagraph();
        const listType = bulletMatch ? "ul" : "ol";

        if (activeListType !== listType) {
          closeList();
          activeList = document.createElement(listType);
          activeList.className = "quasar-markdown-list";
          container.append(activeList);
          activeListType = listType;
        }

        const item = document.createElement("li");
        appendInlineMarkdown(item, bulletMatch ? bulletMatch[1] : orderedMatch[1]);
        activeList.append(item);
        return;
      }

      closeList();
      paragraph.push(trimmed);
    });

    flushParagraph();
  };

  const addMessage = (text, role) => {
    const message = document.createElement("div");
    message.className = "quasar-message " +
      (role === "user" ? "quasar-message-user" : "quasar-message-assistant");

    if (role !== "user") {
      const avatar = document.createElement("span");
      avatar.className = "quasar-message-avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = "Q";
      message.append(avatar);
    }

    const bubble = document.createElement("div");
    bubble.className = "quasar-bubble";

    if (role === "user") {
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      bubble.append(paragraph);
    } else {
      renderAssistantMarkdown(bubble, text);
    }

    message.append(bubble);
    messages.append(message);
    scrollToLatest();
    return message;
  };

  const setSending = (sending) => {
    isSending = sending;
    sendButton.disabled = sending;
    input.disabled = sending;
    form.classList.toggle("is-sending", sending);
  };

  const sendMessage = async (rawMessage) => {
    const message = String(rawMessage || "").trim();

    if (!message || isSending || message.length > 1200) {
      return;
    }

    if (suggestions) {
      suggestions.remove();
    }

    addMessage(message, "user");
    input.value = "";
    input.style.height = "auto";
    setSending(true);

    const typing = document.createElement("div");
    typing.className = "quasar-message quasar-message-assistant quasar-typing";
    typing.innerHTML = '<span class="quasar-message-avatar" aria-hidden="true">Q</span><div class="quasar-bubble"><span></span><span></span><span></span></div>';
    messages.append(typing);
    scrollToLatest();

    try {
      const response = await fetch(QUASAR_CONFIG.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          message,
          conversationId
        })
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error ||
          (response.status === 429
            ? "You're sending messages too quickly. Please wait a moment."
            : "Quasar couldn't respond just now. Please try again.")
        );
      }

      if (typeof result.answer !== "string" || !result.answer.trim()) {
        throw new Error("Quasar returned an empty response. Please try again.");
      }

      conversationId = result.conversationId || conversationId;
      typing.remove();
      addMessage(result.answer, "assistant");
    } catch (error) {
      typing.remove();
      addMessage(
        error.message || "Unable to reach Quasar. Please try again in a moment.",
        "assistant"
      );
    } finally {
      setSending(false);
      input.focus();
    }
  };

  launcher.addEventListener("click", () => {
    setOpen(!panel.classList.contains("is-open"));
  });

  if (closeButton) {
    closeButton.addEventListener("click", () => setOpen(false));
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(input.value);
  });

  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 112) + "px";
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  if (suggestions) {
    suggestions.querySelectorAll("[data-prompt]").forEach((button) => {
      button.addEventListener("click", () => {
        sendMessage(button.dataset.prompt);
      });
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel.classList.contains("is-open")) {
      setOpen(false);
    }
  });
}

initializeQuasarChat();

function initializeTechClock() {
  const timeElement = document.querySelector("#tech-clock-time");
  const dateElement = document.querySelector("#tech-clock-date");
  const zoneElement = document.querySelector("#tech-clock-zone");

  if (!timeElement || !dateElement || !zoneElement) {
    return;
  }

  let timezone = "UTC";

  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    timezone = "UTC";
  }

  const timezoneParts = timezone.split("/");
  const locationName = (timezoneParts[timezoneParts.length - 1] || "UTC")
    .replace(/_/g, " ");

  let timeFormatter;
  let dateFormatter;

  try {
    timeFormatter = new Intl.DateTimeFormat(undefined, {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });

    dateFormatter = new Intl.DateTimeFormat(undefined, {
      timeZone: timezone,
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  } catch {
    timezone = "UTC";
    timeFormatter = new Intl.DateTimeFormat(undefined, {
      timeZone: "UTC",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    dateFormatter = new Intl.DateTimeFormat(undefined, {
      timeZone: "UTC",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  zoneElement.textContent = `${locationName} · ${timezone}`;

  const updateClock = () => {
    const now = new Date();
    timeElement.dateTime = now.toISOString();
    timeElement.textContent = timeFormatter.format(now);
    dateElement.textContent = dateFormatter.format(now);
  };

  updateClock();
  window.setInterval(updateClock, 1000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      updateClock();
    }
  });
}

initializeTechClock();
