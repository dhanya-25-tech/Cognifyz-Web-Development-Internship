const express = require('express');
const path = require('path');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const bcrypt = require('bcrypt');
const db = require('./database');
let submissions = [];
let submissionIdCounter = 1

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3002;

// Middleware setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
    store: new SQLiteStore({ db: 'sessions.sqlite', dir: __dirname }),
    secret: process.env.SESSION_SECRET || 'task3_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
});

app.use(express.static(path.join(__dirname, 'public')));

// Validation functions
function validateFormData(data) {
    const errors = [];

    // Username validation
    if (!data.username || data.username.trim() === '') {
        errors.push('Username is required');
    } else if (data.username.length < 3) {
        errors.push('Username must be at least 3 characters');
    } else if (!/^[a-zA-Z0-9_]+$/.test(data.username)) {
        errors.push('Username can only contain letters, numbers, and underscores');
    }

    // Email validation
    if (!data.email || data.email.trim() === '') {
        errors.push('Email is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        errors.push('Please enter a valid email address');
    }

    // Password validation
    if (!data.password || data.password === '') {
        errors.push('Password is required');
    } else if (data.password.length < 6) {
        errors.push('Password must be at least 6 characters');
    } else if (!/[A-Z]/.test(data.password)) {
        errors.push('Password must contain at least one uppercase letter');
    } else if (!/[0-9]/.test(data.password)) {
        errors.push('Password must contain at least one number');
    }

    // Confirm password validation
    if (data.password !== data.confirmPassword) {
        errors.push('Passwords do not match');
    }

    // Full name validation
    if (!data.fullName || data.fullName.trim() === '') {
        errors.push('Full name is required');
    } else if (data.fullName.trim().split(' ').length < 2) {
        errors.push('Please enter your full name (first and last name)');
    }

    // Age validation
    if (!data.age || data.age === '') {
        errors.push('Age is required');
    } else if (isNaN(data.age) || data.age < 18 || data.age > 120) {
        errors.push('Age must be between 18 and 120');
    }

    // Country validation
    if (!data.country || data.country === '') {
        errors.push('Country is required');
    }

    // Bio validation
    if (!data.bio || data.bio.trim() === '') {
        errors.push('Bio is required');
    } else if (data.bio.trim().length < 10) {
        errors.push('Bio must be at least 10 characters');
    } else if (data.bio.trim().length > 500) {
        errors.push('Bio must not exceed 500 characters');
    }

    // Terms validation
    if (data.terms !== 'on') {
        errors.push('You must agree to the terms and conditions');
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

function normalizeApiSubmissionData(data) {
    return {
        username: typeof data.username === 'string' ? data.username.trim() : '',
        email: typeof data.email === 'string' ? data.email.trim() : '',
        fullName: typeof data.fullName === 'string' ? data.fullName.trim() : '',
        age: Number(data.age),
        country: typeof data.country === 'string' ? data.country.trim() : '',
        gender: typeof data.gender === 'string' && data.gender.trim() !== '' ? data.gender.trim() : 'Not specified',
        bio: typeof data.bio === 'string' ? data.bio.trim() : '',
        interests: Array.isArray(data.interests)
            ? data.interests.map(item => String(item).trim()).filter(Boolean)
            : typeof data.interests === 'string'
                ? data.interests.split(',').map(item => item.trim()).filter(Boolean)
                : [],
        newsletter: data.newsletter === true || data.newsletter === 'true' || data.newsletter === 'on'
    };
}

function normalizeStoredSubmission(submission) {
    return {
        ...submission,
        interests: Array.isArray(submission.interests)
            ? submission.interests
            : submission.interests
                ? [String(submission.interests).trim()]
                : []
    };
}

function normalizeInterests(value) {
    if (Array.isArray(value)) {
        return value.map(item => String(item).trim()).filter(Boolean);
    }

    if (typeof value === 'string' && value.trim() !== '') {
        return [value.trim()];
    }

    return [];
}

function ensureAuthenticated(req, res, next) {
    if (req.session && req.session.user) {
        return next();
    }
    res.redirect('/login');
}

function ensureApiAuthenticated(req, res, next) {
    if (req.session && req.session.user) {
        return next();
    }
    res.status(401).json({
        success: false,
        message: 'Authentication required for this action.'
    });
}

function validateApiSubmissionData(data) {
    const errors = [];

    if (!data.username || data.username === '') {
        errors.push('Username is required');
    } else if (data.username.length < 3) {
        errors.push('Username must be at least 3 characters');
    } else if (!/^[a-zA-Z0-9_]+$/.test(data.username)) {
        errors.push('Username can only contain letters, numbers, and underscores');
    }

    if (!data.email || data.email === '') {
        errors.push('Email is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        errors.push('Please enter a valid email address');
    }

    if (!data.fullName || data.fullName === '') {
        errors.push('Full name is required');
    } else if (data.fullName.split(' ').length < 2) {
        errors.push('Please enter your full name (first and last name)');
    }

    if (!data.age || isNaN(data.age) || data.age < 18 || data.age > 120) {
        errors.push('Age must be between 18 and 120');
    }

    if (!data.country || data.country === '') {
        errors.push('Country is required');
    }

    if (!data.bio || data.bio === '') {
        errors.push('Bio is required');
    } else if (data.bio.length < 10) {
        errors.push('Bio must be at least 10 characters');
    } else if (data.bio.length > 500) {
        errors.push('Bio must not exceed 500 characters');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

// Routes

/**
 * GET / - Display the registration form
 */
app.get('/', async (req, res) => {
    try {
        const totalSubmissions = await db.getSubmissionCount();
        res.render('index', { totalSubmissions });
    } catch (err) {
        console.error('Error rendering index:', err);
        res.status(500).send('Error loading form');
    }
});

/**
 * POST /submit - Handle form submission with server-side validation
 */
app.post('/submit', async (req, res) => {
    try {
        const validation = validateFormData(req.body);

        if (!validation.isValid) {
            return res.status(400).render('index', {
                errors: validation.errors,
                formData: req.body,
                totalSubmissions: await db.getSubmissionCount()
            });
        }

        const interests = normalizeInterests(req.body.interests);

        const existingUsername = await db.getUserByUsername(req.body.username.trim());
        const existingEmail = await db.getUserByEmail(req.body.email.trim());

        if (existingUsername || existingEmail) {
            const errorMessage = existingUsername
                ? 'Username is already taken.'
                : 'Email is already registered.';

            return res.status(400).render('index', {
                errors: [errorMessage],
                formData: req.body,
                totalSubmissions: await db.getSubmissionCount()
            });
        }

        const passwordHash = await bcrypt.hash(req.body.password, 10);
        const user = await db.createUser({
            username: req.body.username.trim(),
            email: req.body.email.trim(),
            passwordHash
        });

        const submission = await db.createSubmission({
            userId: user.id,
            timestamp: new Date().toISOString(),
            username: req.body.username.trim(),
            email: req.body.email.trim(),
            fullName: req.body.fullName.trim(),
            age: parseInt(req.body.age, 10),
            country: req.body.country.trim(),
            gender: req.body.gender || 'Not specified',
            bio: req.body.bio.trim(),
            interests,
            newsletter: req.body.newsletter === 'on'
        });

        req.session.user = {
            id: user.id,
            username: user.username,
            email: user.email
        };

        console.log(`New user registered: ${user.username} (${user.email})`);
        console.log(`Submission stored with ID ${submission.id}`);

        res.render('success', {
            submission,
            totalSubmissions: await db.getSubmissionCount()
        });

    } catch (err) {
        console.error('Error processing form submission:', err);
        res.status(500).render('error', {
            message: 'Error processing your submission'
        });
    }
});

/**
 * GET /submissions - View all submissions
 */
app.get('/submissions', (req, res) => {
    try {
        const sortedSubmissions = submissions.sort((a, b) => b.id - a.id);
        res.render('submissions', {
            submissions: sortedSubmissions,
            totalSubmissions: submissions.length
        });
    } catch (err) {
        console.error('Error loading submissions:', err);
        res.status(500).send('Error loading submissions');
    }
});

/**
 * GET /submission/:id - View specific submission
 */
app.get('/submission/:id', (req, res) => {
    try {
        const submissionId = parseInt(req.params.id);
        const submission = submissions.find(s => s.id === submissionId);

        if (!submission) {
            return res.status(404).render('not-found', {
                message: 'Submission not found'
            });
        }

        res.render('submission-detail', {
            submission,
            totalSubmissions: submissions.length
        });

    } catch (err) {
        console.error('Error loading submission:', err);
        res.status(500).send('Error loading submission');
    }
});

/**
 * GET /api/submissions - Get all submissions as JSON
 */
app.get('/api/submissions', (req, res) => {
    const sortedSubmissions = submissions.slice().sort((a, b) => b.id - a.id).map(submission => ({
        ...submission,
        interests: Array.isArray(submission.interests)
            ? submission.interests
            : submission.interests
                ? [String(submission.interests).trim()]
                : []
    }));
    res.json({
        success: true,
        count: submissions.length,
        submissions: sortedSubmissions
    });
});

/**
 * POST /api/submissions - Create a new submission via API
 */
app.post('/api/submissions', (req, res) => {
    try {
        const submissionData = normalizeApiSubmissionData(req.body);
        const validation = validateApiSubmissionData(submissionData);

        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                errors: validation.errors
            });
        }

        const submission = {
            id: submissionIdCounter++,
            timestamp: new Date(),
            ...submissionData
        };

        submissions.push(submission);
        res.status(201).json({
            success: true,
            message: 'Submission created successfully',
            submission
        });
    } catch (err) {
        console.error('Error creating API submission:', err);
        res.status(500).json({
            success: false,
            message: 'Error creating submission'
        });
    }
});

/**
 * PUT /api/submission/:id - Update a submission via API
 */
app.put('/api/submission/:id', (req, res) => {
    try {
        const submissionId = parseInt(req.params.id);
        const submission = submissions.find(s => s.id === submissionId);

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: 'Submission not found'
            });
        }

        const updatedData = normalizeApiSubmissionData({
            ...submission,
            ...req.body
        });
        const validation = validateApiSubmissionData(updatedData);

        if (!validation.isValid) {
            return res.status(400).json({
                success: false,
                errors: validation.errors
            });
        }

        Object.assign(submission, updatedData);
        res.json({
            success: true,
            message: 'Submission updated successfully',
            submission
        });
    } catch (err) {
        console.error('Error updating API submission:', err);
        res.status(500).json({
            success: false,
            message: 'Error updating submission'
        });
    }
});

/**
 * DELETE /api/submission/:id - Delete a submission via API
 */
app.delete('/api/submission/:id', (req, res) => {
    try {
        const submissionId = parseInt(req.params.id);
        const index = submissions.findIndex(s => s.id === submissionId);

        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: 'Submission not found'
            });
        }

        const deleted = submissions.splice(index, 1)[0];
        res.json({
            success: true,
            message: 'Submission deleted successfully',
            deleted
        });
    } catch (err) {
        console.error('Error deleting API submission:', err);
        res.status(500).json({
            success: false,
            message: 'Error deleting submission'
        });
    }
});

/**
 * GET /api/submission/:id - Get specific submission as JSON
 */
app.get('/api/submission/:id', (req, res) => {
    const submissionId = parseInt(req.params.id);
    const submission = submissions.find(s => s.id === submissionId);

    if (!submission) {
        return res.status(404).json({
            success: false,
            message: 'Submission not found'
        });
    }

    res.json({
        success: true,
        submission: {
            ...submission,
            interests: Array.isArray(submission.interests)
                ? submission.interests
                : submission.interests
                    ? [String(submission.interests).trim()]
                    : []
        }
    });
});

/**
 * GET /api/status - Server status
 */
app.get('/api/status', (req, res) => {
    res.json({
        status: 'running',
        port: PORT,
        totalSubmissions: submissions.length,
        uptime: process.uptime()
    });
});

/**
 * GET /task2 - Task 2 placeholder
 */
app.get('/task2', (req, res) => {
    try {
        res.render('task2', { totalSubmissions: submissions.length });
    } catch (err) {
        console.error('Error rendering task2:', err);
        res.status(500).render('error', { message: 'Error loading Task 2' });
    }
});

/**
 * GET /task4 - Task 4 placeholder
 */
app.get('/task4', (req, res) => {
    try {
        res.render('task4', { totalSubmissions: submissions.length });
    } catch (err) {
        console.error('Error rendering task4:', err);
        res.status(500).render('error', { message: 'Error loading Task 4' });
    }
});

/**
 * 404 Handler
 */
app.use((req, res) => {
    res.status(404).render('not-found', {
        message: 'Page not found'
    });
});

/**
 * Error Handler
 */
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).render('error', {
        message: 'An unexpected error occurred'
    });
});

// Initialize database and start server
async function startServer() {
    try {
        await db.initialize();

        console.log('✅ Database initialized successfully');

        app.listen(PORT, () => {
            console.log(`
╔═══════════════════════════════════════════╗
║  Task 3: Advanced CSS & Responsive Design║
╠═══════════════════════════════════════════╣
║  Server running on port ${PORT}                  ║
║  URL: http://localhost:${PORT}/              ║
║  Submissions: http://localhost:${PORT}/submissions  ║
╚═══════════════════════════════════════════╝
            `);
        });

    } catch (error) {
        console.error('❌ Database initialization failed:', error);
        process.exit(1);
    }
}

startServer();
