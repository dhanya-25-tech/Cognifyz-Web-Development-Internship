const express = require('express');
const morgan = require('morgan');

const logger = require('./middleware/logger');
const startCleanupJob = require('./jobs/cleanup');
const cache = require('./cache/cache');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan('dev'));
app.use(logger);

startCleanupJob();

app.get('/api/data', (req, res) => {

    if (cache.data) {
        return res.json({
            source: 'cache',
            data: cache.data
        });
    }

    const data = {
        message: 'Data loaded from server',
        time: new Date()
    };

    cache.data = data;

    res.json({
        source: 'server',
        data
    });
});

app.post('/api/data', (req, res) => {

    cache.data = null;

    res.json({
        message: 'Cache cleared'
    });
});
const PORT = 3004;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});