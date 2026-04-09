const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

// Loader timing close to reference experience
window.addEventListener("load", () => {
  const loader = $("#loader");
  setTimeout(() => loader?.classList.add("is-hidden"), 2200);

  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
});

// Dynamic Components Loader
async function loadComponent(placeholderId, url, callback) {
  const placeholder = document.getElementById(placeholderId);
  if (!placeholder) return;
  try {
    const response = await fetch(url);
    const html = await response.text();
    placeholder.innerHTML = html;
    if (callback) callback();
  } catch (err) {
    console.error(`Error loading component from ${url}:`, err);
  }
}

// Initialize Header Logic
function initHeader() {
  const header = $(".site-header");
  if (!header) return;

  const onScrollHeader = () => {
    header.classList.toggle("scrolled", window.scrollY > 24);
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  // Mobile nav toggle
  const toggle = $(".nav__toggle");
  const menu = $("#nav-menu");
  if (toggle && menu) {
    const setOpen = (v) => {
      toggle.setAttribute("aria-expanded", v ? "true" : "false");
      menu.classList.toggle("is-open", v);
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });
  }

  // Highlight active link
  const currentPath = window.location.pathname;
  const navLinks = $$(".nav__link");
  navLinks.forEach(link => {
    const dataNav = link.getAttribute("data-nav");
    if (
      (currentPath.includes("index.html") || currentPath === "/" || currentPath.endsWith("/")) && dataNav === "home" ||
      (currentPath.includes("skills.html") && dataNav === "skills") ||
      (currentPath.includes("projects.html") && dataNav === "projects") ||
      (currentPath.includes("experience.html") && dataNav === "experience")
    ) {
      link.classList.add("nav__link--pill");
    } else {
      link.classList.remove("nav__link--pill");
    }
  });

  // Music Button
  initMusic();
}

// Initialize Footer Logic
function initFooter() {
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

// Load components on DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
  loadComponent("header-placeholder", "./header.html", initHeader);
  loadComponent("footer-placeholder", "./footer.html", initFooter);
  
  // Inject and initialize chatbot
  const chatbotCont = document.createElement('div');
  chatbotCont.id = 'chatbot-placeholder';
  document.body.appendChild(chatbotCont);
  loadComponent("chatbot-placeholder", "./chatbot.html", initChatbot);
});

function initChatbot() {
  const trigger = $('#chatbot-trigger');
  const window_ = $('#chatbot-window');
  const closeBtn = $('#chatbot-close');
  const messagesCont = $('#chatbot-messages');
  const quickQuestions = $('#quick-questions');

  if (!trigger || !window_) return;

  trigger.addEventListener('click', () => {
    window_.classList.toggle('active');
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      window_.classList.remove('active');
    });
  }

  // Predefined responses
  const responses = {
    connect: "You can connect with Iyed through the social links in the footer, or by using the contact form on the home page. He's most active on LinkedIn and GitHub!",
    projects: "Iyed has a diverse range of projects! Some highlights include **Email Digest AI**, **ThinkBoard MERN**, and **Baladia+**. Check them out on the [Projects page]",
    skills: "Iyed is an Al engineer and Full-Stack Developer skilled in **Python (AI/ML)**, **Java**, and **Modern Web Technologies (React, Node.js)**. He has experience in workflow automation and building scalable applications.",
    summarise: "In short: Iyed is a passionate developer who loves building AI-powered solutions and full-stack applications. He's always looking for new challenges and opportunities to innovate."
  };

  if (quickQuestions) {
    quickQuestions.addEventListener('click', (e) => {
      const btn = e.target.closest('.quick-question');
      if (btn) {
        const questionKey = btn.getAttribute('data-question');
        const questionText = btn.textContent;
        const answerText = responses[questionKey];

        if (answerText) {
          addChatMessage('user', questionText);
          
          // Small delay for "bot thinking" feel
          setTimeout(() => {
            addChatMessage('bot', answerText);
          }, 400);
        }
      }
    });
  }

  function addChatMessage(type, text) {
    const msg = document.createElement('div');
    msg.className = `chat-message ${type}`;
    msg.innerHTML = `<div class="chat-message__content">${text}</div>`;
    messagesCont.appendChild(msg);
    
    // Auto scroll to bottom
    messagesCont.scrollTop = messagesCont.scrollHeight;
  }
}

const typingEl = document.getElementById("typing");
if (typingEl) {
  const words = ["Problem Solver", "Full-Stack Developer", "Creative Thinker", "Tech Enthusiast"];
  let i = 0;
  let j = 0;
  let currentWord = "";
  let isDeleting = false;

  function typeEffect() {
    currentWord = words[i];

    if (isDeleting) {
      j = Math.max(0, j - 1);
    } else {
      j = Math.min(currentWord.length, j + 1);
    }
    typingEl.textContent = currentWord.substring(0, j);

    if (!isDeleting && j === currentWord.length) {
      isDeleting = true;
      setTimeout(typeEffect, 3000); // pause
      return;
    }

    if (isDeleting && j === 0) {
      isDeleting = false;
      i = (i + 1) % words.length;
    }

    setTimeout(typeEffect, isDeleting ? 50 : 100);
  }

  typeEffect();
}

if (window.lucide && typeof window.lucide.createIcons === "function") {
  window.lucide.createIcons();
}


// Scroll reveal
const revealItems = $$(".reveal");
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
);
revealItems.forEach((el, i) => {
  el.style.transitionDelay = `${Math.min(i * 35, 220)}ms`;
  io.observe(el);
});

// subtle parallax on portrait
const portrait = $(".portrait");
window.addEventListener(
  "mousemove",
  (e) => {
    if (!portrait || window.innerWidth < 900) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 10;
    const y = (e.clientY / window.innerHeight - 0.5) * 10;
    portrait.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px)`;
  },
  { passive: true }
);

// contact form - EmailJS integration
const form = $(".contact__form");
const hint = $(".contact__hint");

if (form && hint) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    hint.textContent = "Sending...";
    
    try {
      const serviceID = "service_szscgsh"; 
      const templateID = "template_cn9cpul";
      const publicKey = "i-Sm-pEvHP9SI-18R";

      // Initialize EmailJS with Public Key
      emailjs.init(publicKey);

      // Explicitly construct the template parameters to ensure keys match your EmailJS template
      const templateParams = {
        name: form.name.value,
        email: form.email.value,
        message: form.message.value
      };

      console.log("Attempting to send email with:", { serviceID, templateID, templateParams });

      const response = await emailjs.send(serviceID, templateID, templateParams);
      
      console.log("EmailJS Response:", response);

      if (response.status === 200) {
        hint.textContent = "Message sent successfully!";
        form.reset();
      } else {
        hint.textContent = `Error: Server responded with status ${response.status}`;
      }
    } catch (err) {
      hint.textContent = "Error sending message. Please check console for details.";
      console.error("EmailJS Full Error:", err);
      
      if (err && err.text) {
        console.error("EmailJS Error Text:", err.text);
      }
    }
  });
}

/**
 * Micro-interactions: Custom Cursor, Magnetic Buttons, & Parallax
 */
document.addEventListener('DOMContentLoaded', () => {
  // 1. Inject Elements
  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  const outline = document.createElement('div');
  outline.className = 'cursor-outline';
  const parallaxBg = document.createElement('div');
  parallaxBg.className = 'bg-parallax';
  
  document.body.appendChild(dot);
  document.body.appendChild(outline);
  document.body.prepend(parallaxBg);

  // 2. Cursor Logic
  let mouseX = 0, mouseY = 0;
  let dotX = 0, dotY = 0;
  let outlineX = 0, outlineY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    dot.style.opacity = '1';
    outline.style.opacity = '1';
  });

  const animateCursor = () => {
    // Smooth trailing for outline
    dotX += (mouseX - dotX) * 1;
    dotY += (mouseY - dotY) * 1;
    outlineX += (mouseX - outlineX) * 0.15;
    outlineY += (mouseY - outlineY) * 0.15;

    dot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%, -50%)`;
    outline.style.transform = `translate(${outlineX}px, ${outlineY}px) translate(-50%, -50%)`;

    requestAnimationFrame(animateCursor);
  };
  animateCursor();

  // 3. Hover Effects (using delegation for better support of dynamic elements like modals)
  document.body.addEventListener('mouseover', (e) => {
    if (e.target.closest('a, button, .projectTile, .article, .modal__close')) {
      outline.classList.add('hover');
    }
  });
  document.body.addEventListener('mouseout', (e) => {
    if (e.target.closest('a, button, .projectTile, .article, .modal__close')) {
      outline.classList.remove('hover');
    }
  });

  // 4. Magnetic Buttons
  const magneticEls = document.querySelectorAll('.btn, .nav__link, .projectTile, .social__link');
  magneticEls.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    });
    
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0, 0)';
    });
  });

  // 5. Parallax Background
  window.addEventListener('mousemove', (e) => {
    const moveX = (e.clientX - window.innerWidth / 2) * 0.01;
    const moveY = (e.clientY - window.innerHeight / 2) * 0.01;
    parallaxBg.style.transform = `translate(${moveX}px, ${moveY}px)`;
  });
});

function initMusic() {

  const musicBtn = $("#music-btn");
  const bgMusic = $("#bg-music");
  let vibrationInterval;
  if (musicBtn && bgMusic) {
    const startVibration = () => {
      if (navigator.vibrate) {
        vibrationInterval = setInterval(() => {
          navigator.vibrate(200); // Vibrate for 200ms every 2 seconds
        }, 2000);
      }
    };
    const stopVibration = () => {
      if (vibrationInterval) {
        clearInterval(vibrationInterval);
        vibrationInterval = null;
      }
      if (navigator.vibrate) {
        navigator.vibrate(0); // Stop any ongoing vibration
      }
    };
    musicBtn.addEventListener("click", () => {
      if (bgMusic.paused) {
        bgMusic.play();
        musicBtn.classList.add("playing");
        startVibration();
      } else {
        bgMusic.pause();
        musicBtn.classList.remove("playing");
        stopVibration();
      }
    });
    // Stop vibration when music ends
    bgMusic.addEventListener("ended", stopVibration);
  }
}

// Modal functionality
const modals = $$('.modal');

console.log('Found', modals.length, 'modals');

// Use event delegation for better reliability
document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-modal-id]');
  if (trigger) {
    e.preventDefault();
    const modalId = trigger.getAttribute('data-modal-id');
    const modal = $('#' + modalId);
    if (modal) {
      modal.classList.add('show');
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    } else {
      console.error('Modal not found:', modalId);
    }
  }
});

// Close modal when clicking close button or outside modal
modals.forEach(modal => {
  const closeBtn = modal.querySelector('.modal__close');
  
  // Close button click
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      closeModal(modal);
    });
  }
  
  // Click outside modal content
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal(modal);
    }
  });
});

// ESC key to close
document.addEventListener('keydown', (e) => {
  const openModal = $('.modal.show');
  if (e.key === 'Escape' && openModal) {
    closeModal(openModal);
  }
});

function closeModal(modal) {
  modal.classList.remove('show');
  document.body.style.overflow = ''; // Restore scrolling
}
