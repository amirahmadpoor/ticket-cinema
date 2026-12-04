import { getMovieIdService } from "../../movie/services/movie.service.js";
import { getCinemaIdService } from "../../cinema/services/cinema.service.js";
import { getMovieIdFromUrl } from "../../../utils/helpers/getIDMovie.js";
import { getCinemaIdFromUrl } from "../../../utils/helpers/getIDCinema.js";
import { reservationSeatsController } from "../../booking/controllers/reservation-seats.controller.js";
import { getReservationByIdController } from "../../booking/controllers/reservation.controller.js";
import initReadInfo from "../../movie/components/movie-info.js";
import { getReservationByIdService } from "../../booking/services/reservation.service.js";
import { getShowTimesIdService } from "../../booking/services/showtimes.service.js";
import { mountInfoTicket } from "../../booking/components/info-ticket.js";
import { convertDateToPersian } from "../../../utils/helpers/convert-time.js";
import { handleToastBox } from "../../../utils/helpers/show-toast.js";
import { paymentValidation } from "../../../validation/payment-validation.js";
import { getIdReservation } from "../../../utils/helpers/getIDReservation.js";
import createPayment from "../controllers/payments.controller.js";

const timerExpiresAt = (expiresAt) => {
  const paymentTimer = document.querySelector(".payment__timer span");

  const updateTimer = (expiresAt) => {
    const now = Date.now();
    const remaining = new Date(expiresAt) - now;

    if (remaining <= 0) {
      paymentTimer.textContent = "00:00";
      return;
    }

    const minutes = Math.floor((remaining / (1000 * 60)) % 60);
    const seconds = Math.floor((remaining / 1000) % 60);

    paymentTimer.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  const timer = setInterval(() => {
    if (new Date(expiresAt) <= Date.now()) {
      paymentTimer.textContent = "00:00";
      clearInterval(timer);
    }
    updateTimer(expiresAt);
  }, 1000);
};

const initPaymentsPage = async (reservationId) => {
  mountInfoTicket();
  const btnSubmitPayment = document.querySelector(".payment__submit-btn");
  const seatsNumber = document.querySelector(".payment__seats-number");
  const totalPrice = document.querySelector(".payment__total-price");
  const paymentSummary = document.querySelector(".payment__summary-item");
  const time = document.querySelector(".time__info");
  const date = document.querySelector(".date__info");

  const reservationDetails = await getReservationByIdController(reservationId);
  const reservationSeats = await reservationSeatsController(reservationId);
  const showtimeId = await getReservationByIdService(reservationId);
  const infoShowTime = await getShowTimesIdService(showtimeId.data.showtime_id);

  const movieId = getMovieIdFromUrl();
  const cinemaId = getCinemaIdFromUrl();
  const expiresAt = reservationDetails.data.expires_at;

  const [infoMovie, infoCinema] = await Promise.all([
    getMovieIdService(movieId),
    getCinemaIdService(cinemaId),
  ]);

  initReadInfo({
    ...infoMovie,
    ...infoCinema,
    ...infoShowTime,
  });

  const requests = [reservationDetails, reservationSeats, showtimeId];

  if (requests.some((req) => !req.success)) {
    handleToastBox("خطا در دریافت اطلاعات");
    console.error("Failed to fetch data");
    return;
  }

  totalPrice.innerHTML = `${reservationDetails.data.total_price.toLocaleString("fa-IR")} تومان`;
  seatsNumber.innerHTML = reservationSeats.data
    .map(
      (seat) =>
        `<span>${seat.row_label}${seat.seat_number.toLocaleString("fa-IR")}</span>`,
    )
    .join(", ");
  paymentSummary.innerHTML = `
    <span>قیمت بلیط:</span>
    <span>${infoShowTime.price.toLocaleString("fa-IR")} تومان</span>`;

  time.innerHTML = infoShowTime.show_time.slice(0, 5);

  date.innerHTML = convertDateToPersian(infoShowTime.show_date);

  if (!expiresAt) {
    return;
  }

  timerExpiresAt(expiresAt);

  btnSubmitPayment.addEventListener("click", async (e) => {
    e.preventDefault();

    btnSubmitPayment.disabled = true;

    const isPaymentValid = paymentValidation();

    if (!isPaymentValid) {
      btnSubmitPayment.disabled = false;
      return;
    }

    const response = await createPayment({
      reservation_id: Number(getIdReservation()),
    });

    if (!response?.success) {
      btnSubmitPayment.disabled = false;
      handleToastBox("پرداخت انجام نشد");
      return;
    }

    location.href = `ticket.html?id-movie=${movieId}&id-cinema=${cinemaId}&id-reservation=${reservationId}`;
  });
};

export default initPaymentsPage;
