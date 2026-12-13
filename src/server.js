require('dotenv').config();

const path = require('path');
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const { fetchStudySpots } = require('./spot-service');

const app = express();
const port = process.env.PORT || 3000;
const publicDirectory = path.join(__dirname, '..', 'public');

app.use(express.json({ limit: '50kb' }));
app.use(express.static(publicDirectory));

function getSupabase() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY;
    if (!url || !key) return null;
    return createClient(url, key, { auth: { persistSession: false } });
}

app.get('/api/health', (request, response) => {
    response.json({ status: 'ok', databaseConfigured: Boolean(getSupabase()) });
});

app.get('/api/spots', async (request, response) => {
    const result = await fetchStudySpots();
    response.json(result);
});

app.get('/api/reviews', async (request, response) => {
    const supabase = getSupabase();
    if (!supabase) {
        return response.status(503).json({ error: 'Supabase environment variables are not configured.' });
    }

    const spotId = String(request.query.spotId || '').trim();
    let query = supabase
        .from('reviews')
        .select('id, spot_id, spot_name, reviewer_name, rating, comment, created_at')
        .order('created_at', { ascending: false })
        .limit(100);

    if (spotId) query = query.eq('spot_id', spotId);
    const { data, error } = await query;

    if (error) {
        return response.status(500).json({ error: error.message });
    }

    return response.json({ reviews: data });
});

app.post('/api/reviews', async (request, response) => {
    const supabase = getSupabase();
    if (!supabase) {
        return response.status(503).json({ error: 'Supabase environment variables are not configured.' });
    }

    const review = {
        spot_id: String(request.body.spotId || '').trim(),
        spot_name: String(request.body.spotName || '').trim(),
        reviewer_name: String(request.body.reviewerName || '').trim(),
        rating: Number(request.body.rating),
        comment: String(request.body.comment || '').trim()
    };

    if (!review.spot_id || !review.spot_name || !review.reviewer_name || !review.comment) {
        return response.status(400).json({ error: 'Every review field is required.' });
    }
    if (!Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5) {
        return response.status(400).json({ error: 'Rating must be a whole number from 1 through 5.' });
    }
    if (review.reviewer_name.length > 50 || review.comment.length > 300) {
        return response.status(400).json({ error: 'The name or comment is too long.' });
    }

    const { data, error } = await supabase
        .from('reviews')
        .insert(review)
        .select('id, spot_id, spot_name, reviewer_name, rating, comment, created_at')
        .single();

    if (error) {
        return response.status(500).json({ error: error.message });
    }

    return response.status(201).json({ review: data });
});

app.use('/api', (request, response) => {
    response.status(404).json({ error: 'API endpoint not found.' });
});

app.use((error, request, response, next) => {
    console.error(error);
    response.status(500).json({ error: 'Unexpected server error.' });
});

if (require.main === module) {
    app.listen(port, () => {
        console.log(`Study Spot Finder is running at http://localhost:${port}`);
    });
}

module.exports = app;
