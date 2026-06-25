document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('task4Form');
    const strengthFill = document.getElementById('task4PasswordStrength');
    const strengthText = document.getElementById('task4StrengthText');
    const ageInput = document.getElementById('task4Age');
    const ageCategory = document.getElementById('task4AgeCategory');
    const roleSelect = document.getElementById('task4Role');
    const employmentDetails = document.getElementById('employmentDetails');
    const companyInput = document.getElementById('task4Company');
    const jobTitleInput = document.getElementById('task4JobTitle');
    const previewContainer = document.getElementById('task4Preview');
    const currentRoute = document.getElementById('task4CurrentRoute');
    const interestChips = document.querySelectorAll('.interest-chip');
    const selectedInterests = new Set();

    const formFields = {
        fullName: document.getElementById('task4FullName'),
        email: document.getElementById('task4Email'),
        password: document.getElementById('task4Password'),
        confirmPassword: document.getElementById('task4ConfirmPassword'),
        age: ageInput,
        phone: document.getElementById('task4Phone'),
        country: document.getElementById('task4Country'),
        role: roleSelect,
        company: companyInput,
        jobTitle: jobTitleInput,
        bio: document.getElementById('task4Bio'),
        terms: document.getElementById('task4Terms')
    };

    const routes = {
        form: document.getElementById('route-form'),
        preview: document.getElementById('route-preview'),
        help: document.getElementById('route-help')
    };

    const routeLinks = document.querySelectorAll('.router-link');

    function initRouter() {
        function updateRoute() {
            const hash = window.location.hash.replace('#', '') || 'form';
            Object.entries(routes).forEach(([route, section]) => {
                section.classList.toggle('active', route === hash);
            });
            routeLinks.forEach(link => {
                link.classList.toggle('active', link.dataset.route === hash);
            });
            currentRoute.textContent = `#${hash}`;
        }

        window.addEventListener('hashchange', updateRoute);
        updateRoute();
    }

    function updateAgeCategory() {
        const age = Number(ageInput.value);
        if (!age) {
            ageCategory.textContent = '';
            return;
        }
        if (age < 25) {
            ageCategory.textContent = 'Young Adult';
        } else if (age < 45) {
            ageCategory.textContent = 'Professional';
        } else if (age < 65) {
            ageCategory.textContent = 'Experienced';
        } else {
            ageCategory.textContent = 'Mature Professional';
        }
    }

    function validateEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    function validatePhone(value) {
        return /^\d{3}[- ]?\d{3}[- ]?\d{4}$/.test(value);
    }

    function calculatePasswordStrength(password) {
        let score = 0;
        if (password.length >= 8) score += 20;
        if (password.length >= 12) score += 10;
        if (/[A-Z]/.test(password)) score += 20;
        if (/[a-z]/.test(password)) score += 20;
        if (/[0-9]/.test(password)) score += 15;
        if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) score += 15;
        return Math.min(score, 100);
    }

    function updatePasswordStrength() {
        const password = formFields.password.value;
        const score = calculatePasswordStrength(password);
        strengthFill.style.width = `${score}%`;
        let label = 'Very Weak';
        let color = '#dc3545';
        if (score >= 80) {
            label = 'Strong';
            color = '#28a745';
        } else if (score >= 60) {
            label = 'Good';
            color = '#0d6efd';
        } else if (score >= 40) {
            label = 'Fair';
            color = '#ffc107';
        }
        strengthFill.style.backgroundColor = color;
        strengthText.textContent = `Strength: ${label}`;
    }

    function toggleEmploymentFields() {
        const role = roleSelect.value;
        const visible = role === 'Employed' || role === 'Self-employed';
        employmentDetails.classList.toggle('hidden', !visible);
        companyInput.required = visible;
        jobTitleInput.required = visible;
    }

    function validateField(field) {
        if (!field) return true;
        if (field.disabled) return true;

        let valid = true;
        const value = field.value.trim();
        switch (field.id) {
            case 'task4FullName':
                valid = value.split(' ').length >= 2 && value.length >= 5;
                break;
            case 'task4Email':
                valid = validateEmail(value);
                break;
            case 'task4Password':
                valid = calculatePasswordStrength(value) >= 60;
                break;
            case 'task4ConfirmPassword':
                valid = value === formFields.password.value && value.length > 0;
                break;
            case 'task4Age':
                valid = Number(value) >= 18 && Number(value) <= 99;
                break;
            case 'task4Phone':
                valid = validatePhone(value);
                break;
            case 'task4Country':
            case 'task4Role':
                valid = value !== '';
                break;
            case 'task4Company':
            case 'task4JobTitle':
                if (!field.required) {
                    valid = true;
                } else {
                    valid = value.length >= 2;
                }
                break;
            case 'task4Terms':
                valid = field.checked;
                break;
            default:
                valid = true;
        }
        field.classList.toggle('is-invalid', !valid);
        field.classList.toggle('is-valid', valid);
        return valid;
    }

    function updatePreview() {
        const data = {
            name: formFields.fullName.value || 'N/A',
            email: formFields.email.value || 'N/A',
            age: formFields.age.value || 'N/A',
            phone: formFields.phone.value || 'N/A',
            country: formFields.country.value || 'N/A',
            role: formFields.role.value || 'N/A',
            company: formFields.company.value || 'N/A',
            jobTitle: formFields.jobTitle.value || 'N/A',
            bio: formFields.bio.value || 'No bio provided.',
            interests: Array.from(selectedInterests).join(', ') || 'None',
            terms: formFields.terms.checked ? 'Agreed' : 'Not agreed'
        };
        previewContainer.innerHTML = `
            <div class="summary-item"><span class="summary-label">Name:</span> ${data.name}</div>
            <div class="summary-item"><span class="summary-label">Email:</span> ${data.email}</div>
            <div class="summary-item"><span class="summary-label">Age:</span> ${data.age}</div>
            <div class="summary-item"><span class="summary-label">Phone:</span> ${data.phone}</div>
            <div class="summary-item"><span class="summary-label">Country:</span> ${data.country}</div>
            <div class="summary-item"><span class="summary-label">Role:</span> ${data.role}</div>
            ${roleSelect.value === 'Employed' || roleSelect.value === 'Self-employed' ? `<div class="summary-item"><span class="summary-label">Company:</span> ${data.company}</div><div class="summary-item"><span class="summary-label">Job Title:</span> ${data.jobTitle}</div>` : ''}
            <div class="summary-item"><span class="summary-label">Interests:</span> ${data.interests}</div>
            <div class="summary-item"><span class="summary-label">Bio:</span> ${data.bio}</div>
            <div class="summary-item"><span class="summary-label">Terms:</span> ${data.terms}</div>
        `;
    }

    function handleInterestChipClick(event) {
        const button = event.currentTarget;
        const interest = button.dataset.interest;
        if (selectedInterests.has(interest)) {
            selectedInterests.delete(interest);
            button.classList.remove('btn-primary');
            button.classList.add('btn-outline-secondary');
        } else {
            selectedInterests.add(interest);
            button.classList.add('btn-primary');
            button.classList.remove('btn-outline-secondary');
        }
        updatePreview();
    }

    function handleInputChange(event) {
        const field = event.target;
        validateField(field);
        if (field === formFields.age) {
            updateAgeCategory();
        }
        if (field === formFields.password) {
            updatePasswordStrength();
        }
        if (field === formFields.role) {
            toggleEmploymentFields();
        }
        updatePreview();
    }

    function bindEvents() {
        Object.values(formFields).forEach(field => {
            if (!field) return;
            field.addEventListener('input', handleInputChange);
            field.addEventListener('blur', () => validateField(field));
        });
        roleSelect.addEventListener('change', handleInputChange);
        interestChips.forEach(chip => chip.addEventListener('click', handleInterestChipClick));
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            let allValid = true;
            Object.values(formFields).forEach(field => {
                if (!validateField(field)) {
                    allValid = false;
                }
            });

            if (employmentDetails.classList.contains('hidden') === false) {
                if (!validateField(companyInput) || !validateField(jobTitleInput)) {
                    allValid = false;
                }
            }

            if (!allValid) {
                window.location.hash = 'form';
                return;
            }
            window.location.hash = 'preview';
            updatePreview();
            previewContainer.insertAdjacentHTML('afterbegin', '<div class="alert alert-success">Form submitted successfully! Use the preview section to review your data.</div>');
        });

        form.addEventListener('reset', function () {
            selectedInterests.clear();
            interestChips.forEach(chip => {
                chip.classList.remove('btn-primary');
                chip.classList.add('btn-outline-secondary');
            });
            Object.values(formFields).forEach(field => {
                if (field) {
                    field.classList.remove('is-valid', 'is-invalid');
                }
            });
            updatePasswordStrength();
            updateAgeCategory();
            updatePreview();
            currentRoute.textContent = '#form';
            setTimeout(() => { if (window.location.hash === '#form') routeTo('form'); }, 10);
        });
    }

    function routeTo(route) {
        window.location.hash = `#${route}`;
    }

    function init() {
        initRouter();
        bindEvents();
        updatePasswordStrength();
        updatePreview();
        toggleEmploymentFields();
        updateAgeCategory();
    }

    init();
});