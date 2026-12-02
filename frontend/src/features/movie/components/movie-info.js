import { convertMinutesToHoursMinutes } from "../../../utils/helpers/convert-time.js";
import { convertDateToPersian } from "../../../utils/helpers/convert-time.js";

const getAssetUrl = (path) => {
  if (!path) return "";
  if (/^(https?:)?\/\//.test(path) || path.startsWith("/")) return path;
  return `/frontend/${path}`;
};

const initReadInfo = (info = {}) => {
  const {
    title,
    movie_title: showtimeTitle,
    poster_url: poster,
    trailer_url: trailer,
    imdb_rating: score,
    duration,
    movie_duration: showtimeDuration,
    description,
    movie_description: showtimeDescription,
    name: nameCinema,
    cinema_name: showtimeCinema,
    address,
    cinema_address: showtimeAddress,
    show_date: showDate,
    show_time: showTime,
  } = info;
  const bgInfo = document.querySelector(".bg-poster-movie");
  const imagePoster = document.querySelector(".image-poster");
  const movieTitle = document.querySelector(".info-movie__title");
  const movieDesc = document.querySelector(".info-movie__desc-text");
  const movieTime = document.querySelector(".info-movie__time");
  const movieScore = document.querySelector(".info-movie__score-number");
  const cinemaName = document.querySelector(".cinema-name");
  const cinemaAddress = document.querySelector(".cinema-address");
  const reservationDate = document.querySelector(".date__info");
  const reservationTime = document.querySelector(".time__info");
  const moviePoster = getAssetUrl(poster || showtimePoster);

  if (bgInfo && moviePoster)
    bgInfo.style.backgroundImage = `url(/frontend/${moviePoster})`;
  if (imagePoster && moviePoster) imagePoster.src = `/frontend/${trailer}`;
  if (imagePoster) imagePoster.alt = title || showtimeTitle || "پوستر فیلم";
  if (movieTitle) movieTitle.textContent = title || showtimeTitle || "";
  if (movieDesc)
    movieDesc.textContent = description || showtimeDescription || "";
  if (movieTime && (duration || showtimeDuration)) {
    movieTime.textContent = convertMinutesToHoursMinutes(
      duration || showtimeDuration,
    );
  }
  if (movieScore) movieScore.textContent = score ?? "";
  if (cinemaName) cinemaName.textContent = nameCinema || showtimeCinema || "";
  if (cinemaAddress)
    cinemaAddress.textContent = address || showtimeAddress || "";
  if (reservationDate && showDate)
    reservationDate.textContent = convertDateToPersian(showDate);
  if (reservationTime && showTime)
    reservationTime.textContent = String(showTime).slice(0, 5);
};

export default initReadInfo;
