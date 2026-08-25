/* ==========================================================================
   KAIKEN PET SPA & PELUQUERÍA CANINA - DYNAMIC ENGINE (APP.JS)
   ========================================================================== */

// --- Breed Database ---
const BREED_DATABASE = [
  { name: "Caniche / Poodle (Toy / Enano)", size: "small", weight: 4, hair: "curly", recommended: "corte-osito" },
  { name: "Caniche Gigante", size: "giant", weight: 38, hair: "curly", recommended: "corte-raza" },
  { name: "Yorkshire Terrier", size: "small", weight: 3, hair: "long", recommended: "corte-raza" },
  { name: "Schnauzer (Mini)", size: "small", weight: 6, hair: "wire", recommended: "stripping" },
  { name: "Schnauzer (Mediano/Gigante)", size: "large", weight: 28, hair: "wire", recommended: "stripping" },
  { name: "Golden Retriever", size: "large", weight: 30, hair: "double", recommended: "deslanado" },
  { name: "Labrador Retriever", size: "large", weight: 32, hair: "short", recommended: "bano-spa" },
  { name: "Bichón Maltés", size: "small", weight: 4, hair: "long", recommended: "corte-osito" },
  { name: "Shih Tzu", size: "small", weight: 6, hair: "long", recommended: "corte-osito" },
  { name: "Cocker Spaniel", size: "medium", weight: 14, hair: "long", recommended: "corte-raza" },
  { name: "Pomerania (Lulú)", size: "small", weight: 3, hair: "double", recommended: "deslanado" },
  { name: "Siberian Husky", size: "large", weight: 26, hair: "double", recommended: "deslanado" },
  { name: "Pastor Alemán", size: "large", weight: 34, hair: "double", recommended: "deslanado" },
  { name: "Bulldog Francés / Inglés", size: "medium", weight: 12, hair: "short", recommended: "bano-spa" },
  { name: "Pug / Carlino", size: "small", weight: 7, hair: "short", recommended: "bano-spa" },
  { name: "Beagle", size: "medium", weight: 13, hair: "short", recommended: "bano-spa" },
  { name: "Teckel / Dachshund (Pelo Duro)", size: "small", weight: 6, hair: "wire", recommended: "stripping" },
  { name: "Mestizo / Mezcla (Pequeño)", size: "small", weight: 5, hair: "short", recommended: "bano-spa" },
  { name: "Mestizo / Mezcla (Mediano)", size: "medium", weight: 15, hair: "long", recommended: "corte-raza" },
  { name: "Mestizo / Mezcla (Grande)", size: "large", weight: 28, hair: "double", recommended: "deslanado" },
  { name: "Otro / No especificado", size: "medium", weight: 12, hair: "short", recommended: "bano-spa" }
];

// --- Pricing (Chilean Pesos CLP) & Time Configuration ---
const SIZE_CONFIG = {
  small: { label: "Pequeño (<8 kg)", basePrice: 18000, duration: 60, defaultWeight: 5 },
  medium: { label: "Mediano (8-20 kg)", basePrice: 25000, duration: 75, defaultWeight: 14 },
  large: { label: "Grande (20-35 kg)", basePrice: 32000, duration: 90, defaultWeight: 27 },
  giant: { label: "Gigante (>35 kg)", basePrice: 42000, duration: 120, defaultWeight: 42 }
};

const HAIR_CONFIG = {
  short: { label: "Corto / Liso", extraPrice: 0, extraTime: 0 },
  long: { label: "Largo / Abundante", extraPrice: 3000, extraTime: 15 },
  curly: { label: "Rizado / Afro", extraPrice: 5000, extraTime: 20 },
  double: { label: "Doble Capa / Muda", extraPrice: 6000, extraTime: 25 },
  knots: { label: "Enredado / Con nudos", extraPrice: 8000, extraTime: 30 }
};

const SERVICE_CONFIG = {
  "bano-spa": { name: "Baño Spa & Mantenimiento", priceAdd: 0, timeAdd: 0 },
  "corte-raza": { name: "Corte Completo de Raza", priceAdd: 8000, timeAdd: 20 },
  "corte-osito": { name: "Estilo Osito / Carita Fluffy", priceAdd: 10000, timeAdd: 25 },
  "deslanado": { name: "Deslanado Profundo & Anti-muda", priceAdd: 12000, timeAdd: 30 },
  "stripping": { name: "Stripping Técnico (Pelo Duro)", priceAdd: 15000, timeAdd: 40 }
};

const ADDONS_CONFIG = {
  unas: { name: "Corte y pulido de uñas", price: 4000 },
  oidos: { name: "Limpieza profunda de oídos", price: 3000 },
  argan: { name: "Mascarilla de Hidratación Argán", price: 5000 },
  lazo: { name: "Lazo / Pañuelo de regalo", price: 0 },
  perfume: { name: "Perfume Natural Hipoalergénico", price: 2000 }
};

// Helper: Format CLP Currency
function formatCLP(amount) {
  return '$' + amount.toLocaleString('es-CL');
}

// --- Application State ---
const state = {
  currentStep: 1,
  dogBreed: "Caniche / Poodle (Toy / Enano)",
  dogSize: "small",
  dogWeight: 5,
  hairType: "curly",
  temperament: "Tranquilo",
  selectedService: "corte-osito",
  selectedAddons: ["lazo"],
  bookingDate: "",
  bookingTime: "",
  ownerName: "",
  ownerPhone: "",
  ownerEmail: "",
  dogName: "",
  notes: "",
  calculatedPrice: 0,
  calculatedDuration: 0
};

// --- DOM Initialization ---
document.addEventListener("DOMContentLoaded", () => {
  initBreedSelect();
  initDateInput();
  bindEvents();
  updateCalculation();
  renderStep();
});

// Populate Breed Select
function initBreedSelect() {
  const breedSelect = document.getElementById("breed-select");
  if (!breedSelect) return;

  breedSelect.innerHTML = "";
  BREED_DATABASE.forEach(breed => {
    const opt = document.createElement("option");
    opt.value = breed.name;
    opt.textContent = breed.name;
    breedSelect.appendChild(opt);
  });

  breedSelect.value = state.dogBreed;
}

// Set Minimum Booking Date & Quick Date Chips
function initDateInput() {
  const dateInput = document.getElementById("booking-date");
  if (!dateInput) return;

  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  
  const minDate = `${year}-${month}-${day}`;
  dateInput.min = minDate;
  dateInput.value = minDate;
  state.bookingDate = minDate;

  // Bind Quick Date Chips
  document.querySelectorAll(".date-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".date-chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");

      const offsetDays = parseInt(chip.dataset.offset || "0", 10);
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + offsetDays);

      const y = targetDate.getFullYear();
      const m = String(targetDate.getMonth() + 1).padStart(2, '0');
      const d = String(targetDate.getDate()).padStart(2, '0');
      const formattedStr = `${y}-${m}-${d}`;

      dateInput.value = formattedStr;
      state.bookingDate = formattedStr;
      generateTimeSlots(formattedStr);
      updateCalculation();
    });
  });

  generateTimeSlots(minDate);
}

// Event Bindings
function bindEvents() {
  // Breed Change
  const breedSelect = document.getElementById("breed-select");
  if (breedSelect) {
    breedSelect.addEventListener("change", (e) => {
      state.dogBreed = e.target.value;
      autoSelectBreedDefaults(e.target.value);
      updateCalculation();
    });
  }

  // Weight Range Slider Logic
  const weightSlider = document.getElementById("dog-weight-slider");
  const weightDisplay = document.getElementById("weight-display-val");

  if (weightSlider) {
    weightSlider.addEventListener("input", (e) => {
      const weight = parseInt(e.target.value, 10);
      state.dogWeight = weight;
      if (weightDisplay) weightDisplay.textContent = `${weight} kg`;

      // Map weight to size category automatically
      let sizeCategory = "small";
      if (weight > 35) sizeCategory = "giant";
      else if (weight > 20) sizeCategory = "large";
      else if (weight > 8) sizeCategory = "medium";

      state.dogSize = sizeCategory;

      // Update Radio UI
      document.querySelectorAll('input[name="dog-size"]').forEach(r => {
        const parentCard = r.closest('.option-card');
        if (r.value === sizeCategory) {
          r.checked = true;
          if (parentCard) parentCard.classList.add('selected');
        } else {
          if (parentCard) parentCard.classList.remove('selected');
        }
      });

      updateCalculation();
    });
  }

  // Size Radio Buttons
  document.querySelectorAll('input[name="dog-size"]').forEach(radio => {
    radio.addEventListener("change", (e) => {
      state.dogSize = e.target.value;
      
      // Update UI classes
      document.querySelectorAll('.size-card').forEach(card => {
        card.classList.toggle('selected', card.dataset.size === e.target.value);
      });

      // Update Slider to match default category weight
      const defaultConfig = SIZE_CONFIG[e.target.value];
      if (defaultConfig && weightSlider) {
        weightSlider.value = defaultConfig.defaultWeight;
        state.dogWeight = defaultConfig.defaultWeight;
        if (weightDisplay) weightDisplay.textContent = `${defaultConfig.defaultWeight} kg`;
      }

      updateCalculation();
    });
  });

  // Hair Quality Radio Buttons
  document.querySelectorAll('input[name="hair-type"]').forEach(radio => {
    radio.addEventListener("change", (e) => {
      state.hairType = e.target.value;
      syncOptionCardsUI();
      updateCalculation();
    });
  });

  // Temperament Select
  const tempSelect = document.getElementById("temperament-select");
  if (tempSelect) {
    tempSelect.addEventListener("change", (e) => {
      state.temperament = e.target.value;
      updateCalculation();
    });
  }

  // Service Radio Buttons
  document.querySelectorAll('input[name="service-type"]').forEach(radio => {
    radio.addEventListener("change", (e) => {
      state.selectedService = e.target.value;
      syncOptionCardsUI();
      updateCalculation();
    });
  });

  // Addons Checkboxes
  document.querySelectorAll('input[name="addon-option"]').forEach(cb => {
    cb.addEventListener("change", () => {
      state.selectedAddons = Array.from(document.querySelectorAll('input[name="addon-option"]:checked')).map(c => c.value);
      syncOptionCardsUI();
      updateCalculation();
    });
  });

  // Booking Date Change
  const dateInput = document.getElementById("booking-date");
  if (dateInput) {
    dateInput.addEventListener("change", (e) => {
      state.bookingDate = e.target.value;
      generateTimeSlots(e.target.value);
      updateCalculation();
    });
  }

  // Mobile Menu Toggle
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const navMenu = document.getElementById("nav-links-menu");

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener("click", () => {
      navMenu.classList.toggle("open");
      const icon = mobileToggle.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-bars");
        icon.classList.toggle("fa-xmark");
      }
    });

    // Close menu when clicking nav links
    document.querySelectorAll(".nav-item-link").forEach(link => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        const icon = mobileToggle.querySelector("i");
        if (icon) {
          icon.classList.add("fa-bars");
          icon.classList.remove("fa-xmark");
        }
      });
    });
  }

  // Next / Prev Buttons
  document.getElementById("btn-next-step")?.addEventListener("click", nextStep);
  document.getElementById("btn-prev-step")?.addEventListener("click", prevStep);
  document.getElementById("btn-mobile-next")?.addEventListener("click", () => {
    if (state.currentStep === 4) {
      document.getElementById("booking-form")?.requestSubmit();
    } else {
      nextStep();
    }
  });

  // Form Submit
  document.getElementById("booking-form")?.addEventListener("submit", handleBookingSubmit);

  // Modal Actions
  document.getElementById("btn-close-modal")?.addEventListener("click", closeModal);
  document.getElementById("btn-print-ticket")?.addEventListener("click", () => window.print());
  document.getElementById("btn-new-booking")?.addEventListener("click", () => {
    closeModal();
    state.currentStep = 1;
    renderStep();
  });
}

// Synchronize visual selection classes across cards
function syncOptionCardsUI() {
  document.querySelectorAll('input[name="hair-type"]').forEach(r => {
    const card = r.closest('.option-card');
    if (card) card.classList.toggle('selected', r.checked);
  });

  document.querySelectorAll('input[name="dog-size"]').forEach(r => {
    const card = r.closest('.option-card');
    if (card) card.classList.toggle('selected', r.checked);
  });

  document.querySelectorAll('input[name="service-type"]').forEach(r => {
    const card = r.closest('.service-card');
    if (card) card.classList.toggle('selected', r.checked);
  });

  document.querySelectorAll('input[name="addon-option"]').forEach(cb => {
    const card = cb.closest('.addon-card');
    if (card) card.classList.toggle('selected', cb.checked);
  });
}

// Preset Breed Defaults
function autoSelectBreedDefaults(breedName) {
  const breedObj = BREED_DATABASE.find(b => b.name === breedName);
  if (!breedObj) return;

  state.dogSize = breedObj.size;
  state.dogWeight = breedObj.weight || 5;

  const weightSlider = document.getElementById("dog-weight-slider");
  const weightDisplay = document.getElementById("weight-display-val");

  if (weightSlider) weightSlider.value = state.dogWeight;
  if (weightDisplay) weightDisplay.textContent = `${state.dogWeight} kg`;

  document.querySelectorAll('input[name="dog-size"]').forEach(r => {
    r.checked = (r.value === breedObj.size);
  });

  if (breedObj.hair) {
    const hairKey = breedObj.hair === "wire" ? "long" : breedObj.hair;
    state.hairType = hairKey;
    const hairRadio = document.querySelector(`input[name="hair-type"][value="${hairKey}"]`);
    if (hairRadio) hairRadio.checked = true;
  }

  if (breedObj.recommended && SERVICE_CONFIG[breedObj.recommended]) {
    state.selectedService = breedObj.recommended;
    const serviceRadio = document.querySelector(`input[name="service-type"][value="${breedObj.recommended}"]`);
    if (serviceRadio) serviceRadio.checked = true;
  }

  syncOptionCardsUI();
}

// Calculate Price & Duration Dynamically in CLP
function updateCalculation() {
  syncOptionCardsUI();

  const sizeData = SIZE_CONFIG[state.dogSize] || SIZE_CONFIG.small;
  const hairData = HAIR_CONFIG[state.hairType] || HAIR_CONFIG.short;
  const serviceData = SERVICE_CONFIG[state.selectedService] || SERVICE_CONFIG["bano-spa"];

  let totalPrice = sizeData.basePrice + hairData.extraPrice + serviceData.priceAdd;
  let totalTime = sizeData.duration + hairData.extraTime + serviceData.timeAdd;

  state.selectedAddons.forEach(addonKey => {
    if (ADDONS_CONFIG[addonKey]) {
      totalPrice += ADDONS_CONFIG[addonKey].price;
    }
  });

  state.calculatedPrice = totalPrice;
  state.calculatedDuration = totalTime;

  // Update UI Sidebar Summary in CLP
  document.getElementById("summary-breed").textContent = state.dogBreed;
  document.getElementById("summary-size").textContent = `${sizeData.label} (${state.dogWeight} kg)`;
  document.getElementById("summary-hair").textContent = hairData.label;
  document.getElementById("summary-service").textContent = serviceData.name;
  document.getElementById("summary-price").textContent = `${formatCLP(totalPrice)} CLP`;
  document.getElementById("summary-time").textContent = `${totalTime} min approx.`;

  // Update Mobile Sticky Bottom Bar
  const mobilePrice = document.getElementById("mobile-sticky-price");
  const mobileTime = document.getElementById("mobile-sticky-time");
  if (mobilePrice) mobilePrice.textContent = `${formatCLP(totalPrice)} CLP`;
  if (mobileTime) mobileTime.innerHTML = `<i class="fa-solid fa-clock"></i> ${totalTime} min`;

  // Update Step 4 Final Review Card
  const revDog = document.getElementById("review-dog-title");
  const revService = document.getElementById("review-service-title");
  const revDate = document.getElementById("review-date-val");
  const revTime = document.getElementById("review-time-val");
  const revPrice = document.getElementById("review-price-val");

  if (revDog) revDog.textContent = `${state.dogBreed} (${state.dogWeight} kg)`;
  if (revService) revService.textContent = serviceData.name;
  if (revDate) revDate.textContent = state.bookingDate;
  if (revTime) revTime.textContent = state.bookingTime;
  if (revPrice) revPrice.textContent = `${formatCLP(totalPrice)} CLP`;

  // Render Badges Summary
  const badgesContainer = document.getElementById("summary-badges");
  if (badgesContainer) {
    badgesContainer.innerHTML = "";
    
    state.selectedAddons.forEach(a => {
      if (ADDONS_CONFIG[a]) {
        const badge = document.createElement("span");
        badge.className = "badge-tag";
        badge.textContent = `+ ${ADDONS_CONFIG[a].name}`;
        badgesContainer.appendChild(badge);
      }
    });

    if (state.temperament && state.temperament !== "Tranquilo") {
      const tempBadge = document.createElement("span");
      tempBadge.className = "badge-tag";
      tempBadge.textContent = `Petición: ${state.temperament}`;
      badgesContainer.appendChild(tempBadge);
    }
  }
}

// Generate Available Time Slots (AM / PM Split)
function generateTimeSlots(dateStr) {
  const amContainer = document.getElementById("time-slots-am");
  const pmContainer = document.getElementById("time-slots-pm");
  if (!amContainer || !pmContainer) return;

  amContainer.innerHTML = "";
  pmContainer.innerHTML = "";

  const amSlots = [
    { time: "09:30 AM", available: true },
    { time: "11:00 AM", available: true },
    { time: "12:30 PM", available: false }
  ];

  const pmSlots = [
    { time: "04:00 PM", available: true },
    { time: "05:30 PM", available: true },
    { time: "07:00 PM", available: true }
  ];

  const renderSlotsGroup = (slots, container) => {
    slots.forEach(slot => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `time-slot-btn ${slot.available ? '' : 'disabled'} ${state.bookingTime === slot.time ? 'selected' : ''}`;
      btn.innerHTML = `<i class="fa-solid fa-clock" style="font-size: 0.8rem; margin-right: 0.3rem;"></i> ${slot.time}`;

      if (slot.available) {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".time-slot-btn").forEach(b => b.classList.remove("selected"));
          btn.classList.add("selected");
          state.bookingTime = slot.time;
          updateCalculation();
        });
      } else {
        btn.disabled = true;
      }

      container.appendChild(btn);
    });
  };

  renderSlotsGroup(amSlots, amContainer);
  renderSlotsGroup(pmSlots, pmContainer);

  const allAvailable = [...amSlots, ...pmSlots].filter(s => s.available);
  if (allAvailable.length > 0 && !state.bookingTime) {
    state.bookingTime = allAvailable[0].time;
    const firstBtn = document.querySelector(".time-slot-btn:not(.disabled)");
    if (firstBtn) firstBtn.classList.add("selected");
  }
}

// Step Validation & Navigation
function nextStep() {
  if (validateStep(state.currentStep)) {
    if (state.currentStep < 4) {
      state.currentStep++;
      renderStep();
    }
  }
}

function prevStep() {
  if (state.currentStep > 1) {
    state.currentStep--;
    renderStep();
  }
}

function validateStep(step) {
  if (step === 1) {
    if (!state.dogBreed || !state.dogSize || !state.hairType) {
      alert("Por favor selecciona todos los datos de tu perro (raza, tamaño y tipo de pelo).");
      return false;
    }
  } else if (step === 3) {
    if (!state.bookingDate || !state.bookingTime) {
      alert("Por favor selecciona una fecha y horario para la cita.");
      return false;
    }
  }
  return true;
}

function renderStep() {
  for (let i = 1; i <= 4; i++) {
    const stepEl = document.getElementById(`step-content-${i}`);
    if (stepEl) {
      stepEl.classList.toggle("active", i === state.currentStep);
    }

    const indicator = document.getElementById(`step-indicator-${i}`);
    if (indicator) {
      indicator.classList.toggle("active", i === state.currentStep);
      indicator.classList.toggle("completed", i < state.currentStep);
    }
  }

  const prevBtn = document.getElementById("btn-prev-step");
  const nextBtn = document.getElementById("btn-next-step");
  const submitBtn = document.getElementById("btn-submit-booking");
  const mobileNextBtn = document.getElementById("btn-mobile-next");

  if (prevBtn) prevBtn.style.visibility = state.currentStep === 1 ? "hidden" : "visible";

  if (state.currentStep === 4) {
    if (nextBtn) nextBtn.style.display = "none";
    if (submitBtn) submitBtn.style.display = "inline-flex";
    if (mobileNextBtn) mobileNextBtn.innerHTML = `<i class="fa-solid fa-check"></i> Reservar`;
  } else {
    if (nextBtn) nextBtn.style.display = "inline-flex";
    if (submitBtn) submitBtn.style.display = "none";
    if (mobileNextBtn) mobileNextBtn.innerHTML = `Siguiente <i class="fa-solid fa-arrow-right"></i>`;
  }

  const selectorEl = document.getElementById("selector-corte");
  if (selectorEl) {
    selectorEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// Handle Submission & Ticket Pass Display in CLP
function handleBookingSubmit(e) {
  e.preventDefault();

  state.ownerName = document.getElementById("owner-name")?.value.trim() || "";
  state.ownerPhone = document.getElementById("owner-phone")?.value.trim() || "";
  state.ownerEmail = document.getElementById("owner-email")?.value.trim() || "";
  state.dogName = document.getElementById("dog-name")?.value.trim() || "Su Perrito";
  state.notes = document.getElementById("owner-notes")?.value.trim() || "";

  if (!state.ownerName || !state.ownerPhone) {
    alert("Por favor ingresa tu nombre y un teléfono de contacto.");
    return;
  }

  const randomCode = `KAI-${Math.floor(10000 + Math.random() * 90000)}`;

  document.getElementById("ticket-code").textContent = randomCode;
  document.getElementById("ticket-dog-name").textContent = `${state.dogName} (${state.dogBreed} - ${state.dogWeight}kg)`;
  document.getElementById("ticket-owner").textContent = `${state.ownerName} (${state.ownerPhone})`;
  document.getElementById("ticket-service").textContent = SERVICE_CONFIG[state.selectedService]?.name || "Servicio Spa";
  document.getElementById("ticket-datetime").textContent = `${state.bookingDate} a las ${state.bookingTime}`;
  document.getElementById("ticket-duration").textContent = `${state.calculatedDuration} minutos approx.`;
  document.getElementById("ticket-price").textContent = `${formatCLP(state.calculatedPrice)} CLP`;

  const waMsg = `¡Hola Kaiken Spa! Quisiera confirmar mi cita código ${randomCode} para mi perro ${state.dogName} el ${state.bookingDate} a las ${state.bookingTime}. Servicio: ${SERVICE_CONFIG[state.selectedService]?.name}. Total estimado: ${formatCLP(state.calculatedPrice)} CLP.`;
  const waBtn = document.getElementById("btn-whatsapp-confirm");
  if (waBtn) {
    waBtn.href = `https://wa.me/56900000000?text=${encodeURIComponent(waMsg)}`;
  }

  const modal = document.getElementById("ticket-modal-overlay");
  if (modal) modal.classList.add("active");
}

function closeModal() {
  const modal = document.getElementById("ticket-modal-overlay");
  if (modal) modal.classList.remove("active");
}
