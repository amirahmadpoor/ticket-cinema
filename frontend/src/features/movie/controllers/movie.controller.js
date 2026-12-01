import { getAllMoviesService } from "../services/movie.service.js";
import { handleMovieNow, handleMovieTop } from "../components/movie-card.js";
import { getAllCinemaService } from "../../cinema/services/cinema.service.js";
import { initStatistics } from "../../../shared/components/statistics.js";
import { getMovieIdService } from "../services/movie.service.js";
import { getProfileDataUserController } from "../../auth/controllers/auth.controller.js";
import { getTokenUser } from "../../../utils/get-token.js";
import { renderMoviePage } from "../page/movie.page.js";
import { handleToastBox } from "../../../utils/helpers/show-toast.js";

const getAllMoviesController = async () => {
    try {
        const movies = await getAllMoviesService();
        handleMovieNow(movies);
    }
    catch (err) {
        console.error(err);
    }
}


const getHomeMoviesController = async () => {
    try {
        const movies = await getAllMoviesService();
        const cinemas = await getAllCinemaService();

        const moviesNow = movies.filter(movie => movie.rating < 4.5);
        const moviesTop = movies.filter(movie => movie.rating >= 4.5);

        handleMovieNow(moviesNow);
        handleMovieTop(moviesTop);

        initStatistics(movies, cinemas);

    } catch (err) {
        console.error(err);
    }
}


const initMoviePageController = async (id) => {
    try {
        const movie = await getMovieIdService(id);
        renderMoviePage(movie);
    } catch (err) {
        handleMovieTop('ردیافت اطلاعات ناموفق بود');
        console.error(err);
    }
}

export { getAllMoviesController, getHomeMoviesController, initMoviePageController }