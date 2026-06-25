const express = require('express');
const path = require('path');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ========================================
// TEMPORARY DATA STORAGE (In-Memory)
// ========================================
let submittedData = [];

// ========================================
// VALIDATION FUNCTIONS (Server-Side)
// ========================================

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate phone format
 */
function isValidPhone(phone) {
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

/**
 * Validate password strength
 */
function isValidPassword(password) {
    return password.length >= 8 &&
           /[A-Z]/.test(password) &&
           /[a-z]/.test(password) &&
           /[0-9]/.test(password) &&
           /[!@#$%^&*]/.test(password);
}

/**
 * Validate age
 */
function isValidAge(age) {
    const ageNum = parseInt(age);
    return ageNum >= 18 && ageNum <= 120;
}

/**
 * Validate URL format
 */
function isValidUrl(url) {
    try {
        new URL(url);
        return true;
    } catch (err) {
        return false;
    }
}

/**
 * Main validation function that checks all form fields
 */
function validateFormData(data) {
    const errors = [];

    // Validate First Name
    if (!data.firstName || data.firstName.trim().length === 0) {
        errors.push('First Name is required');
    } else if (data.firstName.trim().length < 2) {
        errors.push('First Name must be at least 2 characters');
    } else if (!/^[a-zA-Z\s]+$/.test(data.firstName)) {
        errors.push('First Name can only contain letters');
    }

    // Validate Last Name
    if (!data.lastName || data.lastName.trim().length === 0) {
        errors.push('Last Name is required');
    } else if (data.lastName.trim().length < 2) {
        errors.push('Last Name must be at least 2 characters');
    } else if (!/^[a-zA-Z\s]+$/.test(data.lastName)) {
        errors.push('Last Name can only contain letters');
    }

    // Validate Email
    if (!data.email || data.email.trim().length === 0) {
        errors.push('Email is required');
    } else if (!isValidEmail(data.email)) {
        errors.push('Please enter a valid email address');
    }

    // Validate Phone (if provided)
    if (data.phone && data.phone.trim().length > 0) {
        if (!isValidPhone(data.phone)) {
            errors.push('Phone number must be valid (at least 10 digits)');
        }
    }

    // Validate Age
    if (!data.age || data.age.trim().length === 0) {
        errors.push('Age is required');
    } else if (!isValidAge(data.age)) {
        errors.push('Age must be between 18 and 120');
    }

    // Validate Password
    if (!data.password || data.password.length === 0) {
        errors.push('Password is required');
    } else if (!isValidPassword(data.password)) {
        errors.push('Password must be at least 8 characters with uppercase, lowercase, number, and special character (!@#$%^&*)');
    }

    // Validate Confirm Password
    if (!data.confirmPassword || data.confirmPassword.length === 0) {
        errors.push('Please confirm your password');
    } else if (data.password !== data.confirmPassword) {
        errors.push('Passwords do not match');
    }

    // Validate Website (if provided)
    if (data.website && data.website.trim().length > 0) {
        if (!isValidUrl(data.website)) {
            errors.push('Please enter a valid website URL');
        }
    }

    // Validate Bio (if provided)
    if (data.bio && data.bio.trim().length > 500) {
        errors.push('Bio must not exceed 500 characters');
    }

    // Validate Checkbox (Terms & Conditions)
    if (data.agreeTerms !== 'on') {
        errors.push('You must agree to the Terms & Conditions');
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

// ========================================
// ROUTES
// ========================================

/**
 * GET / - Display the main form
 */
app.get('/', (req, res) => {
    try {
        res.render('form', { errors: [], formData: {} });
    } catch (err) {
        console.error('Error rendering form:', err);
        res.status(500).send('Error loading form');
    }
});

/**
 * POST /submit - Handle form submission with validation
 */
app.post('/submit', (req, res) => {
    try {
        const formData = {
            firstName: req.body.firstName || '',
            lastName: req.body.lastName || '',
            email: req.body.email || '',
            phone: req.body.phone || '',
            age: req.body.age || '',
            gender: req.body.gender || '',
            country: req.body.country || '',
            website: req.body.website || '',
            bio: req.body.bio || '',
            password: req.body.password || '',
            confirmPassword: req.body.confirmPassword || '',
            agreeTerms: req.body.agreeTerms || ''
        };

        // Validate form data
        const validation = validateFormData(formData);

        if (!validation.isValid) {
            // Re-render form with errors
            return res.render('form', {
                errors: validation.errors,
                formData: formData
            });
        }

        // Remove sensitive data before storing
        const storedData = {
            id: submittedData.length + 1,
            timestamp: new Date().toLocaleString(),
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phone: formData.phone,
            age: formData.age,
            gender: formData.gender,
            country: formData.country,
            website: formData.website,
            bio: formData.bio
        };

        // Store data in memory
        submittedData.push(storedData);

        // Log submission
        console.log('✓ Form Submitted Successfully:');
        console.log('================================');
        console.log(storedData);
        console.log('================================\n');

        // Render success page
        res.render('success', { data: storedData });

    } catch (err) {
        console.error('Error processing form submission:', err);
        res.status(500).send('Error processing your submission');
    }
});

/**
 * GET /submissions - View all stored submissions
 */
app.get('/submissions', (req, res) => {
    try {
        res.render('submissions', { data: submittedData });
    } catch (err) {
        console.error('Error rendering submissions:', err);
        res.status(500).send('Error loading submissions');
    }
});

/**
 * GET /submissions/:id - View a specific submission
 */
app.get('/submissions/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const submission = submittedData.find(item => item.id === id);

        if (!submission) {
            return res.status(404).send('Submission not found');
        }

        res.render('submission-detail', { data: submission });
    } catch (err) {
        console.error('Error rendering submission detail:', err);
        res.status(500).send('Error loading submission');
    }
});

/**
 * GET /api/submissions - API endpoint to get all submissions as JSON
 */
app.get('/api/submissions', (req, res) => {
    res.json({
        total: submittedData.length,
        submissions: submittedData
    });
});

/**
 * DELETE /api/submissions/:id - Delete a submission
 */
app.delete('/api/submissions/:id', (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const index = submittedData.findIndex(item => item.id === id);

        if (index === -1) {
            return res.status(404).json({ error: 'Submission not found' });
        }

        submittedData.splice(index, 1);
        res.json({ success: true, message: 'Submission deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Error deleting submission' });
    }
});

/**
 * GET /validation-info - Information about validation rules
 */
app.get('/validation-info', (req, res) => {
    const rules = {
        firstName: 'Only letters, minimum 2 characters',
        lastName: 'Only letters, minimum 2 characters',
        email: 'Valid email format (example@domain.com)',
        phone: 'Valid phone format with at least 10 digits',
        age: 'Must be between 18 and 120',
        password: 'Min 8 chars: 1 uppercase, 1 lowercase, 1 number, 1 special char (!@#$%^&*)',
        website: 'Valid URL format (optional)',
        bio: 'Maximum 500 characters (optional)'
    };
    res.json(rules);
});

/**
 * 404 Handler
 */
app.use((req, res) => {
    res.status(404).send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>404 - Page Not Found</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    margin: 0;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                }
                .container {
                    text-align: center;
                    background: white;
                    padding: 40px;
                    border-radius: 10px;
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                }
                h1 { color: #333; margin: 0; }
                p { color: #666; margin-top: 10px; }
                a { 
                    display: inline-block;
                    margin-top: 20px;
                    padding: 10px 20px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>404 - Page Not Found</h1>
                <p>Sorry, the page you're looking for doesn't exist.</p>
                <a href="/">Go back to form</a>
            </div>
        </body>
        </html>
    `);
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════╗
║   Task 2: Validation & Data Storage        ║
╠════════════════════════════════════════════╣
║  Server running on port ${PORT}                ║
║  Form: http://localhost:${PORT}/          ║
║  Submissions: http://localhost:${PORT}/submissions ║
║  API: http://localhost:${PORT}/api/submissions     ║
╚════════════════════════════════════════════╝
    `);
});

process.on('SIGINT', () => {
    console.log('\n\nServer shutting down gracefully...');
    process.exit(0);
});
