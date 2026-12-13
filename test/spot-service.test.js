const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeNominatimResult, normalizeNominatimResults } = require('../src/spot-service');

test('normalizes a named cafe from OpenStreetMap', () => {
    const spot = normalizeNominatimResult({
        osm_type: 'node',
        osm_id: 10,
        lat: '38.99',
        lon: '-76.94',
        name: 'Test Cafe',
        display_name: 'Test Cafe, Campus Drive, College Park, Maryland'
    }, 'cafe');
    assert.equal(spot.id, 'node-10');
    assert.equal(spot.name, 'Test Cafe');
    assert.equal(spot.category, 'cafe');
});

test('removes unusable and duplicate OpenStreetMap entries', () => {
    const elements = [
        { osm_type: 'node', osm_id: 1, lat: '1', lon: '1', name: 'Main Library' },
        { osm_type: 'node', osm_id: 2, lat: '1', lon: '1', name: 'Main Library' },
        { osm_type: 'node', osm_id: 3, lat: 'missing', lon: '1', name: 'Broken Location' }
    ];
    assert.equal(normalizeNominatimResults(elements, 'library').length, 1);
});
