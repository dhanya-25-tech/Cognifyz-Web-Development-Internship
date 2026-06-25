# Task 2: Inline Styles, Basic Interaction, and Server-Side Validation

This project extends Task 1 by adding comprehensive form validation, inline styles, and temporary server-side data storage.

## Project Overview

This application demonstrates:
- Advanced HTML forms with inline CSS styling
- Client-side form validation using inline JavaScript
- Server-side form validation with detailed error messages
- Temporary data storage (in-memory)
- Submission management and viewing

## Project Structure

```
Task2_Validation/
├── package.json              # Project dependencies
├── server.js                 # Express server with validation logic
├── views/                    # EJS templates
│   ├── form.ejs             # Main registration form with client-side validation
│   ├── success.ejs          # Success page after submission
│   ├── submissions.ejs      # View all submissions
│   └── submission-detail.ejs # View individual submission details
├── public/                  # Static files (CSS, JS)
└── node_modules/            # Installed dependencies
```

## Installation & Setup

### Prerequisites
- Node.js (v12 or higher)
- npm (comes with Node.js)

### Steps to Run

1. **Navigate to project directory:**
   ```bash
   cd Task2_Validation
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
   - Form: `http://localhost:3001/`
   - All Submissions: `http://localhost:3001/submissions`
   - API: `http://localhost:3001/api/submissions`

## Features

### 1. Advanced HTML Form (`views/form.ejs`)

**Form Fields:**
- **First Name** (required) - Letters only, minimum 2 characters
- **Last Name** (required) - Letters only, minimum 2 characters
- **Email** (required) - Valid email format
- **Phone** (optional) - At least 10 digits
- **Age** (required) - Between 18 and 120
- **Gender** (optional) - Radio buttons
- **Country** (required) - Dropdown selection
- **Website** (optional) - Valid URL format
- **Bio** (optional) - Up to 500 characters
- **Password** (required) - Complex password requirements
- **Confirm Password** (required) - Must match password
- **Terms & Conditions** (required) - Checkbox agreement

### 2. Inline Styles (`form.ejs`)

**CSS Features:**
- Responsive gradient background
- Modern card-based layout
- Form field styling with focus states
- Error state styling (red borders, pink background)
- Valid state styling (green borders)
- Password strength indicator with color-coded bar
- Mobile-responsive grid layout
- Smooth animations and transitions

### 3. Client-Side Validation (`form.ejs`)

**Real-Time Validation:**
- Email format validation on blur
- Phone number validation (10+ digits)
- URL validation for website field
- Password strength indicator with visual feedback
- Character count for bio field (max 500)
- Live error message display

**Form Submission Validation:**
Validates all fields before sending to server:
- Required field checks
- Format validation (email, phone, URL, password)
- Age range validation
- Password matching
- Terms & Conditions agreement

### 4. Server-Side Validation (`server.js`)

**Validation Functions:**
```javascript
validateFormData(data)     // Main validation function
isValidEmail(email)        // Email format validation
isValidPhone(phone)        // Phone number validation
isValidPassword(password)  // Complex password validation
isValidAge(age)           // Age range validation
isValidUrl(url)           // URL format validation
```

**Validation Rules:**
- All client-side validations are duplicated on server
- Returns detailed error messages for each field
- Sanitizes and prepares data for storage
- Logs all validation results

### 5. Temporary Data Storage

**In-Memory Storage:**
- Stores submissions in `submittedData` array
- Each submission receives a unique ID
- Timestamp recorded for each submission
- Data persists while server is running
- Resets when server restarts

**Data Stored:**
```javascript
{
    id: 1,
    timestamp: "6/3/2026, 10:30:45 AM",
    firstName: "John",
    lastName: "Smith",
    email: "john@example.com",
    phone: "+1 (555) 123-4567",
    age: "28",
    gender: "Male",
    country: "USA",
    website: "https://example.com",
    bio: "Sample bio..."
}
```

### 6. Routes & Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | Display registration form |
| POST | `/submit` | Process form with server-side validation |
| GET | `/submissions` | View all submissions (Grid/Table view) |
| GET | `/submissions/:id` | View submission details |
| GET | `/api/submissions` | Get all submissions as JSON |
| DELETE | `/api/submissions/:id` | Delete a submission |
| GET | `/validation-info` | Get validation rules as JSON |

## Validation Flow

### 1. User Fills Form
- Real-time validation on blur events
- Password strength indicator updates as user types
- Character count updates for bio field

### 2. Form Submission (Client-Side)
- All fields validated before sending
- Error messages displayed above form
- User scrolled to top to see errors
- Form prevented from submitting if validation fails

### 3. Form Sent to Server
```
Browser → POST /submit → Server
```

### 4. Server-Side Validation
- All validations repeated server-side
- Detailed error checking for security
- Password strength validation
- Data sanitization

### 5. Validation Result

**If Valid:**
- Data stored in memory with ID
- Success page rendered with submission details
- Timestamp recorded

**If Invalid:**
- Form re-rendered with error messages
- Previous user input preserved
- Error list displayed prominently

### 6. Data Management

**View All Submissions:**
- Grid view showing submission cards
- Table view for detailed list
- Toggle between views
- Quick delete functionality

**View Single Submission:**
- Complete submission details
- All fields displayed
- Formatted timestamps
- Delete option

## Validation Examples

### Password Validation
```javascript
Requirements:
✓ Minimum 8 characters
✓ At least 1 uppercase letter (A-Z)
✓ At least 1 lowercase letter (a-z)
✓ At least 1 number (0-9)
✓ At least 1 special character (!@#$%^&*)

Example: MyP@ssw0rd123 ✓ VALID
```

### Email Validation
```javascript
Pattern: [email protected]
Example: john.smith@example.com ✓ VALID
```

### Phone Validation
```javascript
Format: Any arrangement with at least 10 digits
Examples:
✓ +1 (555) 123-4567
✓ 555-123-4567
✓ 5551234567
```

## Form Submission Example

**User Input:**
```
First Name: John
Last Name: Smith
Email: john@example.com
Phone: +1 (555) 123-4567
Age: 28
Gender: Male
Country: USA
Website: https://github.com/johnsmith
Bio: Full stack developer with 5 years experience
Password: MyP@ssw0rd123
Confirm Password: MyP@ssw0rd123
Agree Terms: Yes
```

**Server Processing:**
1. Validates all fields (both format and content)
2. Logs submission to console
3. Stores data in memory with ID #1
4. Renders success page showing all data

**Console Output:**
```
✓ Form Submitted Successfully:
================================
{ id: 1,
  timestamp: '6/3/2026, 10:30:45 AM',
  firstName: 'John',
  lastName: 'Smith',
  email: 'john@example.com',
  ... }
================================
```

## Error Handling

**Client-Side Error Display:**
- Red error box appears above form
- Bullet list of all errors
- Specific message for each field
- User stays on form page
- Previous data preserved in form fields

**Server-Side Error Handling:**
- Form re-rendered with previous data
- Server-side error messages displayed
- Same error box styling as client-side
- Validation bypassed if only client-side validation
- Prevents invalid data storage

## API Endpoints

### GET /validation-info
Returns validation rules:
```json
{
    "firstName": "Only letters, minimum 2 characters",
    "email": "Valid email format (example@domain.com)",
    "password": "Min 8 chars: 1 uppercase, 1 lowercase, 1 number, 1 special char",
    ...
}
```

### GET /api/submissions
Returns all submissions:
```json
{
    "total": 2,
    "submissions": [
        { id: 1, firstName: "John", ... },
        { id: 2, firstName: "Jane", ... }
    ]
}
```

### DELETE /api/submissions/:id
Deletes a submission and returns:
```json
{
    "success": true,
    "message": "Submission deleted"
}
```

## Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Templating:** EJS
- **Styling:** Inline CSS3
- **Validation:** JavaScript (Client & Server)
- **Storage:** In-Memory Array

## Key Learning Points

After completing this task, you'll understand:
1. ✅ Advanced form field types and attributes
2. ✅ Inline CSS styling techniques
3. ✅ Client-side form validation with JavaScript
4. ✅ Server-side form validation and security
5. ✅ Real-time form feedback and error display
6. ✅ Temporary data storage in memory
7. ✅ Password strength validation
8. ✅ Submission management systems
9. ✅ Form data persistence and retrieval
10. ✅ RESTful API design basics

## Extending the Project

### Add These Features:
1. **Database Integration:** Replace in-memory storage with MongoDB/PostgreSQL
2. **Email Verification:** Send confirmation emails to users
3. **Session Management:** Track user sessions and logins
4. **File Upload:** Allow users to upload profile pictures
5. **Search & Filter:** Search submissions by email or name
6. **Export Data:** Export submissions as CSV/PDF
7. **Admin Dashboard:** Secure admin panel for managing submissions
8. **Rate Limiting:** Prevent spam submissions
9. **CSRF Protection:** Add CSRF tokens to forms
10. **Two-Factor Authentication:** Enhanced security

## Security Considerations

### Current Implementation:
- ✓ Client-side validation for UX
- ✓ Server-side validation for security
- ✓ Sensitive data (passwords) not stored
- ✓ Input validation and sanitization

### For Production:
- [ ] Use HTTPS/SSL certificates
- [ ] Implement CSRF protection tokens
- [ ] Add rate limiting
- [ ] Use secure password hashing
- [ ] Implement proper authentication
- [ ] Add input sanitization
- [ ] Use environment variables for config
- [ ] Add logging and monitoring
- [ ] Implement proper error handling

## Troubleshooting

### Port 3001 already in use
```bash
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

### Form not validating
- Check browser console for JavaScript errors
- Verify all validation functions are defined
- Check server logs for server-side errors

### Data not persisting
- In-memory storage only persists while server runs
- Restart server to clear all data
- For persistence, implement database

### Validation not working
- Ensure JavaScript is enabled
- Check form field names match server code
- Verify validation rules in server.js

## Notes

- This project uses in-memory storage for demonstration
- Data is lost when server restarts
- For production, use a proper database
- Consider adding database migration in future versions
- Add proper security headers and middleware

## Next Steps

For production deployment:
1. Implement database (MongoDB, PostgreSQL, etc.)
2. Add user authentication system
3. Implement email notifications
4. Add analytics and reporting
5. Deploy to cloud platform (Heroku, AWS, DigitalOcean)
6. Set up CI/CD pipeline
7. Add comprehensive testing (Jest, Mocha)
8. Implement monitoring and logging

---

**Created:** June 2026
**Purpose:** Educational project demonstrating form validation and data storage
**Version:** 2.0 (Task 2)
