const CODE_ARROW_LEFT = 'ArrowLeft';
const CODE_ARROW_RIGHT = 'ArrowRight';
const CODE_SPACE = 'Space';
const FA_PAUSE = '<i class="fas fa-pause"></i>';
const FA_PLAY = '<i class="fas fa-play"></i>';
const TIMER_INTERVAL = 2000;

const carousel = document.querySelector('#carousel');
const slidesContainer = document.querySelector('#slides-container');
const slides = document.querySelectorAll('.slide');
const indicatorsContainer = document.querySelector('#indicators-container');
const indicators = document.querySelectorAll('.indicator');
const pauseBtn = document.querySelector('#pause-btn');
const prevBtn = document.querySelector('#prev-btn');
const nextBtn = document.querySelector('#next-btn');

const SLIDES_COUNT = slides.length;

let currentSlide = 0;
let isPlaying = true;
let timerId = null;
let swipeStartX = 0;
let swipeEndX = 0;
let isInitialized = false;

const hasCarouselMarkup = () => Boolean(carousel && slidesContainer && SLIDES_COUNT);

const updateActiveClasses = (targetIndex) => {
	slides[currentSlide]?.classList.remove('active');
	indicators[currentSlide]?.classList.remove('active');
	slides[targetIndex]?.classList.add('active');
	indicators[targetIndex]?.classList.add('active');
};

const goToSlide = (index) => {
	if (!hasCarouselMarkup()) {
		return;
	}

	const targetIndex = (index + SLIDES_COUNT) % SLIDES_COUNT;
	updateActiveClasses(targetIndex);
	currentSlide = targetIndex;
};

const nextSlide = () => goToSlide(currentSlide + 1);

const prevSlide = () => goToSlide(currentSlide - 1);

const updatePauseButtonIcon = () => {
	if (!pauseBtn) {
		return;
	}
	pauseBtn.innerHTML = isPlaying ? FA_PAUSE : FA_PLAY;
	pauseBtn.dataset.symbol = isPlaying ? '❚❚' : '▶';
	pauseBtn.setAttribute('aria-label', isPlaying ? 'Pause autoplay' : 'Play autoplay');
};

const pause = () => {
	clearInterval(timerId);
	isPlaying = false;
	updatePauseButtonIcon();
};

const play = () => {
	clearInterval(timerId);
	if (!hasCarouselMarkup()) {
		return;
	}
	isPlaying = true;
	timerId = setInterval(nextSlide, TIMER_INTERVAL);
	updatePauseButtonIcon();
};

const pauseAutoplayOnInteraction = () => {
	if (isPlaying) {
		pause();
	}
};

const pausePlayHandler = () => {
	if (isPlaying) {
		pause();
		return;
	}
	play();
};

const nextHandler = () => {
	pauseAutoplayOnInteraction();
	nextSlide();
};

const prevHandler = () => {
	pauseAutoplayOnInteraction();
	prevSlide();
};

const indicatorClickHandler = (event) => {
	const targetIndicator = event.target.closest('.indicator');
	if (!indicatorsContainer || !targetIndicator || !indicatorsContainer.contains(targetIndicator)) {
		return;
	}
	const slideTo = Number(targetIndicator.dataset.slideTo);
	if (Number.isNaN(slideTo)) {
		return;
	}
	pauseAutoplayOnInteraction();
	goToSlide(slideTo);
};

const keydownHandler = (event) => {
	if (!hasCarouselMarkup()) {
		return;
	}

	switch (event.code) {
		case CODE_ARROW_LEFT:
			pauseAutoplayOnInteraction();
			prevSlide();
			break;
		case CODE_ARROW_RIGHT:
			pauseAutoplayOnInteraction();
			nextSlide();
			break;
		case CODE_SPACE:
			event.preventDefault();
			pausePlayHandler();
			break;
		default:
			break;
	}
};

const getClientX = (event) => {
	if (event.changedTouches && event.changedTouches.length) {
		return event.changedTouches[0].clientX;
	}
	if (event.touches && event.touches.length) {
		return event.touches[0].clientX;
	}
	if (typeof event.clientX === 'number') {
		return event.clientX;
	}
	return 0;
};

const swipeStartHandler = (event) => {
	swipeStartX = getClientX(event);
	swipeEndX = swipeStartX;
};

const swipeEndHandler = (event) => {
	swipeEndX = getClientX(event);
	const swipeDistance = swipeEndX - swipeStartX;
	if (Math.abs(swipeDistance) < 100) {
		return;
	}
	pauseAutoplayOnInteraction();
	if (swipeDistance > 100) {
		prevSlide();
	} else if (swipeDistance < -100) {
		nextSlide();
	}
};

const addEventListeners = () => {
	pauseBtn?.addEventListener('click', pausePlayHandler);
	nextBtn?.addEventListener('click', nextHandler);
	prevBtn?.addEventListener('click', prevHandler);
	indicatorsContainer?.addEventListener('click', indicatorClickHandler);
	document.addEventListener('keydown', keydownHandler);
	slidesContainer?.addEventListener('mousedown', swipeStartHandler);
	slidesContainer?.addEventListener('mouseup', swipeEndHandler);
	slidesContainer?.addEventListener('touchstart', swipeStartHandler, { passive: true });
	slidesContainer?.addEventListener('touchend', swipeEndHandler);
};

const init = () => {
	if (isInitialized || !hasCarouselMarkup()) {
		return;
	}
	isInitialized = true;
	addEventListeners();
	updatePauseButtonIcon();
	play();
};

init();

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', init, { once: true });
}

