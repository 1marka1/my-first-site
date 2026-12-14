"use strict";

const MOBILE_BREAKPOINT = 900; // совпадает с @media (max-width: 900px) в style.css

// 1. Меню: на десктопе обычная навигация, на мобильном — бургер
function initMenu() {
  const button = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  if (!button || !menu) return;

  const setMenu = (isOpen) => {
    menu.classList.toggle("is-open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    button.setAttribute("aria-expanded", String(isOpen));
    button.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
    button.textContent = isOpen ? "✕" : "☰";
  };

  button.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > MOBILE_BREAKPOINT) setMenu(false);
  });
}

// 2. Табы: всегда активна ровно одна вкладка и одна панель
function initTabs() {
  document.querySelectorAll("[data-tabs]").forEach((tabsBlock) => {
    const tabs = tabsBlock.querySelectorAll("[data-tab]");
    const panels = tabsBlock.querySelectorAll("[data-panel]");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;

        tabs.forEach((item) => {
          const isActive = item === tab;
          item.classList.toggle("is-active", isActive);
          item.setAttribute("aria-selected", String(isActive));
        });

        panels.forEach((panel) => {
          panel.hidden = panel.dataset.panel !== target;
        });
      });
    });
  });
}

// 3. Аккордеон (FAQ): одновременно открыт только один ответ
function initAccordion() {
  document.querySelectorAll("[data-accordion]").forEach((accordion) => {
    const buttons = accordion.querySelectorAll("[data-accordion-button]");

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const item = button.closest(".accordion-item");
        const content = item.querySelector("[data-accordion-content]");
        const willOpen = button.getAttribute("aria-expanded") !== "true";

        buttons.forEach((otherButton) => {
          const otherItem = otherButton.closest(".accordion-item");
          otherButton.setAttribute("aria-expanded", "false");
          otherItem.classList.remove("is-open");
          otherItem.querySelector("[data-accordion-content]").hidden = true;
        });

        if (willOpen) {
          button.setAttribute("aria-expanded", "true");
          item.classList.add("is-open");
          content.hidden = false;
        }
      });
    });
  });
}

// 4. Слайдер: пункты списка 01/02/03, стрелки и свайп
function initSlider() {
  document.querySelectorAll("[data-slider]").forEach((block) => {
    const slides = block.querySelectorAll("[data-slide]");
    const goButtons = block.querySelectorAll("[data-slider-go]");
    const prevButton = block.querySelector("[data-slider-prev]");
    const nextButton = block.querySelector("[data-slider-next]");
    const counter = block.querySelector("[data-slider-counter]");
    if (slides.length === 0) return;
    let currentIndex = 0;

    const showSlide = (index) => {
      currentIndex = (index + slides.length) % slides.length;

      slides.forEach((slide, slideIndex) => {
        slide.hidden = slideIndex !== currentIndex;
      });

      goButtons.forEach((button) => {
        const isActive = Number(button.dataset.sliderGo) === currentIndex;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });

      if (counter) counter.textContent = `${currentIndex + 1} / ${slides.length}`;
    };

    goButtons.forEach((button) => {
      button.addEventListener("click", () => showSlide(Number(button.dataset.sliderGo)));
    });
    prevButton?.addEventListener("click", () => showSlide(currentIndex - 1));
    nextButton?.addEventListener("click", () => showSlide(currentIndex + 1));

    // свайп на сенсорных экранах
    const slider = block.querySelector(".slider");
    let startX = 0;
    slider?.addEventListener("touchstart", (event) => {
      startX = event.changedTouches[0].clientX;
    }, { passive: true });
    slider?.addEventListener("touchend", (event) => {
      const diff = event.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 40) showSlide(currentIndex + (diff < 0 ? 1 : -1));
    }, { passive: true });

    showSlide(0);
  });
}

// 5. Модальное окно: карточка NFT
function initModal() {
  const modal = document.querySelector("[data-modal]");
  const openButtons = document.querySelectorAll("[data-modal-open]");
  const closeButton = document.querySelector("[data-modal-close]");
  if (!modal || !closeButton) return;

  const fill = (selector, setter) => {
    const element = modal.querySelector(selector);
    if (element) setter(element);
  };

  let lastFocusedElement = null;

  openButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".nft-card");
      lastFocusedElement = button;

      if (card) {
        const { title, id, image, author, authorImg, price } = card.dataset;
        fill("[data-modal-image]", (el) => { el.src = image; el.alt = title; });
        fill("[data-modal-title]", (el) => { el.textContent = title; });
        fill("[data-modal-id]", (el) => { el.textContent = `ID ${id}`; });
        fill("[data-modal-author]", (el) => { el.textContent = author; });
        fill("[data-modal-author-img]", (el) => { el.src = authorImg; });
        fill("[data-modal-price]", (el) => { el.textContent = price; });
      }

      modal.showModal();
      document.body.classList.add("modal-open");
    });
  });

  const closeModal = () => modal.close();

  closeButton.addEventListener("click", closeModal);

  // клик по затемнению
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  // срабатывает при любом закрытии: крестик, затемнение, Esc
  modal.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    lastFocusedElement?.focus();
  });
}

// 6. Уведомление о cookie
function initCookie() {
  const banner = document.querySelector("[data-cookie]");
  const acceptButton = document.querySelector("[data-cookie-accept]");
  if (!banner || !acceptButton) return;

  const STORAGE_KEY = "codx-cookie-accepted";
  let accepted = false;
  try {
    accepted = localStorage.getItem(STORAGE_KEY) === "yes";
  } catch (error) {
    accepted = false; // хранилище недоступно — просто показываем уведомление
  }

  if (!accepted) banner.hidden = false;

  acceptButton.addEventListener("click", () => {
    banner.hidden = true;
    try {
      localStorage.setItem(STORAGE_KEY, "yes");
    } catch (error) {
      // ничего страшного: уведомление появится снова при следующем визите
    }
  });
}

// 7. Форма подписки: проверка email
function initForm() {
  const form = document.querySelector("[data-form]");
  if (!form) return;

  const input = form.elements.email;
  const errorMessage = form.querySelector("[data-form-error]");
  const successMessage = form.querySelector("[data-form-success]");
  if (!input || !errorMessage || !successMessage) return;

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const resetState = () => {
    input.classList.remove("is-error", "is-success");
    input.removeAttribute("aria-invalid");
    errorMessage.hidden = true;
    successMessage.hidden = true;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    resetState();

    const email = input.value.trim();

    if (!email) {
      errorMessage.textContent = "Введите email";
    } else if (!EMAIL_PATTERN.test(email)) {
      errorMessage.textContent = "Введите корректный email";
    } else {
      input.classList.add("is-success");
      successMessage.hidden = false;
      form.reset();
      return;
    }

    input.classList.add("is-error");
    input.setAttribute("aria-invalid", "true");
    errorMessage.hidden = false;
    input.focus();
  });

  input.addEventListener("input", resetState);
}

initMenu();
initTabs();
initAccordion();
initSlider();
initModal();
initCookie();
initForm();
