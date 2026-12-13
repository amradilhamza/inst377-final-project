let map;
let markersLayer;
let allSpots = [];
let selectedSpot = null;
let activeFilter = 'all';

function initializeMap() {
    map = L.map('map').setView([38.9869, -76.9426], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    markersLayer = L.layerGroup().addTo(map);
}

async function loadSpots() {
    const status = document.getElementById('spots-status');
    try {
        const response = await fetch('/api/spots');
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to load study spots.');
        allSpots = data.spots;
        renderSpots();
        status.textContent = `${allSpots.length} locations loaded from ${data.source}.`;
    } catch (error) {
        status.textContent = error.message;
    }
}

function getVisibleSpots() {
    const search = document.getElementById('spot-search').value.trim().toLowerCase();
    return allSpots.filter((spot) => {
        const matchesFilter = activeFilter === 'all' || spot.category === activeFilter;
        const searchableText = `${spot.name} ${spot.address}`.toLowerCase();
        return matchesFilter && searchableText.includes(search);
    });
}

function renderSpots() {
    const list = document.getElementById('spot-list');
    const visibleSpots = getVisibleSpots();
    list.innerHTML = '';
    markersLayer.clearLayers();

    visibleSpots.forEach((spot) => {
        const marker = L.marker([spot.latitude, spot.longitude])
            .bindPopup(`<strong>${escapeHtml(spot.name)}</strong><br>${escapeHtml(spot.category)}`)
            .addTo(markersLayer);
        marker.on('click', () => selectSpot(spot));

        const card = document.createElement('article');
        card.className = `spot-card${selectedSpot?.id === spot.id ? ' selected' : ''}`;
        card.dataset.spotId = spot.id;

        const title = document.createElement('h3');
        const address = document.createElement('p');
        const category = document.createElement('span');
        title.textContent = spot.name;
        address.textContent = spot.address;
        category.className = 'category-pill';
        category.textContent = spot.category;
        card.append(title, address, category);
        card.addEventListener('click', () => {
            selectSpot(spot);
            map.setView([spot.latitude, spot.longitude], 16);
            marker.openPopup();
        });
        list.appendChild(card);
    });

    if (visibleSpots.length === 0) list.textContent = 'No locations match your search.';
}

function selectSpot(spot) {
    selectedSpot = spot;
    document.getElementById('selected-spot').value = spot.name;
    document.getElementById('selected-spot-id').value = spot.id;
    document.getElementById('reviews-title').textContent = `Reviews for ${spot.name}`;
    renderSpots();
    loadReviews(spot.id);
}

async function loadReviews(spotId = '') {
    const status = document.getElementById('review-status');
    const list = document.getElementById('reviews-list');
    status.textContent = 'Loading reviews...';

    try {
        const query = spotId ? `?spotId=${encodeURIComponent(spotId)}` : '';
        const response = await fetch(`/api/reviews${query}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to load reviews.');
        renderReviews(data.reviews);
        status.textContent = `${data.reviews.length} review${data.reviews.length === 1 ? '' : 's'} loaded.`;
    } catch (error) {
        list.innerHTML = '';
        status.textContent = error.message;
    }
}

function renderReviews(reviews) {
    const list = document.getElementById('reviews-list');
    list.innerHTML = '';
    if (reviews.length === 0) {
        list.textContent = 'No reviews yet. Be the first to add one.';
        return;
    }

    reviews.forEach((review) => {
        const card = document.createElement('article');
        card.className = 'review-card';
        const heading = document.createElement('strong');
        const stars = document.createElement('div');
        const comment = document.createElement('p');
        const meta = document.createElement('div');
        heading.textContent = review.reviewer_name;
        stars.className = 'stars';
        stars.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
        comment.textContent = review.comment;
        meta.className = 'review-meta';
        meta.textContent = new Date(review.created_at).toLocaleDateString();
        card.append(heading, stars, comment, meta);
        list.appendChild(card);
    });
}

async function submitReview(event) {
    event.preventDefault();
    const status = document.getElementById('review-status');
    const form = event.currentTarget;

    if (!selectedSpot) {
        status.textContent = 'Choose a location before submitting a review.';
        return;
    }

    const review = {
        spotId: selectedSpot.id,
        spotName: selectedSpot.name,
        reviewerName: document.getElementById('reviewer-name').value,
        rating: Number(document.getElementById('rating').value),
        comment: document.getElementById('comment').value
    };

    status.textContent = 'Saving your review...';
    try {
        const response = await fetch('/api/reviews', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(review)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to save the review.');
        form.reset();
        document.getElementById('selected-spot').value = selectedSpot.name;
        document.getElementById('selected-spot-id').value = selectedSpot.id;
        status.textContent = 'Review saved successfully.';
        await loadReviews(selectedSpot.id);
    } catch (error) {
        status.textContent = error.message;
    }
}

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

document.addEventListener('DOMContentLoaded', () => {
    initializeMap();
    loadSpots();
    loadReviews();

    document.getElementById('spot-search').addEventListener('input', renderSpots);
    document.querySelectorAll('.filter-button').forEach((button) => {
        button.addEventListener('click', () => {
            activeFilter = button.dataset.filter;
            document.querySelectorAll('.filter-button').forEach((item) => item.classList.remove('active'));
            button.classList.add('active');
            renderSpots();
        });
    });
    document.getElementById('review-form').addEventListener('submit', submitReview);
});
