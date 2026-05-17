// API Base URL
const API_BASE = 'http://localhost:3000';

// DOM Elements
const createPollForm = document.getElementById('createPollForm');
const pollQuestion = document.getElementById('pollQuestion');
const pollsContainer = document.getElementById('pollsContainer');
const resultsContainer = document.getElementById('resultsContainer');
const addOptionBtn = document.getElementById('addOptionBtn');
const additionalOptions = document.getElementById('additionalOptions');

// Template Elements
const pollTemplate = document.getElementById('pollTemplate');
const optionTemplate = document.getElementById('optionTemplate');
const resultTemplate = document.getElementById('resultTemplate');
const resultBarTemplate = document.getElementById('resultBarTemplate');

// Global state
let polls = [];
let optionCount = 2;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadPolls();
    loadResults();
    setInterval(loadResults, 2000); // Auto-refresh results every 2 seconds
});

function setupEventListeners() {
    createPollForm.addEventListener('submit', handleCreatePoll);
    addOptionBtn.addEventListener('click', addOptionField);
}

// Add new option field
function addOptionField() {
    if (optionCount >= 10) {
        showNotification('Maximum 10 options allowed', 'warning');
        return;
    }

    optionCount++;
    const optionDiv = document.createElement('div');
    optionDiv.className = 'form-group';
    optionDiv.innerHTML = `
        <div class="form-group">
            <input 
                type="text" 
                class="poll-option" 
                placeholder="Option ${optionCount}" 
                maxlength="100"
            >
            <button type="button" class="btn btn-danger" onclick="this.parentElement.remove(); window.optionCount--;">Remove</button>
        </div>
    `;
    additionalOptions.appendChild(optionDiv);
}

// Create new poll
async function handleCreatePoll(e) {
    e.preventDefault();

    const question = pollQuestion.value.trim();
    const optionInputs = document.querySelectorAll('.poll-option');
    const options = Array.from(optionInputs)
        .map(input => input.value.trim())
        .filter(val => val);

    if (!question) {
        showNotification('Please enter a question', 'warning');
        return;
    }

    if (options.length < 2) {
        showNotification('Please provide at least 2 options', 'warning');
        return;
    }

    try {
        showNotification('Creating poll...', 'info');
        const response = await fetch(`${API_BASE}/poll/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question, options })
        });

        if (!response.ok) throw new Error('Failed to create poll');

        const data = await response.json();
        showNotification('Poll created successfully!', 'success');

        // Reset form
        createPollForm.reset();
        optionCount = 2;
        additionalOptions.innerHTML = '';

        // Reload polls
        loadPolls();
        loadResults();
    } catch (error) {
        console.error('Error creating poll:', error);
        showNotification('Error creating poll', 'error');
    }
}

// Load all active polls
async function loadPolls() {
    try {
        const response = await fetch(`${API_BASE}/poll/list`);
        if (!response.ok) throw new Error('Failed to load polls');

        const data = await response.json();
        polls = data.polls || [];

        if (polls.length === 0) {
            pollsContainer.innerHTML = '<div class="loading">No active polls yet. Create one!</div>';
            return;
        }

        pollsContainer.innerHTML = '';
        polls.forEach(poll => renderPoll(poll));
    } catch (error) {
        console.error('Error loading polls:', error);
        pollsContainer.innerHTML = '<div class="loading">Error loading polls</div>';
    }
}

// Render individual poll
function renderPoll(poll) {
    const pollCard = pollTemplate.content.cloneNode(true);
    const optionsContainer = pollCard.querySelector('.poll-options');

    pollCard.querySelector('.poll-question').textContent = poll.question;
    pollCard.querySelector('.poll-id').textContent = `ID: ${poll.id}`;

    const totalVotes = Object.values(poll.votes).reduce((a, b) => a + b, 0);
    pollCard.querySelector('.total-votes').textContent = `Total Votes: ${totalVotes}`;

    poll.options.forEach((option, index) => {
        const optionBtn = optionTemplate.content.cloneNode(true);
        const btn = optionBtn.querySelector('.poll-option-btn');

        optionBtn.querySelector('.option-text').textContent = option;
        optionBtn.querySelector('.option-votes').textContent = poll.votes[option] || 0;

        btn.addEventListener('click', () => votePoll(poll.id, option, btn));

        optionsContainer.appendChild(optionBtn);
    });

    pollsContainer.appendChild(pollCard);
}

// Vote on poll
async function votePoll(pollId, option, btnElement) {
    try {
        btnElement.disabled = true;
        btnElement.style.opacity = '0.6';

        const response = await fetch(`${API_BASE}/poll/${pollId}/vote`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ option })
        });

        if (!response.ok) throw new Error('Failed to vote');

        showNotification('Vote recorded!', 'success');
        loadPolls();
        loadResults();
    } catch (error) {
        console.error('Error voting:', error);
        showNotification('Error recording vote', 'error');
    } finally {
        btnElement.disabled = false;
        btnElement.style.opacity = '1';
    }
}

// Load poll results
async function loadResults() {
    try {
        const response = await fetch(`${API_BASE}/poll/results`);
        if (!response.ok) throw new Error('Failed to load results');

        const data = await response.json();
        const results = data.results || [];

        if (results.length === 0) {
            resultsContainer.innerHTML = '<div class="loading">No results yet</div>';
            return;
        }

        resultsContainer.innerHTML = '';
        results.forEach(result => renderResult(result));
    } catch (error) {
        console.error('Error loading results:', error);
        resultsContainer.innerHTML = '<div class="loading">Error loading results</div>';
    }
}

// Render poll results
function renderResult(result) {
    const resultCard = resultTemplate.content.cloneNode(true);
    const resultsList = resultCard.querySelector('.results-list');

    resultCard.querySelector('.result-question').textContent = result.question;
    resultCard.querySelector('.result-id').textContent = `ID: ${result.id}`;

    const totalVotes = Object.values(result.votes).reduce((a, b) => a + b, 0);
    resultCard.querySelector('.total-result-votes').textContent = `Total Votes: ${totalVotes}`;

    result.options.forEach(option => {
        const votes = result.votes[option] || 0;
        const percentage = totalVotes > 0 ? ((votes / totalVotes) * 100).toFixed(1) : 0;

        const resultBar = resultBarTemplate.content.cloneNode(true);
        resultBar.querySelector('.result-option-text').textContent = option;
        resultBar.querySelector('.result-percentage').textContent = `${percentage}%`;
        resultBar.querySelector('.result-count').textContent = `${votes} ${votes === 1 ? 'vote' : 'votes'}`;

        const fillBar = resultBar.querySelector('.result-fill');
        fillBar.style.width = `${percentage}%`;

        resultsList.appendChild(resultBar);
    });

    resultsContainer.appendChild(resultCard);
}

// Notification system
function showNotification(message, type = 'info') {
    // Simple notification (you can enhance with a toast library)
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : type === 'warning' ? '#f59e0b' : '#6366f1'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        animation: slideDown 0.3s ease-out;
        font-weight: 500;
        max-width: 300px;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideUp 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Polling for live updates
function startLivePolling() {
    setInterval(() => {
        loadPolls();
        loadResults();
    }, 3000);
}

// Start auto-refresh on page load
startLivePolling();
