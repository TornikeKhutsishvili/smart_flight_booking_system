import type { IBooking } from "./interfaces/booking.interface";
import type { IFlight } from "./interfaces/fligth.interface";
import { saveHistory, flights, bookingHistory } from "./database";

// ─── DOM selectors with Type Casting ───
const flightSelect = document.querySelector("#flightSelect") as HTMLSelectElement;
const basePriceSpan = document.querySelector("#basePriceSpan") as HTMLSpanElement;
const totalPriceEl = document.querySelector("#totalPrice") as HTMLSpanElement;
const bookBtn = document.querySelector("#bookBtn") as HTMLButtonElement;
const lastBookingEl = document.querySelector("#lastBooking") as HTMLDivElement;
const lastBookingText = document.querySelector("#lastBookingText") as HTMLParagraphElement;
const historyList = document.querySelector("#historyList") as HTMLUListElement;
const historyEmpty = document.querySelector("#historyEmpty") as HTMLDivElement;
const toastEl = document.querySelector("#toast") as HTMLDivElement;

const serviceCheckboxes = document.querySelectorAll<HTMLInputElement>(".service-check");

// ─── Arrow Function with Rest parameter ───
const calculateTotal = ( basePrice: number, ...servicePrices: number[] ): number => {
  return servicePrices.reduce((sum, price) => sum + price, basePrice);
};

// ─── Render history list (for...of) ───
const renderHistoryUI = (): void => {
  historyList.innerHTML = "";
  historyEmpty.style.display = bookingHistory.length === 0 ? "block" : "none";

  for (const booking of bookingHistory) {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="booking-num">#${String(booking.id).padStart(3, "0")}</span>
      <div class="booking-info">
        <div class="booking-dest">✈ ${booking.destination}</div>
        <div class="booking-services">${
          booking.services.length > 0
            ? booking.services.join(" · ")
            : "სერვისების გარეშე"
        }</div>
      </div>
      <span class="booking-price">$${booking.totalPrice}</span>
    `;
    historyList.appendChild(li);
  }
};

// ─── History update with localStorage save ───
const updateHistoryUI = (newBooking: IBooking): void => {
  bookingHistory.push(newBooking);
  saveHistory(bookingHistory); // persist to localStorage
  renderHistoryUI();
};

// ─── Live price update ───
const refreshPrice = (): void => {
  const selectedId = flightSelect.value;
  const flight = flights.find((f: IFlight) => f.id === selectedId);
  if (!flight) return;

  basePriceSpan.textContent = `$${flight.basePrice}`;

  const servicePrices: number[] = [];
  serviceCheckboxes.forEach((cb: HTMLInputElement) => {
    if (cb.checked) {
      servicePrices.push(Number(cb.value));
    }
  });

  const total = calculateTotal(flight.basePrice, ...servicePrices);
  totalPriceEl.textContent = total.toString();
};

// ─── Checkbox visual toggle ───
serviceCheckboxes.forEach((cb: HTMLInputElement) => {
  cb.addEventListener("change", () => {
    cb.closest(".service-item")?.classList.toggle("checked", cb.checked);
    refreshPrice();
  });
});

flightSelect.addEventListener("change", refreshPrice);

// ─── Toast ───
const showToast = (): void => {
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2800);
};

// ─── Book button EventListener ───
bookBtn.addEventListener("click", () => {
  const selectedId = flightSelect.value;

  const flight = flights.find((f: IFlight) => f.id === selectedId);
  if (!flight) return;

  const serviceNames: string[] = [];
  const servicePrices: number[] = [];

  serviceCheckboxes.forEach((cb: HTMLInputElement) => {
    if (cb.checked) {
      servicePrices.push(Number(cb.value));
      serviceNames.push(cb.dataset["name"] ?? "");
    }
  });

  const total = calculateTotal(flight.basePrice, ...servicePrices);

  const newBooking: IBooking = {
    id: bookingHistory.length + 1,
    destination: flight.destination,
    totalPrice: total,
    services: [...serviceNames],
  };

  updateHistoryUI(newBooking);

  lastBookingText.innerHTML = `
    <strong>ID:</strong> #${String(newBooking.id).padStart(3, "0")}<br/>
    <strong>მიმართულება:</strong> ${newBooking.destination}<br/>
    <strong>სერვისები:</strong> ${newBooking.services.length > 0 ? newBooking.services.join(", ") : "—"}<br/>
    <strong>საბოლოო ფასი:</strong> $${newBooking.totalPrice}
  `;
  lastBookingEl.classList.add("visible");

  showToast();

  serviceCheckboxes.forEach((cb: HTMLInputElement) => {
    cb.checked = false;
    cb.closest(".service-item")?.classList.remove("checked");
  });

  refreshPrice();
});

// ─── Init: render saved history + refresh price ───
renderHistoryUI();
refreshPrice();
