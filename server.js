require('dotenv').config();
const express = require('express');
const { createClient } = require('redis');
const { fetchArticlesFromDB, articles } = require('./dummyData');

const app = express();
app.use(express.json());
app.use(express.static('public'));
const redisClient = createClient({
    url: process.env.REDIS_URL 
});
redisClient.on('error', (err) => console.log('Redis Client Error', err));

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
    await redisClient.connect();
    console.log('Server running on port 3000');
    console.log('Connected to Redis!');
});

// Cache (Strings/JSON)
app.get('/api/feed', async (req, res) => {
    try {
        const cachedFeed = await redisClient.get('main_feed');

        if (cachedFeed) {
            console.log("Serving from Cache!");
            return res.json(JSON.parse(cachedFeed));
        }
        console.log("Cache miss! Fetching from DB...");
        const data = await fetchArticlesFromDB();
        await redisClient.setEx('main_feed', 60, JSON.stringify(data));
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// View Tracker & Leaderboard
app.post('/api/view/:id', async (req, res) => {
    const articleId = req.params.id;
    const exists = articles.find(a => a.id === articleId);
    if (!exists) return res.status(404).json({ error: "Article not found" });

    try {
        const totalViews = await redisClient.incr(`views:article_${articleId}`);
        await redisClient.zIncrBy('trending_articles', 1, `article_${articleId}`);
        res.json({ 
            message: "View recorded!", 
            articleId, 
            totalViews 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
//Real-Time Leaderboard
app.get('/api/trending', async (req, res) => {
    try {
        const trending = await redisClient.zRangeWithScores('trending_articles', 0, 2, {
            REV: true
        });
        res.json({ trending });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});