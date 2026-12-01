import { getMovieIdService } from "../../features/movie/services/movie.service.js";
import initReadInfo from "../../components/movie/movie-info.js";

export async function getInfoIdMovie(id) {
    const infoMovie = await getMovieIdService(id);
    initReadInfo(infoMovie);
}