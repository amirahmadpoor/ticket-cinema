import { initActorsSection } from "../components/actor-card.js";
import initMovieDescription from "../components/movie-description.js";
import initMovieHero from "../components/movie-hero.js";
import initMovieScore from "../components/movie-score.js";


function renderMoviePage(movie) {
    initMovieHero(movie);
    initMovieDescription(movie);
    initActorsSection(movie);
    initMovieScore(movie);
}

export {
    renderMoviePage
}