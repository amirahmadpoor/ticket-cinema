import { getHomeMoviesController } from "../features/movie/controllers/movie.controller.js";
import { setOpenAnswerFAQ } from "../shared/components/faq.js";
import submitNewsletter from "../features/newsletter/components/newsletter.js";
import { hideLoading } from "../shared/components/loading.js";

document.addEventListener("DOMContentLoaded", async () => {
    const sliders = document.querySelectorAll(
        ".now-in-cinema__boxes, .top-movie-week__boxes"
    );
    await getHomeMoviesController();

    setOpenAnswerFAQ();
    submitNewsletter();

    hideLoading();

    sliders.forEach((slider) => {
        let isDown = false;
        let startX;
        let scrollLeft;

        slider.addEventListener("mousedown", (e) => {
            isDown = true;
            slider.classList.add("active");

            startX = e.pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
        });

        slider.addEventListener("mouseleave", () => {
            isDown = false;
        });

        slider.addEventListener("mouseup", () => {
            isDown = false;
        });

        slider.addEventListener("mousemove", (e) => {
            if (!isDown) return;

            e.preventDefault();

            const x = e.pageX - slider.offsetLeft;
            const walk = (x - startX) * 1.5; // سرعت حرکت

            slider.scrollLeft = scrollLeft - walk;
        });
    });
});