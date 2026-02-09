import {
  signIn,
  signOut,
  getSession,
  upsertDate,
  removeDate,
  fetchDatesByRange,
} from "./supabase.js";

const loginSection = document.getElementById("loginSection");
const adminSection = document.getElementById("adminSection");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const logoutButton = document.getElementById("logoutButton");
const statusForm = document.getElementById("statusForm");
const statusMessage = document.getElementById("statusMessage");
const removeForm = document.getElementById("removeForm");
const removeMessage = document.getElementById("removeMessage");
const datesList = document.getElementById("datesList");
const statusDate = document.getElementById("statusDate");
const statusSelect = document.getElementById("statusSelect");
const removeDateInput = document.getElementById("removeDate");

const pad = (value) => String(value).padStart(2, "0");
const toISO = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const showMessage = (element, text, isError = false) => {
  if (!element) return;
  element.textContent = text;
  element.style.color = isError ? "#9b3b2f" : "";
};

const toggleAdmin = (isLoggedIn) => {
  if (isLoggedIn) {
    loginSection.classList.add("hidden");
    adminSection.classList.remove("hidden");
  } else {
    loginSection.classList.remove("hidden");
    adminSection.classList.add("hidden");
  }
};

const renderDatesList = (items) => {
  datesList.innerHTML = "";

  if (!items.length) {
    datesList.innerHTML = "<p>Nenhuma data cadastrada nos próximos dias.</p>";
    return;
  }

  items.forEach((item) => {
    const wrapper = document.createElement("div");
    wrapper.className = "dates-item";
    wrapper.dataset.date = item.date;
    wrapper.dataset.status = item.status;

    wrapper.innerHTML = `
      <span>${item.date.split("-").reverse().join("/")}</span>
      <small>${item.status === "available" ? "Disponível" : "Bloqueada"}</small>
    `;

    wrapper.addEventListener("click", () => {
      statusDate.value = item.date;
      statusSelect.value = item.status;
      removeDateInput.value = item.date;
      showMessage(statusMessage, "Data preenchida para edição.");
    });

    datesList.appendChild(wrapper);
  });
};

const loadDates = async () => {
  const today = new Date();
  const future = new Date();
  future.setDate(today.getDate() + 90);

  try {
    const items = await fetchDatesByRange(toISO(today), toISO(future));
    renderDatesList(items);
  } catch (error) {
    datesList.innerHTML = "<p>Erro ao carregar datas. Verifique o Supabase.</p>";
  }
};

const init = async () => {
  try {
    const session = await getSession();
    toggleAdmin(!!session);
    if (session) {
      await loadDates();
    }
  } catch (error) {
    showMessage(loginMessage, "Configure seu Supabase antes de entrar.", true);
  }
};

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage(loginMessage, "Entrando...");

  try {
    await signIn(loginEmail.value, loginPassword.value);
    showMessage(loginMessage, "");
    toggleAdmin(true);
    await loadDates();
  } catch (error) {
    showMessage(loginMessage, "Email ou senha inválidos.", true);
  }
});

logoutButton.addEventListener("click", async () => {
  await signOut();
  toggleAdmin(false);
});

statusForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage(statusMessage, "Salvando...");

  try {
    await upsertDate(statusDate.value, statusSelect.value);
    showMessage(statusMessage, "Data salva com sucesso!");
    await loadDates();
  } catch (error) {
    showMessage(statusMessage, "Erro ao salvar data.", true);
  }
});

removeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage(removeMessage, "Removendo...");

  try {
    await removeDate(removeDateInput.value);
    showMessage(removeMessage, "Data removida!");
    await loadDates();
  } catch (error) {
    showMessage(removeMessage, "Erro ao remover data.", true);
  }
});

init();
