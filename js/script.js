(function () {
  "use strict";

  // Make content visible once JavaScript runs
  document.documentElement.classList.remove("no-js");

  // Selectors
  var navbar = document.getElementById("navbar");
  var navLinks = document.querySelectorAll(".nav-links a, .mobile-links a");
  var hamburger = document.getElementById("navHamburger");
  var mobileMenu = document.getElementById("mobileMenu");
  var mobileClose = document.getElementById("mobileClose");
  var progress = document.getElementById("scrollProgress");

  // ---------- Shared ----------
  function closeMobileMenu() {
    if (!mobileMenu || !hamburger) return;
    if (mobileMenu.contains(document.activeElement)) {
      hamburger.focus();
    }
    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    mobileMenu.setAttribute("inert", "");
    hamburger.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  // ---------- Init ----------
  function init() {
    initScrollProgress();
    initNavbar();
    initMobileMenu();
    initHeroSequence();
    initScrollReveal();
    initBackToTop();
    initProcessTimeline();
  }

  // ---------- Scroll progress bar ----------
  function initScrollProgress() {
    if (!progress) return;

    function update() {
      var root = document.documentElement;
      var height = root.scrollHeight - root.clientHeight;
      var pct = height === 0 ? 0 : (root.scrollTop / height) * 100;
      progress.style.transform = "scaleX(" + pct / 100 + ")";
    }

    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  // ---------- Navbar ----------
  function initNavbar() {
    if (!navbar) return;

    // Shrink/grow on scroll
    var ticking = false;
    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          navbar.classList.toggle("scrolled", window.scrollY > 20);
          ticking = false;
        });
        ticking = true;
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    // Smooth scrolling with fixed-navbar offset; ignore sections that do not exist yet
    document.querySelectorAll(".nav-links a, .mobile-links a[href^='#']").forEach(function (link) {
      link.addEventListener("click", function (event) {
        var href = link.getAttribute("href");
        if (!href || href === "#") return;
        var target = document.getElementById(href.slice(1));
        if (!target) return; // section arrives in a later phase
        event.preventDefault();
        var navHeight = navbar.getBoundingClientRect().height;
        var top = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 24;
        window.scrollTo({ top: top, behavior: "smooth" });
        closeMobileMenu();
      });
    });

    // Active link highlighting while scrolling
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.getAttribute("id");
            navLinks.forEach(function (link) {
              link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
            });
          }
        });
      },
      { rootMargin: "-90px 0% -70%", threshold: 0 }
    );

    document.querySelectorAll("section[id]").forEach(function (section) {
      observer.observe(section);
    });
  }

  // ---------- Mobile menu ----------
  function initMobileMenu() {
    if (!hamburger || !mobileMenu || !mobileClose) return;

    function openMenu() {
      mobileMenu.classList.add("is-open");
      mobileMenu.removeAttribute("aria-hidden");
      mobileMenu.removeAttribute("inert");
      hamburger.classList.add("open");
      hamburger.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }

    hamburger.addEventListener("click", openMenu);
    mobileClose.addEventListener("click", closeMobileMenu);

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        closeMobileMenu();
      }
    });
  }

  // ---------- Hero entrance sequence ----------
  function initHeroSequence() {
    // Navbar fade-in on load
    if (navbar) {
      setTimeout(function () {
        navbar.classList.add("is-visible");
      }, 150);
    }

    // Headline reveals line by line upward
    var lines = document.querySelectorAll(".hero-title .line");
    lines.forEach(function (line, index) {
      setTimeout(function () {
        line.classList.add("is-visible");
      }, 300 + index * 200);
    });

    // Subtext, buttons and bottom blocks fade up with stagger
    var followUp = document.querySelectorAll(
      ".hero .eyebrow.reveal, .hero-sub.reveal, .hero-actions.reveal, .hero-stats.reveal"
    );
    var delay = 700 + lines.length * 200;
    followUp.forEach(function (el, index) {
      setTimeout(function () {
        el.classList.add("is-visible");
      }, delay + index * 150);
    });
  }

  // ---------- Scroll reveal ----------
  function initScrollReveal() {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0% -12%" }
    );

    document.querySelectorAll(".reveal").forEach(function (el) {
      observer.observe(el);
    });
  }

  init();

  // ---------- FAQ accordion ----------
  function initFaq() {
    document.querySelectorAll(".faq-question").forEach(function (button) {
      button.addEventListener("click", function () {
        var expanded = button.getAttribute("aria-expanded") === "true";
        var answer = document.getElementById(button.getAttribute("aria-controls"));
        var toggle = button.querySelector(".faq-toggle");

        // Close all other open answers
        document.querySelectorAll(".faq-question[aria-expanded='true']").forEach(function (other) {
          other.setAttribute("aria-expanded", "false");
          var otherToggle = other.querySelector(".faq-toggle");
          if (otherToggle) otherToggle.textContent = "+";
          var otherAnswer = document.getElementById(other.getAttribute("aria-controls"));
          if (otherAnswer) {
            otherAnswer.hidden = true;
            otherAnswer.style.maxHeight = "0";
            otherAnswer.style.padding = "0 26px 0";
          }
        });

        if (!expanded) {
          button.setAttribute("aria-expanded", "true");
          if (toggle) toggle.textContent = "×";
          if (answer) {
            answer.hidden = false;
            answer.style.padding = "0 26px 24px";
            answer.style.maxHeight = answer.scrollHeight + "px";
          }
        }
      });
    });
  }

  // ---------- Contact form ----------
  function initContactForm() {
    var form = document.querySelector(".contact-form-inner");
    var message = document.getElementById("formMessage");
    if (!form || !message) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var submitBtn = form.querySelector('button[type="submit"]');
      var formData = new FormData(form);

      var name = (formData.get("name") || "").trim();
      var email = (formData.get("email") || "").trim();

      if (!name) {
        message.textContent = "Please enter your full name.";
        message.style.color = "#FF4D1A";
        return;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.textContent = "Please enter a valid email address.";
        message.style.color = "#FF4D1A";
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      message.textContent = "";
      message.style.color = "#FFFFFF";

      fetch(form.action, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" }
      })
        .then(function (response) {
          if (response.ok) {
            message.textContent = "Thanks! Your message has been sent.";
            message.style.color = "#FFFFFF";
            form.reset();
          } else {
            return response.json().then(function (data) {
              throw new Error(data.error || "Something went wrong.");
            });
          }
        })
        .catch(function (err) {
          message.textContent = err.message || "Failed to send. Please try again.";
          message.style.color = "#FF4D1A";
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send Message";
        });
    });
  }

  initFaq();
  initContactForm();

  // ---------- Back to top ----------
  function initBackToTop() {
    var backToTop = document.getElementById("backToTop");
    if (!backToTop) return;

    var ticking = false;
    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          backToTop.classList.toggle("is-visible", window.scrollY > 400);
          ticking = false;
        });
        ticking = true;
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ---------- Process timeline ----------
  function initProcessTimeline() {
    var section = document.getElementById("process");
    var lineFill = document.getElementById("timelineLineFill");
    var steps = document.querySelectorAll(".timeline-step");
    if (!section || !lineFill || steps.length === 0) return;

    function updateLineFill() {
      var rect = section.getBoundingClientRect();
      var viewHeight = window.innerHeight;
      var progress = (viewHeight - rect.top) / (viewHeight + rect.height);
      progress = Math.max(0, Math.min(1, progress));
      lineFill.style.transform = "scaleY(" + progress + ")";
    }

    var observer = new IntersectionObserver(
      function (entries) {
        var intersecting = entries.filter(function (entry) {
          return entry.isIntersecting;
        });
        intersecting.sort(function (a, b) {
          var ia = parseInt(a.target.id.split("-")[1], 10);
          var ib = parseInt(b.target.id.split("-")[1], 10);
          return ia - ib;
        });

        steps.forEach(function (step) {
          step.classList.remove("is-active", "is-completed");
        });

        if (intersecting.length > 0) {
          var active = intersecting[intersecting.length - 1];
          var activeIndex = parseInt(active.target.id.split("-")[1], 10);
          active.target.classList.add("is-active");
          steps.forEach(function (step) {
            var idx = parseInt(step.id.split("-")[1], 10);
            if (idx < activeIndex) {
              step.classList.add("is-completed");
            }
          });
        }
      },
      { rootMargin: "-15% 0% -65%", threshold: 0 }
    );

    steps.forEach(function (step) {
      observer.observe(step);
    });

    window.addEventListener("scroll", updateLineFill, { passive: true });
    window.addEventListener("resize", updateLineFill, { passive: true });
    updateLineFill();
  }

})();
