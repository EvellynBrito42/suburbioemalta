import { fetchAvailableDatesByRange } from "./supabase.js";
import { getMonthRange, renderCalendar } from "./calendar.js";

// Atualize para o número oficial com DDI/DDD (ex: 5511999999999).
const WHATSAPP_NUMBER = "5521973554461";
const DEFAULT_MESSAGE = "Olá! Quero agendar uma trança.";

const calendarGrid = document.getElementById("calendarGrid");
const monthLabel = document.getElementById("calendarMonth");
const calendarMessage = document.getElementById("calendarMessage");
const prevMonthButton = document.getElementById("prevMonth");
const nextMonthButton = document.getElementById("nextMonth");

const formatDate = (dateISO) => {
  const [year, month, day] = dateISO.split("-");
  return `${day}/${month}/${year}`;
};

const buildWhatsAppLink = (message) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

const updateWhatsAppLinks = (dateISO = null) => {
  const links = document.querySelectorAll(".whatsapp-link");

  links.forEach((link) => {
    const baseMessage = link.dataset.message || DEFAULT_MESSAGE;
    const message = dateISO
      ? `${baseMessage} Data desejada: ${formatDate(dateISO)}.`
      : baseMessage;

    link.href = buildWhatsAppLink(message);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
};

const state = {
  year: new Date().getFullYear(),
  monthIndex: new Date().getMonth(),
};

const loadCalendar = async () => {
  if (!calendarGrid) return;

  calendarMessage.textContent = "Carregando datas...";

  try {
    const { start, end } = getMonthRange(state.year, state.monthIndex);
    const data = await fetchAvailableDatesByRange(start, end);
    const availableDates = data.map((item) => item.date);

    renderCalendar({
      year: state.year,
      monthIndex: state.monthIndex,
      availableDates,
      gridEl: calendarGrid,
      monthLabelEl: monthLabel,
      onDateClick: (dateISO) => {
        const message = `${DEFAULT_MESSAGE} Data desejada: ${formatDate(dateISO)}.`;
        updateWhatsAppLinks(dateISO);
        window.open(buildWhatsAppLink(message), "_blank");
      },
    });

    calendarMessage.textContent = availableDates.length
      ? "Clique em uma data disponível para abrir o WhatsApp."
      : "Sem datas disponíveis neste mês.";
  } catch (error) {
    calendarMessage.textContent =
      "Não foi possível carregar as datas. Verifique o Supabase.";
  }
};

const changeMonth = (offset) => {
  const target = new Date(state.year, state.monthIndex + offset, 1);
  state.year = target.getFullYear();
  state.monthIndex = target.getMonth();
  loadCalendar();
};

prevMonthButton?.addEventListener("click", () => changeMonth(-1));
nextMonthButton?.addEventListener("click", () => changeMonth(1));

updateWhatsAppLinks();
loadCalendar();

const nav = document.querySelector(".nav");
const menuToggle = document.getElementById("menuToggle");
const primaryNav = document.getElementById("primaryNav");

if (nav && menuToggle && primaryNav) {
  const closeMenu = () => {
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}
