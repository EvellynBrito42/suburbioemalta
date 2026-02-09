const pad = (value) => String(value).padStart(2, "0");

export function toISODate(year, monthIndex, day) {
  return `${year}-${pad(monthIndex + 1)}-${pad(day)}`;
}

export function getMonthRange(year, monthIndex) {
  const start = toISODate(year, monthIndex, 1);
  const endDate = new Date(year, monthIndex + 1, 0);
  const end = toISODate(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
  return { start, end };
}

export function formatMonthLabel(year, monthIndex) {
  const date = new Date(year, monthIndex, 1);
  return new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(date);
}

export function renderCalendar({
  year,
  monthIndex,
  availableDates,
  gridEl,
  monthLabelEl,
  onDateClick,
}) {
  if (!gridEl) {
    return;
  }

  const today = new Date();
  const todayISO = toISODate(today.getFullYear(), today.getMonth(), today.getDate());

  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  gridEl.innerHTML = "";

  monthLabelEl.textContent = formatMonthLabel(year, monthIndex);

  for (let i = 0; i < firstDay; i += 1) {
    const emptyCell = document.createElement("div");
    emptyCell.className = "calendar__day is-empty";
    gridEl.appendChild(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateISO = toISODate(year, monthIndex, day);
    const isAvailable = availableDates.includes(dateISO);
    const isPast = dateISO < todayISO;

    const cell = document.createElement("div");
    cell.className = "calendar__day";
    cell.textContent = day;

    if (isPast) {
      cell.classList.add("is-past");
    }

    if (isAvailable && !isPast) {
      cell.classList.add("is-available");
      cell.addEventListener("click", () => {
        onDateClick(dateISO);
      });
    }

    gridEl.appendChild(cell);
  }
}
