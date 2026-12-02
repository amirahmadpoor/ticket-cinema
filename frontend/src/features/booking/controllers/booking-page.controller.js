import initReadInfo  from "../../movie/components/movie-info.js";
import { getCinemaIdFromUrl } from '../../../utils/helpers/getIDCinema.js';
import { getMovieIdFromUrl } from '../../../utils/helpers/getIDMovie.js';
import { getCinemaIdService } from '../../cinema/services/cinema.service.js';
import { getMovieIdService } from '../../movie/services/movie.service.js';
import { getShowTimesIdService } from '../services/showtimes.service.js';
import { getShowTimeId } from '../../../utils/helpers/get-showtimeId.js';
import { mountInfoTicket } from '../components/info-ticket.js';
import { showSeatsController } from './seats.controller.js';

const getInfoMovieCinemaController = async () => {
    mountInfoTicket();

    const [infoMovie, infoCinema, infoShowtime] = await Promise.all([
        getMovieIdService(Number(getMovieIdFromUrl())),
        getCinemaIdService(Number(getCinemaIdFromUrl())),
        getShowTimesIdService(Number(getShowTimeId()))
    ]);

    initReadInfo({
        ...infoMovie,
        ...infoCinema,
        ...infoShowtime,
    });

}

const initSelectSeat = async () => {
    await getInfoMovieCinemaController();
    await showSeatsController();
}

export {
    getInfoMovieCinemaController,
    initSelectSeat
}