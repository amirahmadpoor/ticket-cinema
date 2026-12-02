function createActorCard({ photo_url, name }) {
    return `<a href="#" class="actor">
    <img src="/frontend/${photo_url}" alt="" class="actor__image">
    <span class="actor__name">${name}</span>
    </a>`
}

function initActorsSection({ actors }) {

    const actorsWrapper = document.querySelector('.actors');
    if (!actorsWrapper) return;

    actors.forEach(actor => {
        actorsWrapper.insertAdjacentHTML('beforeend', createActorCard(actor))
    })
}

export {
    initActorsSection
};