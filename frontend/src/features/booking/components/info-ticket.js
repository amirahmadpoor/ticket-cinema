const infoTicketMarkup = `
    <section class="info-ticket">
        <div class="info-movie">
            <h2 class="info-movie__title"></h2>
            <div class="info-movie__time-score">
                <span class="info-movie__time"></span>
                <div class="info-movie__score">
                    <span class="info-movie__score-number"></span>
                    <svg aria-hidden="true"><use href="#icon-star"></use></svg>
                </div>
            </div>
            <div class="info-movie__image">
                <img src="" alt="" class="image-poster">
            </div>
        </div>
        <div class="info-cinema">
            <div class="info-ticket__cinema">
                <span class="cinema-name"></span>
                <a href="#" class="cinema-address"></a>
            </div>
        </div>
        <div class="info-reserve">
            <div class="info-reserve__wrapper">
                <div class="info-date">
                    <div class="date">
                        <span class="date__title">
                            <svg class="icon-calendar" aria-hidden="true"><use href="#icon-calendar"></use></svg>
                            <span>تاریخ</span>
                        </span>
                        <span class="date__info"></span>
                    </div>
                    <div class="time">
                        <span class="time__title">
                            <svg class="icon-clock" aria-hidden="true"><use href="#icon-clock2"></use></svg>
                            <span>ساعت</span>
                        </span>
                        <span class="time__info"></span>
                    </div>
                </div>
            </div>
        </div>
    </section>`;

export const mountInfoTicket = () => {
    const container = document.getElementById("info-ticket-container");
    if (!container) return;

    container.innerHTML = infoTicketMarkup;
};