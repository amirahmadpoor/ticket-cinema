import setFavorites from "../features/movie/components/add-favorites.js";
import { initMoviePageController } from "../features/movie/controllers/movie.controller.js";
import { getReviewsController } from "../features/review/controllers/review.controller.js";
import { setSelectTab } from "../features/review/components/tabs-page-movie.js";
import initBtnTicket from "../features/movie/components/ticket-button.js";
import { hideLoading } from "../shared/components/loading.js";
import { getMovieIdFromUrl } from "../utils/helpers/getIDMovie.js";

window.addEventListener('DOMContentLoaded', async () => {
    const idPage = getMovieIdFromUrl();
    setFavorites();
    await initMoviePageController(idPage);
    await getReviewsController(idPage);
    setSelectTab();
    initBtnTicket(idPage);
    hideLoading();
})