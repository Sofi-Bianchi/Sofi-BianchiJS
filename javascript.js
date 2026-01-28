document.addEventListener("DOMContentLoaded", () => {
  initFooter();
  initCart();
  initCookies();
  initGallery ();
  initNewsletterModal();
});


function initFooter() {
  const yearEl = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/*Carrello*/

function initCart() {
  const STORAGE_KEY = "shaka_cart";
  const money = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });

  function el(id) { return document.getElementById(id); }

  function loadCart() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }

function parsePrice(raw) {
  const cleaned = String(raw ?? "")
    .trim()
    .replace(/[^\d,.-]/g, "") 
    .replace(",", ".");       
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

  function cartCount(cart) {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function cartTotal(cart) {
    return cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  }

  function openCart() {
    const drawer = el("cartDrawer");
    const overlay = el("cartOverlay");
    if (!drawer || !overlay) return;

    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    overlay.hidden = false;
  }

  function closeCart() {
    const drawer = el("cartDrawer");
    const overlay = el("cartOverlay");
    if (!drawer || !overlay) return;

    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
  }

  function render() {
    const cart = loadCart();

    const badge = el("cartBadge");
    const cartItemsEl = el("cartItems");
    const cartEmptyEl = el("cartEmpty");
    const cartTotalEl = el("cartTotal");

    if (badge) {
      const count = cartCount(cart);
      badge.textContent = count;
      badge.style.display = count > 0 ? "grid" : "none";
    }

    if (cartTotalEl) {
      cartTotalEl.textContent = money.format(cartTotal(cart));
    }

    if (!cartItemsEl || !cartEmptyEl) return;

    cartItemsEl.querySelectorAll(".cart-item").forEach((row) => row.remove());

    if (cart.length === 0) {
      cartEmptyEl.style.display = "block";
      return;
    }
    cartEmptyEl.style.display = "none";

    cart.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <img src="${item.img}" alt="${item.name}">
        <div>
          <h4>${item.name}</h4>
          <p>${money.format(item.price)}</p>
        </div>
        <div class="qty">
          <button type="button" class="qty-button" data-action="dec" data-index="${index}" aria-label="Decrease quantity">−</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-button" data-action="inc" data-index="${index}" aria-label="Increase quantity">+</button>
        </div>
      `;
      cartItemsEl.appendChild(row);
    });
  }

  function addToCart({ name, price, img }) {
    const cart = loadCart();

    const found = cart.find((p) => p.name === name);
    if (found) found.qty += 1;
    else cart.push({ name, price: parsePrice(price), img, qty: 1 });


    saveCart(cart);
    render();
    openCart();
  }

  document.addEventListener("click", (e) => {
    const open = e.target.closest("#openCart");
    if (open) {
      e.preventDefault();
      openCart();
      return;
    }

    const close = e.target.closest("#closeCart");
    if (close) {
      closeCart();
      return;
    }

    if (e.target.id === "cartOverlay") {
      closeCart();
      return;
    }

    const addBtn = e.target.closest(".add-to-cart");
  if (addBtn) {
  if (addBtn.disabled) return;       
  flyToCart(addBtn);                 
  addToCart({
    name: addBtn.dataset.name,
    price: addBtn.dataset.price,
    img: addBtn.dataset.img,
  });
  return;
}


    const qtybutton = e.target.closest(".qty-button");
    if (qtybutton) {
      const cart = loadCart();
      const i = Number(qtybutton.dataset.index);
      const action = qtybutton.dataset.action;

      if (!cart[i]) return;

      if (action === "inc") cart[i].qty += 1;
      if (action === "dec") cart[i].qty -= 1;

      if (cart[i].qty <= 0) cart.splice(i, 1);

      saveCart(cart);
      render();
      return;
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCart();
  });

  render();
}

function flyToCart(fromBtn) {
  const cartIcon = document.querySelector("#openCart"); 
  if (!cartIcon) return;

  
  const card = fromBtn.closest(".product-card");
  const img = card?.querySelector(".product-img");
  if (!img) return;

  const imgRect = img.getBoundingClientRect();
  const cartRect = cartIcon.getBoundingClientRect();

  const clone = img.cloneNode(true);
  clone.classList.add("fly-img");

  
  clone.style.left = imgRect.left + "px";
  clone.style.top = imgRect.top + "px";
  clone.style.width = imgRect.width + "px";
  clone.style.height = imgRect.height + "px";
  clone.style.opacity = "1";

  document.body.appendChild(clone);

  
  clone.getBoundingClientRect();

 
  const targetX = cartRect.left + cartRect.width / 2;
  const targetY = cartRect.top + cartRect.height / 2;

  const startX = imgRect.left + imgRect.width / 2;
  const startY = imgRect.top + imgRect.height / 2;

  const dx = targetX - startX;
  const dy = targetY - startY;

  clone.style.transform = `translate(${dx}px, ${dy}px) scale(0.2)`;
  clone.style.opacity = "0.2";

  clone.addEventListener("transitionend", () => clone.remove(), { once: true });
}

/*Banner Cookie*/

function initCookies() {
  const STORAGE_KEY = "cookie_consent_v1";

  const banner = document.getElementById("cookie-banner"); 
  const modal = document.getElementById("cookie-modal"); 

  if (!modal && !banner) return;

  const buttonAccept = document.getElementById("cookie-accept");
  const buttonReject = document.getElementById("cookie-reject");
  const buttonCustomize = document.getElementById("cookie-customize");

  const buttonCloseModal = document.getElementById("cookie-modal-close");
  const buttonSave = document.getElementById("cookie-save");
  const buttonAcceptFromModal = document.getElementById("cookie-accept-from-modal");

  const toggleAnalytics = document.getElementById("cookie-analytics");
  const toggleMarketing = document.getElementById("cookie-marketing");

  const readConsent = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); }
    catch { return null; }
  };

  const writeConsent = (consent) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
  };

  const showBanner = () => {
    if (!banner) return;
    setTimeout(() => banner.classList.add("show"), 150);
  };

  const hideBanner = () => {
    if (!banner) return;
    banner.classList.remove("show");
  };

  const openModal = () => {
    if (!modal) return;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove("open");
    document.body.style.overflow = "";
  };

  const applyConsent = (consent) => {
  };

  const existing = readConsent();
  if (!existing) showBanner();
  else applyConsent(existing);

  buttonAccept?.addEventListener("click", () => {
    const consent = { necessary: true, analytics: true, marketing: true, timestamp: Date.now() };
    writeConsent(consent);
    applyConsent(consent);
    hideBanner();
  });

  buttonReject?.addEventListener("click", () => {
    const consent = { necessary: true, analytics: false, marketing: false, timestamp: Date.now() };
    writeConsent(consent);
    applyConsent(consent);
    hideBanner();
  });

  buttonCustomize?.addEventListener("click", () => {
    const current = readConsent();
    if (toggleAnalytics) toggleAnalytics.checked = !!current?.analytics;
    if (toggleMarketing) toggleMarketing.checked = !!current?.marketing;
    openModal();
  });

  buttonCloseModal?.addEventListener("click", closeModal);

  modal?.addEventListener("click", (e) => {
    if (e.target?.dataset?.close === "true") closeModal();
  });

  buttonSave?.addEventListener("click", () => {
    const consent = {
      necessary: true,
      analytics: !!toggleAnalytics?.checked,
      marketing: !!toggleMarketing?.checked,
      timestamp: Date.now()
    };
    writeConsent(consent);
    applyConsent(consent);
    closeModal();
    hideBanner();
  });

  buttonAcceptFromModal?.addEventListener("click", () => {
    if (toggleAnalytics) toggleAnalytics.checked = true;
    if (toggleMarketing) toggleMarketing.checked = true;

    const consent = { necessary: true, analytics: true, marketing: true, timestamp: Date.now() };
    writeConsent(consent);
    applyConsent(consent);
    closeModal();
    hideBanner();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal?.classList.contains("open")) closeModal();
  });

  document.getElementById("open-cookie-settings")?.addEventListener("click", (e) => {
    e.preventDefault();

    const current = readConsent();
    if (toggleAnalytics) toggleAnalytics.checked = !!current?.analytics;
    if (toggleMarketing) toggleMarketing.checked = !!current?.marketing;

    openModal();
  });
}

/*Gallery*/
function initGallery() {
  const slider = document.querySelector(".gallery-slider");
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll(".gallery-slide"));
  if (slides.length === 0) return;
  const prevbutton = slider.querySelector(".gallery-button.prev");
  const nextbutton = slider.querySelector(".gallery-button.next");
  console.log("initGallery OK", { slides: slides.length, prev: !!prevbutton, next: !!nextbutton });

  let i = slides.findIndex(s => s.classList.contains("is-active"));
  if (i < 0) i = 0;

  const AUTOPLAY_MS = 3500;
  let timer = null;

  function show(index) {
    slides[i].classList.remove("is-active");
    i = (index + slides.length) % slides.length;
    slides[i].classList.add("is-active");
  }

  function next() { show(i + 1); }
  function prev() { show(i - 1); }

  function start() {
    stop();
    timer = setInterval(next, AUTOPLAY_MS);
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

if (prevbutton) {
  prevbutton.addEventListener("click", () => {
    prev();
    start();
  });
}

if (nextbutton) {
  nextbutton.addEventListener("click", () => {
    next();
    start();
  });
}

  slider.addEventListener("mouseenter", stop);
  slider.addEventListener("mouseleave", start);

  slider.tabIndex = 0; 
  slider.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { prev(); start(); }
    if (e.key === "ArrowRight") { next(); start(); }
  });

  start();
}

/*Newsletter*/
function initNewsletterModal(){
  const openBtn = document.getElementById("openNewsletter");
  const overlay = document.getElementById("nlOverlay");
  const modal = document.getElementById("nlModal");
  const closeBtn = document.getElementById("nlClose");
  const form = document.getElementById("nlForm");
  const msg = document.getElementById("nlMsg");

  if (!openBtn || !overlay || !modal) return;

  const first = document.getElementById("nlFirst");
  const last = document.getElementById("nlLast");
  const email = document.getElementById("nlEmail");
  const privacy = document.getElementById("nlPrivacy");
  const marketing = document.getElementById("nlMarketing");
  const third = document.getElementById("nlThird");

  function open(){
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    msg.textContent = "";
    setTimeout(() => first?.focus(), 50);
  }

  function close(){
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
    document.body.style.overflow = "";
  }

  openBtn.addEventListener("click", (e) => {
    e.preventDefault();
    open();
  });

  closeBtn?.addEventListener("click", close);
  overlay.addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) close();
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!first.value.trim() || !last.value.trim() || !email.value.trim()){
      msg.textContent = "Please fill in all fields.";
      return;
    }
    if (!email.value.includes("@")){
      msg.textContent = "Please enter a valid email address.";
      return;
    }
    if (!privacy.checked){
      msg.textContent = "You must accept the Privacy Policy to subscribe.";
      return;
    }

    localStorage.setItem("newsletter_signup_demo", JSON.stringify({
      firstName: first.value.trim(),
      lastName: last.value.trim(),
      email: email.value.trim(),
      consent: {
        privacy: true,
        marketing: !!marketing?.checked,
        thirdParties: !!third?.checked
      },
      timestamp: Date.now()
    }));

    msg.textContent = "✅ You’re subscribed! Check your inbox soon.";
    form.reset();
    setTimeout(close, 1100);
  });
}

