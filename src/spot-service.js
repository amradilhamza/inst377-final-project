const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const USER_AGENT = 'INST377 Study Spot Finder student project';
const CACHE_DURATION = 10 * 60 * 1000;

let cachedResult = null;
let cacheTime = 0;

const fallbackSpots = [
    {
        id: 'fallback-mckeldin',
        name: 'McKeldin Library',
        category: 'library',
        latitude: 38.9859,
        longitude: -76.9451,
        address: '7649 Library Lane, College Park, MD',
        website: 'https://www.lib.umd.edu/visit/libraries/mckeldin'
    },
    {
        id: 'fallback-stem',
        name: 'STEM Library',
        category: 'library',
        latitude: 38.9906,
        longitude: -76.9388,
        address: '4176 Campus Drive, College Park, MD',
        website: 'https://www.lib.umd.edu/visit/libraries/stem'
    },
    {
        id: 'fallback-board-and-brew',
        name: 'The Board and Brew',
        category: 'cafe',
        latitude: 38.9915,
        longitude: -76.9337,
        address: '8150 Baltimore Avenue, College Park, MD',
        website: 'https://theboardandbrew.com/'
    }
];

function normalizeNominatimResult(result, category) {
    const latitude = Number(result.lat);
    const longitude = Number(result.lon);
    const name = String(result.name || result.display_name?.split(',')[0] || '').trim();
    if (!name || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

    return {
        id: `${result.osm_type || 'place'}-${result.osm_id || result.place_id}`,
        name,
        category,
        latitude,
        longitude,
        address: result.display_name || 'Address not listed',
        website: ''
    };
}

function normalizeNominatimResults(results = [], category) {
    const seen = new Set();
    return results
        .map((result) => normalizeNominatimResult(result, category))
        .filter(Boolean)
        .filter((spot) => {
            const key = `${spot.name.toLowerCase()}-${spot.latitude.toFixed(4)}-${spot.longitude.toFixed(4)}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
}

async function searchOpenStreetMap(query, category) {
    const parameters = new URLSearchParams({
        q: query,
        format: 'jsonv2',
        limit: '15',
        addressdetails: '1'
    });
    const response = await fetch(`${NOMINATIM_URL}?${parameters}`, {
        headers: {
            'User-Agent': USER_AGENT,
            'Accept-Language': 'en'
        },
        signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error(`OpenStreetMap returned ${response.status}`);
    return normalizeNominatimResults(await response.json(), category);
}

function wait(milliseconds) {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function fetchStudySpots() {
    if (cachedResult && Date.now() - cacheTime < CACHE_DURATION) return cachedResult;

    try {
        const libraries = await searchOpenStreetMap(
            'library near University of Maryland College Park',
            'library'
        );
        await wait(1100);
        const cafes = await searchOpenStreetMap(
            'cafe near University of Maryland College Park',
            'cafe'
        );
        const spots = [...libraries, ...cafes];
        if (spots.length === 0) throw new Error('OpenStreetMap returned no usable locations');

        cachedResult = { spots, source: 'OpenStreetMap Nominatim' };
        cacheTime = Date.now();
        return cachedResult;
    } catch (error) {
        return { spots: fallbackSpots, source: 'Built in backup data', warning: error.message };
    }
}

module.exports = {
    fetchStudySpots,
    normalizeNominatimResult,
    normalizeNominatimResults
};
