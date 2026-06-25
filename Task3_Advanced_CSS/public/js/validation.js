/* ========================================
   Client-Side Form Validation & Interactions
   Task 3: Advanced CSS & Responsive Design
   ======================================== */

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('registrationForm');
    const bioTextarea = document.getElementById('bio');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const toggleConfirmPasswordBtn = document.getElementById('toggleConfirmPassword');
    // ====== Age Category ======
const ageInput = document.getElementById("age");
const ageCategory = document.getElementById("ageCategory");

if (ageInput && ageCategory) {

    ageInput.addEventListener("input", () => {

        const age = Number(ageInput.value);

        if (age < 18) {
            ageCategory.textContent = "Minor";
        }
        else if (age < 60) {
            ageCategory.textContent = "Adult";
        }
        else {
            ageCategory.textContent = "Senior Citizen";
        }

    });

}

// ====== Animation Triggers ======

    // ====== Initialize Validation ======
    initializeValidation();
    initializeBioCounter();
    initializePasswordToggle();
    initializePasswordStrength();
    initializeFormProgress();

    // ====== Form Submission ======
    if (form) {
        form.addEventListener('submit', function(e) {
            if (!validateForm()) {
                e.preventDefault();
            }
        });
    }

    // ====== Bio Character Counter ======
    function initializeBioCounter() {
        if (!bioTextarea) return;

        bioTextarea.addEventListener('input', function() {
            const count = this.value.length;
            const bioCount = document.getElementById('bioCount');
            if (bioCount) {
                bioCount.textContent = count;
            }
        });
    }

    // ====== Password Toggle ======
    function initializePasswordToggle() {
        if (togglePasswordBtn) {
            togglePasswordBtn.addEventListener('click', function(e) {
                e.preventDefault();
                togglePasswordVisibility(passwordInput, this);
            });
        }

        if (toggleConfirmPasswordBtn) {
            toggleConfirmPasswordBtn.addEventListener('click', function(e) {
                e.preventDefault();
                togglePasswordVisibility(confirmPasswordInput, this);
            });
        }
    }

    function togglePasswordVisibility(input, button) {
        if (input.type === 'password') {
            input.type = 'text';
            button.innerHTML = '<i class="fas fa-eye-slash"></i>';
        } else {
            input.type = 'password';
            button.innerHTML = '<i class="fas fa-eye"></i>';
        }
    }

    // ====== Password Strength Indicator ======
    function initializePasswordStrength() {
        if (!passwordInput) return;

        passwordInput.addEventListener('input', function() {
            updatePasswordStrength(this.value);
        });
    }

    function updatePasswordStrength(password) {
        const strengthBar = document.querySelector('.strength-bar::after');
        const strengthText = document.getElementById('strengthText');
        
        if (!strengthBar || !strengthText) return;

        let strength = 0;
        let strengthLevel = 'Weak';
        let color = '#dc3545';

        // Check length
        if (password.length >= 6) strength += 20;
        if (password.length >= 10) strength += 20;
        if (password.length >= 15) strength += 10;

        // Check for uppercase
        if (/[A-Z]/.test(password)) strength += 15;

        // Check for lowercase
        if (/[a-z]/.test(password)) strength += 15;

        // Check for numbers
        if (/[0-9]/.test(password)) strength += 10;

        // Check for special characters
        if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) strength += 10;

        // Determine strength level
        if (strength < 30) {
            strengthLevel = 'Weak';
            color = '#dc3545';
        } else if (strength < 60) {
            strengthLevel = 'Fair';
            color = '#ffc107';
        } else if (strength < 80) {
            strengthLevel = 'Good';
            color = '#17a2b8';
        } else {
            strengthLevel = 'Strong';
            color = '#28a745';
        }

        // Update visual indicator
        strengthBar.style.width = strength + '%';
        strengthBar.style.background = color;
        strengthText.textContent = `Strength: ${strengthLevel}`;
        strengthText.style.color = color;
    }

    // ====== Form Progress Bar ======
    function initializeFormProgress() {
        const formInputs = form ? form.querySelectorAll('input, textarea, select') : [];
        
        if (formInputs.length === 0) return;

        // Update progress on any input change
        formInputs.forEach(input => {
            input.addEventListener('change', updateFormProgress);
            input.addEventListener('input', updateFormProgress);
        });

        function updateFormProgress() {
            let filledFields = 0;
            
            formInputs.forEach(input => {
                if (input.type === 'checkbox' || input.type === 'radio') {
                    if (input.checked) filledFields++;
                } else if (input.value.trim() !== '') {
                    filledFields++;
                }
            });

            const progress = Math.round((filledFields / formInputs.length) * 100);
            const progressBar = document.getElementById('formProgress');
            
            if (progressBar) {
                progressBar.style.width = progress + '%';
            }
        }

        // Initial update
        updateFormProgress();
    }

    // ====== Real-Time Field Validation ======
    function initializeValidation() {
        const fields = {
            fullName: validateFullName,
            age: validateAge,
            username: validateUsername,
            email: validateEmail,
            password: validatePassword,
            confirmPassword: validatePasswordMatch,
            bio: validateBio,
            country: validateCountry,
            terms: validateTerms
        };

        Object.entries(fields).forEach(([fieldId, validator]) => {
            const field = document.getElementById(fieldId);
            if (!field) return;

            // Validate on blur
            field.addEventListener('blur', function() {
                validator(this);
                showFieldFeedback(this);
            });

            // Live validation on input
            field.addEventListener('input', function() {
                validator(this);
                updateFieldStyle(this);
            });

            // Special handling for password match
            if (fieldId === 'password' && confirmPasswordInput) {
                field.addEventListener('input', function() {
                    confirmPasswordInput.dispatchEvent(new Event('input'));
                });
            }
        });
    }

    // ====== Validation Functions ======
    function validateFullName(field) {
        const value = field.value.trim();
        const isValid = value && value.split(' ').length >= 2 && value.length >= 3;
        field.dataset.valid = isValid;
        return isValid;
    }

    function validateAge(field) {
        const value = field.value;
        const isValid = value && !isNaN(value) && value >= 18 && value <= 120;
        field.dataset.valid = isValid;
        return isValid;
    }

    function validateUsername(field) {
        const value = field.value.trim();
        const isValid = /^[a-zA-Z0-9_]{3,}$/.test(value);
        field.dataset.valid = isValid;
        return isValid;
    }

    function validateEmail(field) {
        const value = field.value.trim();
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        field.dataset.valid = isValid;
        return isValid;
    }

    function validatePassword(field) {
        const value = field.value;
        const hasLength = value.length >= 6;
        const hasUppercase = /[A-Z]/.test(value);
        const hasNumber = /[0-9]/.test(value);
        const isValid = hasLength && hasUppercase && hasNumber;
        field.dataset.valid = isValid;
        return isValid;
    }

    function validatePasswordMatch(field) {
        const passwordMatch = field.value === passwordInput.value && field.value !== '';
        field.dataset.valid = passwordMatch;
        return passwordMatch;
    }

    function validateBio(field) {
        const value = field.value.trim();
        const isValid = value.length >= 10 && value.length <= 500;
        field.dataset.valid = isValid;
        return isValid;
    }

    function validateCountry(field) {
        const isValid = field.value !== '';
        field.dataset.valid = isValid;
        return isValid;
    }

    function validateTerms(field) {
        const isValid = field.checked;
        field.dataset.valid = isValid;
        return isValid;
    }

    // ====== Update Field Styling ======
    function updateFieldStyle(field) {
        if (field.dataset.valid === 'true') {
            field.classList.remove('is-invalid');
            field.classList.add('is-valid');
        } else if (field.value !== '' && field.value !== 'on') {
            field.classList.remove('is-valid');
            field.classList.add('is-invalid');
        } else {
            field.classList.remove('is-valid', 'is-invalid');
        }
    }

    // ====== Show Field Feedback ======
    function showFieldFeedback(field) {
        if (field.dataset.valid === 'false' && field.value !== '') {
            field.classList.add('is-invalid');
            field.classList.remove('is-valid');
        }
    }

    // ====== Main Form Validation ======
    function validateForm() {
        let isValid = true;
        const requiredFields = [
            'fullName', 'age', 'username', 'email', 
            'password', 'confirmPassword', 'bio', 'country', 'terms'
        ];

        requiredFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (!field) return;

            let valid = false;

            if (field.type === 'checkbox') {
                valid = field.checked;
            } else {
                const value = field.value.trim();
                valid = value !== '';

                // Apply specific validation
                switch(fieldId) {
                    case 'fullName':
                        valid = validateFullName(field);
                        break;
                    case 'age':
                        valid = validateAge(field);
                        break;
                    case 'username':
                        valid = validateUsername(field);
                        break;
                    case 'email':
                        valid = validateEmail(field);
                        break;
                    case 'password':
                        valid = validatePassword(field);
                        break;
                    case 'confirmPassword':
                        valid = validatePasswordMatch(field);
                        break;
                    case 'bio':
                        valid = validateBio(field);
                        break;
                    case 'country':
                        valid = validateCountry(field);
                        break;
                }
            }

            updateFieldStyle(field);

            if (!valid) {
                isValid = false;
                field.focus();
            }
        });

        return isValid;
    }

    // ====== Animation Triggers ======
    // Add animation classes to elements as they come into view
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe cards and feature elements
    document.querySelectorAll('.card, .feature-card, .stat-card, .info-card').forEach(el => {
        observer.observe(el);
    });

    // ====== Smooth Scroll ======
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // ====== Mobile Menu Animation ======
    const navbarToggle = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('.navbar-collapse');

    if (navbarToggle && navbarCollapse) {
        navbarToggle.addEventListener('click', function() {
            navbarCollapse.classList.toggle('show');
        });
    }

    // ====== Form Reset Handler ======
    if (form) {
        form.addEventListener('reset', function() {
            // Clear validation classes
            this.querySelectorAll('.is-valid, .is-invalid').forEach(field => {
                field.classList.remove('is-valid', 'is-invalid');
            });

            // Reset progress bar
            const progressBar = document.getElementById('formProgress');
            if (progressBar) {
                progressBar.style.width = '0%';
            }

            // Reset password strength
            const strengthBar = document.querySelector('.strength-bar::after');
            if (strengthBar) {
                strengthBar.style.width = '0%';
            }

            // Reset bio counter
            const bioCount = document.getElementById('bioCount');
            if (bioCount) {
                bioCount.textContent = '0';
            }
        });
    }
});

// ====== Utility Functions ======

// Add a CSS class dynamically
function addClass(element, className) {
    if (element && !element.classList.contains(className)) {
        element.classList.add(className);
    }
}

// Remove a CSS class
function removeClass(element, className) {
    if (element && element.classList.contains(className)) {
        element.classList.remove(className);
    }
}

// Check if element has class
function hasClass(element, className) {
    return element && element.classList.contains(className);
}

// Debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
}

// Log validation messages
function logValidation(fieldName, isValid) {
    const status = isValid ? '✓' : '✗';
    const color = isValid ? '#28a745' : '#dc3545';
    console.log(`%c${status} ${fieldName}`, `color: ${color}; font-weight: bold;`);
}
