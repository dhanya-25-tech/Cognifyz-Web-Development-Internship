# Task 1: HTML Structure and Basic Server Interaction

This project demonstrates server-side rendering and basic form submissions using Node.js and Express.

## Project Overview

This is a complete web application that showcases:
- HTML form structure for collecting user input
- Express.js server setup and routing
- Server-side rendering using EJS templates
- Form submission handling and processing
- Server-side validation and data processing

## Project Structure

```
Task1_HTML_Server/
├── package.json              # Project dependencies and configuration
├── server.js                 # Main Express server file
├── views/                    # EJS template files (server-side rendered)
│   ├── index.ejs            # Registration form page
│   └── success.ejs          # Success/confirmation page
├── public/                  # Static files (CSS, JS, images)
└── node_modules/            # Installed dependencies
```

## Installation & Setup

### Prerequisites
- Node.js (v12 or higher)
- npm (comes with Node.js)

### Steps to Run

1. **Navigate to project directory:**
   ```bash
   cd Task1_HTML_Server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Access the application:**
   - Open your browser and navigate to: `http://localhost:3000/`
   - The registration form will load

## Features

### 1. HTML Form Structure (`views/index.ejs`)
- Comprehensive user registration form with multiple input types
- Fields included:
  - First Name (required)
  - Last Name (required)
  - Email (required, email type)
  - Phone (optional)
  - Country (required, dropdown)
  - Gender (radio buttons)
  - Message (textarea)
  - Newsletter subscription (checkbox)
- Responsive design with CSS styling
- Form validation attributes

### 2. Express Server (`server.js`)
- **Middleware Setup:**
  - EJS templating engine configuration
  - URL-encoded body parser for form data
  - JSON parser for API requests
  - Static file serving

- **Routes:**
  - `GET /` - Displays the registration form
  - `POST /submit` - Handles form submission, validates data, and renders success page
  - `GET /api/status` - Returns server status as JSON
  - Error handling for 404 and 500 errors

### 3. Server-Side Rendering
- **Dynamic Page Generation:**
  - EJS templates allow dynamic HTML generation on the server
  - Form data submitted via POST request is processed server-side
  - Success page displays the submitted data using EJS template variables
  - Each user sees their own data rendered dynamically

### 4. Form Submission Flow
1. User fills out the registration form
2. Form is submitted via POST to `/submit` endpoint
3. Server extracts form data from request body
4. Server performs validation
5. Server logs the submission
6. Server renders success page with dynamic data
7. User sees confirmation with their submitted information

## Available Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | Display registration form |
| POST | `/submit` | Handle form submission |
| GET | `/api/status` | Get server status (JSON) |

## Form Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| First Name | Text | Yes | Alphanumeric |
| Last Name | Text | Yes | Alphanumeric |
| Email | Email | Yes | Valid email format |
| Phone | Tel | No | Optional contact number |
| Country | Select | Yes | Dropdown with 7 countries |
| Gender | Radio | No | Male, Female, Other |
| Message | Textarea | No | Optional personal message |
| Subscribe | Checkbox | No | Newsletter opt-in |

## Server-Side Processing

When a form is submitted:
1. **Extraction:** Form data is extracted from `req.body`
2. **Validation:** Required fields are validated
3. **Logging:** All submissions are logged to the console
4. **Rendering:** EJS template is rendered with the submitted data
5. **Response:** HTML page is sent to the client with the user's information

### Example Log Output
```
Form Submission Received:
========================
First Name: John
Last Name: Smith
Email: john.smith@example.com
Phone: +1 (555) 123-4567
Country: USA
Gender: Male
Message: Hello, World!
Newsletter Subscription: Yes
========================
```

## Technology Stack

- **Runtime:** Node.js
- **Web Framework:** Express.js
- **Templating:** EJS (Embedded JavaScript Templating)
- **Styling:** CSS3 with Flexbox and Grid

## How It Works

### 1. User Access (GET /)
```
Browser Request → Express Server → EJS Render (index.ejs) → HTML Form
```

### 2. Form Submission (POST /submit)
```
Browser Form Data → Express Server → Validate → EJS Render (success.ejs) → HTML Response
```

### 3. Server-Side Rendering
EJS templates can include:
- Dynamic variables: `<%= variableName %>`
- Conditionals: `<% if (condition) { %> ... <% } %>`
- Loops: `<% for (let i = 0; i < array.length; i++) { %> ... <% } %>`

## Learning Outcomes

After completing this task, you'll understand:
1. ✅ HTML form structure and input types
2. ✅ Express.js server setup and middleware
3. ✅ Server-side rendering with template engines
4. ✅ HTTP POST request handling
5. ✅ Form data extraction and processing
6. ✅ Dynamic HTML generation
7. ✅ Request/response cycle in web applications

## Extending the Project

### To add features:
1. **Database Integration:** Save form submissions to MongoDB/PostgreSQL
2. **Email Notifications:** Send confirmation emails using Nodemailer
3. **Client-Side Validation:** Add JavaScript form validation
4. **Authentication:** Implement user login/logout
5. **Admin Dashboard:** View all submissions
6. **File Upload:** Allow users to upload attachments

## Troubleshooting

### Port 3000 already in use
```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (on Windows)
taskkill /PID <PID> /F
```

### Server not starting
- Ensure Node.js is installed: `node --version`
- Ensure dependencies are installed: `npm install`
- Check for syntax errors in server.js

### Form not submitting
- Check browser console for JavaScript errors
- Verify form action and method attributes
- Ensure server is running on port 3000

## Notes

- This project demonstrates basic server-side rendering concepts
- In production, you would add proper error handling, validation, and security measures
- Consider using environment variables for configuration
- Add CSRF protection for form submissions in production

## Next Steps

For production deployment, consider:
- Adding HTTPS/SSL certificates
- Implementing proper authentication and authorization
- Adding rate limiting
- Setting up logging and monitoring
- Using a database for data persistence
- Deploying to a cloud platform (Heroku, AWS, DigitalOcean, etc.)

---

**Created:** June 2026
**Purpose:** Educational project demonstrating HTML forms and server-side rendering
