const express = require('express');
const path = require('path');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware setup
// Set EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Parse URL-encoded request bodies (for form submissions)
app.use(express.urlencoded({ extended: true }));

// Parse JSON request bodies
app.use(express.json());

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// Routes

/**
 * GET / - Display the registration form
 * Server-side rendering: Render the index.ejs template
 */
app.get('/', (req, res) => {
    try {
        res.render('index');
    } catch (err) {
        console.error('Error rendering index:', err);
        res.status(500).send('Error loading form');
    }
});

/**
 * POST /submit - Handle form submission
 * Server-side processing: Validate data and render success page with submitted data
 */
app.post('/submit', (req, res) => {
    try {
        // Extract form data from request body
        const {
            firstName,
            lastName,
            email,
            phone,
            country,
            gender,
            message,
            subscribe
        } = req.body;

        // Basic server-side validation
        if (!firstName || !lastName || !email || !country) {
            return res.status(400).render('index');
        }

        // Log form submission to console (server-side processing)
        console.log('Form Submission Received:');
        console.log('========================');
        console.log('First Name:', firstName);
        console.log('Last Name:', lastName);
        console.log('Email:', email);
        console.log('Phone:', phone || 'Not provided');
        console.log('Country:', country);
        console.log('Gender:', gender || 'Not specified');
        console.log('Message:', message || 'No message');
        console.log('Newsletter Subscription:', subscribe === 'yes' ? 'Yes' : 'No');
        console.log('========================\n');

        // In a real application, you would:
        // 1. Save data to a database
        // 2. Send confirmation email
        // 3. Perform additional processing

        // Render success page with data using EJS
        res.render('success', {
            firstName,
            lastName,
            email,
            phone,
            country,
            gender,
            message,
            subscribe
        });

    } catch (err) {
        console.error('Error processing form submission:', err);
        res.status(500).send('Error processing your submission');
    }
});

/**
 * GET /api/form-data - API endpoint to get recent submission data (JSON)
 * Demonstrates server-side API capabilities
 */
app.get('/api/status', (req, res) => {
    res.json({
        status: 'success',
        message: 'Server is running and ready to receive form submissions',
        endpoints: {
            form: 'GET /',
            submit: 'POST /submit',
            status: 'GET /api/status'
        }
    });
});

/**
 * 404 - Handle undefined routes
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

/**
 * Error handling middleware
 */
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>500 - Server Error</title>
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
                <h1>500 - Server Error</h1>
                <p>An unexpected error occurred. Please try again.</p>
                <a href="/">Go back to form</a>
            </div>
        </body>
        </html>
    `);
});

// Start the server
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════╗
║   HTML Server with Form Submission     ║
╠════════════════════════════════════════╣
║  Server is running on port ${PORT}               ║
║  Local URL: http://localhost:${PORT}/       ║
║  Status: http://localhost:${PORT}/api/status ║
╚════════════════════════════════════════╝
    `);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\nServer shutting down gracefully...');
    process.exit(0);
});
