// Campus E-Voting System JavaScript

// Mock Data
let mockData = {
    users: [
        {
            studentId: '123456789',
            name: 'John Doe',
            email: 'john@university.edu',
            password: 'password123',
            hasVoted: {}
        },
        {
            studentId: '987654321',
            name: 'Jane Smith',
            email: 'jane@university.edu',
            password: 'password123',
            hasVoted: {}
        }
    ],
    admins: [
        {
            username: 'admin',
            password: 'admin123',
            securityCode: '123456'
        }
    ],
    elections: [
        {
            id: 1,
            title: 'Student Council President',
            description: 'Election for the Student Council President position',
            status: 'open',
            startDate: '2024-01-15T00:00',
            endDate: '2024-01-20T23:59',
            candidates: [
                { id: 1, name: 'Alice Johnson', photo: '👩', bio: 'Computer Science student passionate about student welfare' },
                { id: 2, name: 'Bob Wilson', photo: '👨', bio: 'Business major with leadership experience' }
            ],
            votes: { 1: 45, 2: 38 }
        },
        {
            id: 2,
            title: 'Class Representative - CS',
            description: 'Computer Science class representative election',
            status: 'upcoming',
            startDate: '2024-02-01T00:00',
            endDate: '2024-02-05T23:59',
            candidates: [
                { id: 3, name: 'Charlie Brown', photo: '🧑', bio: 'Senior CS student' },
                { id: 4, name: 'Diana Prince', photo: '👩', bio: 'Junior CS student' }
            ],
            votes: { 3: 0, 4: 0 }
        }
    ],
    currentUser: null,
    currentAdmin: null
};

// Utility Functions
function saveToStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function loadFromStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

function clearErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(el => {
        el.textContent = '';
        el.style.display = 'none';
    });
}

function showLoading(buttonId, show = true) {
    const button = document.getElementById(buttonId);
    const spinner = button.querySelector('.loading-spinner');
    const text = button.querySelector('.btn-text');
    
    if (show) {
        spinner.style.display = 'block';
        text.textContent = 'Please wait...';
        button.disabled = true;
    } else {
        spinner.style.display = 'none';
        text.textContent = button.dataset.originalText || 'Submit';
        button.disabled = false;
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    // Load data from storage or use mock data
    const savedData = loadFromStorage('votingSystemData');
    if (savedData) {
        mockData = { ...mockData, ...savedData };
    }
    
    // Initialize based on current page
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    switch (currentPage) {
        case 'index.html':
        case '':
            initLogin();
            break;
        case 'register.html':
            initRegister();
            break;
        case 'admin-login.html':
            initAdminLogin();
            break;
        case 'voter-dashboard.html':
            initVoterDashboard();
            break;
        case 'admin-dashboard.html':
            initAdminDashboard();
            break;
    }
});

// Login functionality
function initLogin() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', handleLogin);
}

async function handleLogin(e) {
    e.preventDefault();
    clearErrors();
    
    const studentId = document.getElementById('studentId').value.trim();
    const password = document.getElementById('password').value;
    
    // Validation
    if (!studentId) {
        showError('studentIdError', 'Student ID is required');
        return;
    }
    
    if (studentId.length !== 9 || !/^\d+$/.test(studentId)) {
        showError('studentIdError', 'Student ID must be exactly 9 digits');
        return;
    }
    
    if (!password) {
        showError('passwordError', 'Password is required');
        return;
    }
    
    showLoading('loginBtn');
    
    // Simulate API call
    setTimeout(() => {
        const user = mockData.users.find(u => u.studentId === studentId && u.password === password);
        
        if (user) {
            mockData.currentUser = user;
            saveToStorage('currentUser', user);
            window.location.href = 'voter-dashboard.html';
        } else {
            showError('passwordError', 'Invalid Student ID or password');
        }
        
        showLoading('loginBtn', false);
    }, 1500);
}

// Registration functionality
function initRegister() {
    generateCaptcha();
    
    const registerForm = document.getElementById('registerForm');
    const refreshBtn = document.getElementById('refreshCaptcha');
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    if (refreshBtn) {
        refreshBtn.addEventListener('click', generateCaptcha);
    }
}

let currentCaptcha = '';

function generateCaptcha() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    currentCaptcha = '';
    for (let i = 0; i < 6; i++) {
        currentCaptcha += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    const captchaDisplay = document.getElementById('captchaDisplay');
    if (captchaDisplay) {
        captchaDisplay.textContent = currentCaptcha;
    }
}

async function handleRegister(e) {
    e.preventDefault();
    clearErrors();
    
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const studentId = document.getElementById('studentIdReg').value.trim();
    const password = document.getElementById('passwordReg').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const captchaInput = document.getElementById('captchaInput').value.trim();
    
    let hasError = false;
    
    // Validation
    if (!fullName) {
        showError('fullNameError', 'Full name is required');
        hasError = true;
    }
    
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError('emailError', 'Valid email address is required');
        hasError = true;
    }
    
    if (!studentId || studentId.length !== 9 || !/^\d+$/.test(studentId)) {
        showError('studentIdRegError', 'Student ID must be exactly 9 digits');
        hasError = true;
    }
    
    if (!password || password.length < 6) {
        showError('passwordRegError', 'Password must be at least 6 characters');
        hasError = true;
    }
    
    if (password !== confirmPassword) {
        showError('confirmPasswordError', 'Passwords do not match');
        hasError = true;
    }
    
    if (captchaInput !== currentCaptcha) {
        showError('captchaError', 'Captcha code is incorrect');
        hasError = true;
    }
    
    // Check if user already exists
    const existingUser = mockData.users.find(u => u.studentId === studentId || u.email === email);
    if (existingUser) {
        if (existingUser.studentId === studentId) {
            showError('studentIdRegError', 'Student ID already registered');
        }
        if (existingUser.email === email) {
            showError('emailError', 'Email already registered');
        }
        hasError = true;
    }
    
    if (hasError) return;
    
    showLoading('registerBtn');
    
    // Simulate API call
    setTimeout(() => {
        const newUser = {
            studentId,
            name: fullName,
            email,
            password,
            hasVoted: {}
        };
        
        mockData.users.push(newUser);
        saveToStorage('votingSystemData', mockData);
        
        alert('Registration successful! You can now login with your credentials.');
        window.location.href = 'index.html';
    }, 2000);
}

// Admin Login
function initAdminLogin() {
    const adminLoginForm = document.getElementById('adminLoginForm');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', handleAdminLogin);
    }
}

async function handleAdminLogin(e) {
    e.preventDefault();
    clearErrors();
    
    const username = document.getElementById('adminUsername').value.trim();
    const password = document.getElementById('adminPassword').value;
    const securityCode = document.getElementById('adminCode').value.trim();
    
    if (!username) {
        showError('adminUsernameError', 'Username is required');
        return;
    }
    
    if (!password) {
        showError('adminPasswordError', 'Password is required');
        return;
    }
    
    if (!securityCode || securityCode.length !== 6) {
        showError('adminCodeError', 'Security code must be 6 digits');
        return;
    }
    
    showLoading('adminLoginBtn');
    
    setTimeout(() => {
        const admin = mockData.admins.find(a => 
            a.username === username && 
            a.password === password && 
            a.securityCode === securityCode
        );
        
        if (admin) {
            mockData.currentAdmin = admin;
            saveToStorage('currentAdmin', admin);
            window.location.href = 'admin-dashboard.html';
        } else {
            showError('adminCodeError', 'Invalid credentials or security code');
        }
        
        showLoading('adminLoginBtn', false);
    }, 1500);
}

// Voter Dashboard
function initVoterDashboard() {
    const currentUser = loadFromStorage('currentUser');
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }
    
    mockData.currentUser = currentUser;
    displayWelcomeMessage();
    loadElections();
    loadVotingHistory();
}

function displayWelcomeMessage() {
    const userInfo = document.getElementById('userInfo');
    const welcomeMessage = document.getElementById('welcomeMessage');
    
    if (userInfo) {
        userInfo.textContent = `Welcome, ${mockData.currentUser.name}!`;
    }
    
    if (welcomeMessage) {
        welcomeMessage.textContent = `Welcome, ${mockData.currentUser.name}!`;
    }
}

function loadElections() {
    const electionsGrid = document.getElementById('electionsGrid');
    if (!electionsGrid) return;
    
    electionsGrid.innerHTML = '';
    
    mockData.elections.forEach(election => {
        const hasVoted = mockData.currentUser.hasVoted[election.id];
        const electionCard = createElectionCard(election, hasVoted);
        electionsGrid.appendChild(electionCard);
    });
}

function createElectionCard(election, hasVoted) {
    const card = document.createElement('div');
    card.className = 'election-card';
    
    const statusClass = `status-${election.status}`;
    const statusText = election.status.charAt(0).toUpperCase() + election.status.slice(1);
    
    card.innerHTML = `
        <div class="election-header">
            <div>
                <div class="election-title">${election.title}</div>
            </div>
            <span class="election-status ${statusClass}">${statusText}</span>
        </div>
        <div class="election-info">
            <p>${election.description}</p>
            <p><strong>Start:</strong> ${formatDate(election.startDate)}</p>
            <p><strong>End:</strong> ${formatDate(election.endDate)}</p>
        </div>
        <div class="election-actions">
            ${election.status === 'open' && !hasVoted ? 
                `<button class="btn btn-primary" onclick="openVotingModal(${election.id})">Vote Now</button>` :
                `<button class="btn btn-secondary" disabled>
                    ${hasVoted ? 'Already Voted' : 
                      election.status === 'upcoming' ? 'Not Started' : 'Voting Closed'}
                </button>`
            }
        </div>
        <div class="vote-status ${hasVoted ? 'voted' : 'not-voted'}">
            <span>${hasVoted ? '✓ You have voted' : '○ Not voted yet'}</span>
        </div>
    `;
    
    return card;
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleString();
}

// Voting Modal Functions
let selectedCandidate = null;
let currentElection = null;

function openVotingModal(electionId) {
    currentElection = mockData.elections.find(e => e.id === electionId);
    if (!currentElection) return;
    
    const modal = document.getElementById('votingModal');
    const modalTitle = document.getElementById('modalElectionTitle');
    const candidatesList = document.getElementById('candidatesList');
    
    modalTitle.textContent = currentElection.title;
    candidatesList.innerHTML = '';
    selectedCandidate = null;
    
    currentElection.candidates.forEach(candidate => {
        const candidateItem = createCandidateItem(candidate);
        candidatesList.appendChild(candidateItem);
    });
    
    modal.style.display = 'flex';
    modal.classList.add('show');
    
    updateCastVoteButton();
}

function createCandidateItem(candidate) {
    const item = document.createElement('div');
    item.className = 'candidate-item';
    item.onclick = () => selectCandidate(candidate.id, item);
    
    item.innerHTML = `
        <div class="candidate-photo">${candidate.photo}</div>
        <div class="candidate-info">
            <h4>${candidate.name}</h4>
            <p>${candidate.bio}</p>
        </div>
        <input type="radio" name="candidate" value="${candidate.id}" class="candidate-radio">
    `;
    
    return item;
}

function selectCandidate(candidateId, element) {
    // Remove previous selection
    document.querySelectorAll('.candidate-item').forEach(item => {
        item.classList.remove('selected');
        item.querySelector('.candidate-radio').checked = false;
    });
    
    // Select current candidate
    element.classList.add('selected');
    element.querySelector('.candidate-radio').checked = true;
    selectedCandidate = candidateId;
    
    updateCastVoteButton();
}

function updateCastVoteButton() {
    const castVoteBtn = document.getElementById('castVoteBtn');
    castVoteBtn.disabled = !selectedCandidate;
}

function closeVotingModal() {
    const modal = document.getElementById('votingModal');
    modal.style.display = 'none';
    modal.classList.remove('show');
    selectedCandidate = null;
    currentElection = null;
}

function showConfirmation() {
    if (!selectedCandidate || !currentElection) return;
    
    const candidate = currentElection.candidates.find(c => c.id === selectedCandidate);
    const confirmationText = document.getElementById('confirmationText');
    const confirmationModal = document.getElementById('confirmationModal');
    
    confirmationText.textContent = `Are you sure you want to vote for ${candidate.name}? This action cannot be undone.`;
    
    confirmationModal.style.display = 'flex';
    confirmationModal.classList.add('show');
}

function closeConfirmationModal() {
    const modal = document.getElementById('confirmationModal');
    modal.style.display = 'none';
    modal.classList.remove('show');
}

function submitVote() {
    if (!selectedCandidate || !currentElection) return;
    
    // Record the vote
    mockData.currentUser.hasVoted[currentElection.id] = selectedCandidate;
    currentElection.votes[selectedCandidate] = (currentElection.votes[selectedCandidate] || 0) + 1;
    
    // Update storage
    saveToStorage('currentUser', mockData.currentUser);
    saveToStorage('votingSystemData', mockData);
    
    // Close modals and show success
    closeConfirmationModal();
    closeVotingModal();
    
    const successModal = document.getElementById('successModal');
    successModal.style.display = 'flex';
    successModal.classList.add('show');
    
    // Reload elections to reflect changes
    setTimeout(() => {
        loadElections();
        loadVotingHistory();
    }, 500);
}

function closeSuccessModal() {
    const modal = document.getElementById('successModal');
    modal.style.display = 'none';
    modal.classList.remove('show');
}

function loadVotingHistory() {
    const votingHistory = document.getElementById('votingHistory');
    if (!votingHistory) return;
    
    votingHistory.innerHTML = '';
    
    const votedElections = mockData.elections.filter(e => mockData.currentUser.hasVoted[e.id]);
    
    if (votedElections.length === 0) {
        votingHistory.innerHTML = '<p>No voting history yet.</p>';
        return;
    }
    
    votedElections.forEach(election => {
        const candidateId = mockData.currentUser.hasVoted[election.id];
        const candidate = election.candidates.find(c => c.id === candidateId);
        
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        historyItem.innerHTML = `
            <div class="history-info">
                <h4>${election.title}</h4>
                <p>Voted for: ${candidate ? candidate.name : 'Unknown'}</p>
            </div>
            <div class="history-status voted">Voted</div>
        `;
        
        votingHistory.appendChild(historyItem);
    });
}

// Admin Dashboard
function initAdminDashboard() {
    const currentAdmin = loadFromStorage('currentAdmin');
    if (!currentAdmin) {
        window.location.href = 'admin-login.html';
        return;
    }
    
    mockData.currentAdmin = currentAdmin;
    loadAdminData();
    setupAdminEventListeners();
}

function setupAdminEventListeners() {
    // Add Election Form
    const addElectionForm = document.getElementById('addElectionForm');
    if (addElectionForm) {
        addElectionForm.addEventListener('submit', handleAddElection);
    }
    
    // Add Candidate Form
    const addCandidateForm = document.getElementById('addCandidateForm');
    if (addCandidateForm) {
        addCandidateForm.addEventListener('submit', handleAddCandidate);
    }
}

function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Add active class to clicked nav item
    event.target.classList.add('active');
    
    // Load section-specific data
    switch(sectionName) {
        case 'overview':
            loadOverviewData();
            break;
        case 'elections':
            loadElectionsTable();
            break;
        case 'candidates':
            loadCandidatesData();
            break;
        case 'results':
            loadResultsData();
            break;
    }
}

function loadAdminData() {
    loadOverviewData();
    loadElectionsTable();
    loadCandidatesData();
    loadResultsData();
}

function loadOverviewData() {
    const totalVoters = document.getElementById('totalVoters');
    const totalVotes = document.getElementById('totalVotes');
    const activeElections = document.getElementById('activeElections');
    const participationRate = document.getElementById('participationRate');
    const recentActivity = document.getElementById('recentActivity');
    
    // Calculate stats
    const votersCount = mockData.users.length;
    const votesCount = mockData.elections.reduce((total, election) => {
        return total + Object.values(election.votes).reduce((sum, votes) => sum + votes, 0);
    }, 0);
    const activeElectionsCount = mockData.elections.filter(e => e.status === 'open').length;
    const participation = votersCount > 0 ? Math.round((votesCount / votersCount) * 100) : 0;
    
    if (totalVoters) totalVoters.textContent = votersCount;
    if (totalVotes) totalVotes.textContent = votesCount;
    if (activeElections) activeElections.textContent = activeElectionsCount;
    if (participationRate) participationRate.textContent = `${participation}%`;
    
    // Load recent activity
    if (recentActivity) {
        recentActivity.innerHTML = `
            <div class="activity-item">
                <div class="activity-icon">🗳️</div>
                <div class="activity-content">
                    <h4>New votes recorded</h4>
                    <p>Recent voting activity in ongoing elections</p>
                </div>
                <div class="activity-time">Just now</div>
            </div>
            <div class="activity-item">
                <div class="activity-icon">👥</div>
                <div class="activity-content">
                    <h4>New user registrations</h4>
                    <p>Students continue to register for voting</p>
                </div>
                <div class="activity-time">2 hours ago</div>
            </div>
        `;
    }
}

function loadElectionsTable() {
    const tableBody = document.getElementById('electionsTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    mockData.elections.forEach(election => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${election.title}</td>
            <td><span class="election-status status-${election.status}">${election.status}</span></td>
            <td>${formatDate(election.startDate)}</td>
            <td>${formatDate(election.endDate)}</td>
            <td>
                <button class="btn btn-primary" onclick="editElection(${election.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteElection(${election.id})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function loadCandidatesData() {
    const candidatesGrid = document.getElementById('candidatesGrid');
    const electionFilter = document.getElementById('electionFilter');
    const candidateElectionSelect = document.getElementById('candidateElection');
    
    // Populate election filter
    if (electionFilter) {
        electionFilter.innerHTML = '<option value="">All Elections</option>';
        mockData.elections.forEach(election => {
            electionFilter.innerHTML += `<option value="${election.id}">${election.title}</option>`;
        });
    }
    
    // Populate candidate election select
    if (candidateElectionSelect) {
        candidateElectionSelect.innerHTML = '<option value="">Select an Election</option>';
        mockData.elections.forEach(election => {
            candidateElectionSelect.innerHTML += `<option value="${election.id}">${election.title}</option>`;
        });
    }
    
    filterCandidates();
}

function filterCandidates() {
    const candidatesGrid = document.getElementById('candidatesGrid');
    const filterValue = document.getElementById('electionFilter')?.value;
    
    if (!candidatesGrid) return;
    
    candidatesGrid.innerHTML = '';
    
    let electionsToShow = mockData.elections;
    if (filterValue) {
        electionsToShow = mockData.elections.filter(e => e.id.toString() === filterValue);
    }
    
    electionsToShow.forEach(election => {
        election.candidates.forEach(candidate => {
            const candidateCard = document.createElement('div');
            candidateCard.className = 'candidate-card';
            
            candidateCard.innerHTML = `
                <div class="candidate-photo">${candidate.photo}</div>
                <h4>${candidate.name}</h4>
                <p><strong>Election:</strong> ${election.title}</p>
                <p>${candidate.bio}</p>
                <button class="btn btn-danger" onclick="deleteCandidate(${election.id}, ${candidate.id})">Remove</button>
            `;
            
            candidatesGrid.appendChild(candidateCard);
        });
    });
}

function loadResultsData() {
    const resultsElectionSelect = document.getElementById('resultsElectionSelect');
    
    if (resultsElectionSelect) {
        resultsElectionSelect.innerHTML = '<option value="">Select an Election</option>';
        mockData.elections.forEach(election => {
            resultsElectionSelect.innerHTML += `<option value="${election.id}">${election.title}</option>`;
        });
    }
}

function loadResults() {
    const electionId = document.getElementById('resultsElectionSelect')?.value;
    const resultsContainer = document.getElementById('resultsContainer');
    
    if (!electionId || !resultsContainer) return;
    
    const election = mockData.elections.find(e => e.id.toString() === electionId);
    if (!election) return;
    
    // Load results table
    const resultsTableBody = document.getElementById('resultsTableBody');
    if (resultsTableBody) {
        resultsTableBody.innerHTML = '';
        
        const totalVotes = Object.values(election.votes).reduce((sum, votes) => sum + votes, 0);
        
        election.candidates.forEach(candidate => {
            const votes = election.votes[candidate.id] || 0;
            const percentage = totalVotes > 0 ? ((votes / totalVotes) * 100).toFixed(1) : '0.0';
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${candidate.name}</td>
                <td>${votes}</td>
                <td>${percentage}%</td>
            `;
            resultsTableBody.appendChild(row);
        });
    }
    
    // Create simple chart visualization
    createResultsChart(election);
}

function createResultsChart(election) {
    const canvas = document.getElementById('resultsChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = 400;
    canvas.height = 300;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const totalVotes = Object.values(election.votes).reduce((sum, votes) => sum + votes, 0);
    if (totalVotes === 0) {
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('No votes yet', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    // Draw bar chart
    const barWidth = 60;
    const barSpacing = 20;
    const maxBarHeight = 200;
    const maxVotes = Math.max(...Object.values(election.votes));
    
    election.candidates.forEach((candidate, index) => {
        const votes = election.votes[candidate.id] || 0;
        const barHeight = (votes / maxVotes) * maxBarHeight;
        const x = 50 + index * (barWidth + barSpacing);
        const y = canvas.height - 50 - barHeight;
        
        // Draw bar
        ctx.fillStyle = `hsl(${index * 60}, 70%, 50%)`;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Draw candidate name
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(candidate.name, x + barWidth / 2, canvas.height - 30);
        
        // Draw vote count
        ctx.fillText(votes.toString(), x + barWidth / 2, y - 10);
    });
}

// Modal Functions for Admin
function showAddElectionModal() {
    const modal = document.getElementById('addElectionModal');
    modal.style.display = 'flex';
    modal.classList.add('show');
}

function closeAddElectionModal() {
    const modal = document.getElementById('addElectionModal');
    modal.style.display = 'none';
    modal.classList.remove('show');
    document.getElementById('addElectionForm').reset();
}

function showAddCandidateModal() {
    const modal = document.getElementById('addCandidateModal');
    modal.style.display = 'flex';
    modal.classList.add('show');
}

function closeAddCandidateModal() {
    const modal = document.getElementById('addCandidateModal');
    modal.style.display = 'none';
    modal.classList.remove('show');
    document.getElementById('addCandidateForm').reset();
}

function handleAddElection(e) {
    e.preventDefault();
    
    const title = document.getElementById('electionTitle').value.trim();
    const description = document.getElementById('electionDescription').value.trim();
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    if (!title || !startDate || !endDate) {
        alert('Please fill in all required fields');
        return;
    }
    
    const newElection = {
        id: Date.now(),
        title,
        description,
        status: 'upcoming',
        startDate,
        endDate,
        candidates: [],
        votes: {}
    };
    
    mockData.elections.push(newElection);
    saveToStorage('votingSystemData', mockData);
    
    closeAddElectionModal();
    loadElectionsTable();
    loadCandidatesData();
    loadResultsData();
    
    alert('Election created successfully!');
}

function handleAddCandidate(e) {
    e.preventDefault();
    
    const name = document.getElementById('candidateName').value.trim();
    const electionId = parseInt(document.getElementById('candidateElection').value);
    const bio = document.getElementById('candidateBio').value.trim();
    
    if (!name || !electionId) {
        alert('Please fill in all required fields');
        return;
    }
    
    const election = mockData.elections.find(e => e.id === electionId);
    if (!election) {
        alert('Election not found');
        return;
    }
    
    const newCandidate = {
        id: Date.now(),
        name,
        photo: '👤', // Default photo
        bio: bio || 'No biography provided'
    };
    
    election.candidates.push(newCandidate);
    election.votes[newCandidate.id] = 0;
    
    saveToStorage('votingSystemData', mockData);
    
    closeAddCandidateModal();
    loadCandidatesData();
    
    alert('Candidate added successfully!');
}

function editElection(electionId) {
    alert('Edit functionality would be implemented here');
}

function deleteElection(electionId) {
    if (confirm('Are you sure you want to delete this election?')) {
        mockData.elections = mockData.elections.filter(e => e.id !== electionId);
        saveToStorage('votingSystemData', mockData);
        loadElectionsTable();
        loadCandidatesData();
        loadResultsData();
        alert('Election deleted successfully!');
    }
}

function deleteCandidate(electionId, candidateId) {
    if (confirm('Are you sure you want to remove this candidate?')) {
        const election = mockData.elections.find(e => e.id === electionId);
        if (election) {
            election.candidates = election.candidates.filter(c => c.id !== candidateId);
            delete election.votes[candidateId];
            saveToStorage('votingSystemData', mockData);
            loadCandidatesData();
            alert('Candidate removed successfully!');
        }
    }
}

// Logout Function
function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentAdmin');
    window.location.href = 'index.html';
}

// Click outside modal to close
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
        e.target.classList.remove('show');
    }
});