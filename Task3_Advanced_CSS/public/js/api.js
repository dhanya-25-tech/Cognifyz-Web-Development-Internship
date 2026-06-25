document.addEventListener('DOMContentLoaded', function () {
    const apiStatusBadge = document.getElementById('apiStatusBadge');
    const apiRefreshBtn = document.getElementById('apiRefresh');
    const apiCreateSampleBtn = document.getElementById('apiCreateSample');
    const apiMessage = document.getElementById('apiMessage');
    const apiSummary = document.getElementById('apiSummary');
    const apiSubmissionList = document.getElementById('apiSubmissionList');

    if (!apiStatusBadge || !apiRefreshBtn || !apiCreateSampleBtn) {
        return;
    }

    const apiBase = '/api';

    async function updateApiStatus() {
        try {
            const response = await fetch(`${apiBase}/status`);
            const data = await response.json();
            if (response.ok) {
                apiStatusBadge.textContent = `Online • ${data.totalSubmissions} submissions`;
                apiStatusBadge.classList.remove('bg-danger');
                apiStatusBadge.classList.add('bg-info');
            } else {
                throw new Error(data.message || 'Service unavailable');
            }
        } catch (error) {
            apiStatusBadge.textContent = 'API Unavailable';
            apiStatusBadge.classList.remove('bg-info');
            apiStatusBadge.classList.add('bg-danger');
            showMessage('Could not reach API. Please check the server.', 'danger');
        }
    }

    function showMessage(message, type = 'info') {
        if (!apiMessage) return;
        apiMessage.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        `;
    }

    function createSummaryCard(title, value, icon, color = 'primary') {
        return `
            <div class="col-md-3">
                <div class="card border-0 shadow-sm h-100">
                    <div class="card-body">
                        <div class="d-flex align-items-center justify-content-between mb-3">
                            <div>
                                <h5 class="card-title mb-1">${title}</h5>
                                <p class="card-text text-muted mb-0">${value}</p>
                            </div>
                            <div class="text-${color} fs-3">
                                <i class="fas ${icon}"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function createSubmissionCard(submission) {
        const interestBadges = submission.interests && submission.interests.length > 0
            ? submission.interests.map(interest => `<span class="badge bg-secondary me-1 mb-1">${interest}</span>`).join('')
            : '<span class="text-muted">No interests</span>';

        return `
            <div class="col-md-6 col-lg-4" data-id="${submission.id}">
                <div class="card h-100 shadow-sm border-0">
                    <div class="card-body d-flex flex-column">
                        <div class="mb-3 d-flex justify-content-between align-items-start">
                            <div>
                                <h5 class="card-title mb-1">${submission.fullName}</h5>
                                <small class="text-muted">@${submission.username}</small>
                            </div>
                            <span class="badge bg-success">#${submission.id}</span>
                        </div>
                        <p class="card-text text-muted mb-2">${submission.email}</p>
                        <p class="card-text mb-2">${submission.bio.substring(0, 90)}${submission.bio.length > 90 ? '...' : ''}</p>
                        <div class="mb-3">${interestBadges}</div>
                        <div class="mt-auto d-flex gap-2">
                            <a href="/submission/${submission.id}" class="btn btn-sm btn-outline-primary w-100">View</a>
                            <button class="btn btn-sm btn-outline-danger w-100 api-delete-btn" data-id="${submission.id}">Delete</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    async function fetchSubmissions() {
        try {
            const response = await fetch(`${apiBase}/submissions`);
            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Failed to load submissions');
            }

            const submissions = (data.submissions || []).map(submission => ({
                ...submission,
                interests: Array.isArray(submission.interests)
                    ? submission.interests
                    : submission.interests
                        ? [submission.interests]
                        : []
            }));

            renderApiSummary(submissions);
            renderApiSubmissions(submissions);

            if (submissions.length === 0) {
                showMessage('The API has no submissions yet. Use the sample button to add one.', 'warning');
            }
        } catch (error) {
            showMessage(`Error loading API submissions: ${error.message}`, 'danger');
        }
    }

    function renderApiSummary(submissions) {
        if (!apiSummary) return;

        const total = submissions.length;
        const newsletterCount = submissions.filter(s => s.newsletter).length;
        const countries = Array.from(new Set(submissions.map(s => s.country))).length;
        const latest = submissions[0] ? `#${submissions[0].id} · ${submissions[0].username}` : 'None yet';

        apiSummary.innerHTML = `
            ${createSummaryCard('Total Entries', total, 'fa-list', 'primary')}
            ${createSummaryCard('Newsletter', newsletterCount, 'fa-envelope-open-text', 'success')}
            ${createSummaryCard('Unique Countries', countries, 'fa-globe', 'info')}
            ${createSummaryCard('Latest Entry', latest, 'fa-clock', 'warning')}
        `;
    }

    function renderApiSubmissions(submissions) {
        if (!apiSubmissionList) return;
        if (submissions.length === 0) {
            apiSubmissionList.innerHTML = `<div class="col-12"><div class="alert alert-light">No submissions available via API.</div></div>`;
            return;
        }

        apiSubmissionList.innerHTML = submissions.map(createSubmissionCard).join('');
        bindDeleteButtons();
    }

    function bindDeleteButtons() {
        const deleteButtons = document.querySelectorAll('.api-delete-btn');
        deleteButtons.forEach(button => {
            button.addEventListener('click', async (event) => {
                const id = event.currentTarget.dataset.id;
                await deleteSubmission(id);
            });
        });
    }

    async function deleteSubmission(id) {
        if (!confirm('Delete this submission from the API?')) {
            return;
        }

        try {
            const response = await fetch(`${apiBase}/submission/${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Delete failed');
            }

            showMessage(`Submission ${id} deleted successfully.`, 'success');
            await updateApiStatus();
            await fetchSubmissions();
        } catch (error) {
            showMessage(`Could not delete submission: ${error.message}`, 'danger');
        }
    }

    async function createSampleSubmission() {
        const sample = {
            username: `sample_user_${Date.now() % 10000}`,
            email: `sample${Date.now() % 10000}@example.com`,
            fullName: 'Sample User',
            age: 28,
            country: 'United States',
            gender: 'Prefer not to say',
            bio: 'This is a sample submission created using the API client. It demonstrates server-client communication.',
            interests: ['Design', 'Coding'],
            newsletter: true
        };

        try {
            const response = await fetch(`${apiBase}/submissions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(sample)
            });
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.errors ? data.errors.join(', ') : data.message || 'Create failed');
            }

            showMessage('Sample submission created successfully via API.', 'success');
            await updateApiStatus();
            await fetchSubmissions();
        } catch (error) {
            showMessage(`Could not create sample submission: ${error.message}`, 'danger');
        }
    }

    apiRefreshBtn.addEventListener('click', async () => {
        await updateApiStatus();
        await fetchSubmissions();
    });

    apiCreateSampleBtn.addEventListener('click', async () => {
        await createSampleSubmission();
    });

    updateApiStatus();
    fetchSubmissions();
});
