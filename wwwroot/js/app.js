const API_URL = window.location.origin + '/api';
let currentUser = null;
let authToken = null;
let returnPage = 'home'; // Default return page for edits

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
});

function checkAuth() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
        authToken = token;
        currentUser = JSON.parse(user);
        updateNavigation();
        if (window.location.hash) {
            showPage(window.location.hash.substring(1));
        } else {
            showPage('home'); // Default to home in new design
        }
    } else {
        updateNavigation();
        showPage('home');
    }
}

function updateNavigation() {
    const navContainer = document.getElementById('topHeaderNav');
    const adminActions = document.getElementById('homeAdminActions');

    if (!navContainer) return;

    document.body.classList.toggle('user-logged-in', !!currentUser);

    let html = '';

    // Common Public/Home Link
    html += `
        <a href="#" onclick="showPage('home')" class="nav-link-custom">
            <i class="fas fa-home"></i> Accueil
        </a>
    `;

    if (currentUser) {
        if (adminActions) {
            adminActions.style.display = currentUser.role === 'Admin' ? 'block' : 'none';
        }

        // 1. NAME + ROLE (Icon)
        html += `
            <div class="nav-link-custom" style="cursor: default; color: #2e7d32;">
                <i class="fas fa-user-circle"></i> 
                <span class="small">${currentUser.firstName} (${currentUser.role})</span>
            </div>
        `;

        // 2. ACTION LINKS (Order depends on Role)
        if (currentUser.role === 'Admin') {
            // Admin Order: Dashboard -> Créer Don -> Créer Event -> Contact -> Messages -> Mon Espace
            html += `
                <a href="#" onclick="showPage('dashboard')" class="nav-link-custom">
                    <i class="fas fa-chart-line"></i> Tableau de bord
                </a>
                <a href="#" onclick="showPage('make-don')" class="nav-link-custom">
                    <i class="fas fa-hand-holding-heart"></i> Créer un don
                </a>
                <a href="#" onclick="showPage('admin-create-event')" class="nav-link-custom">
                    <i class="fas fa-calendar-plus"></i> Créer un événement
                </a>
                 <a href="#" onclick="showPage('contact')" class="nav-link-custom">
                    <i class="fas fa-envelope"></i> Contact
                </a>
                <a href="#" onclick="showPage('messages')" class="nav-link-custom">
                    <i class="fas fa-inbox"></i> Boîte de réception
                </a>
                <a href="#" onclick="showPage('profile')" class="nav-link-custom">
                    <i class="fas fa-user-cog"></i> Mon espace
                </a>
            `;
        } else {
            // User Order: Faire Don -> Contact -> Mon Espace
            html += `
                 <a href="#" onclick="showPage('make-don')" class="nav-link-custom">
                    <i class="fas fa-hand-holding-heart"></i> Faire un don
                </a>
                 <a href="#" onclick="showPage('contact')" class="nav-link-custom">
                    <i class="fas fa-envelope"></i> Contact
                </a>
                <a href="#" onclick="showPage('profile')" class="nav-link-custom">
                    <i class="fas fa-user-cog"></i> Mon espace
                </a>
            `;
        }

        // 3. LOGOUT (Always last)
        html += `
            <a href="#" onclick="logout()" class="nav-link-custom">
                <i class="fas fa-sign-out-alt"></i> Déconnexion
            </a>
        `;

    } else {
        // Guest Actions
        if (adminActions) adminActions.style.display = 'none';

        html += `
            <a href="#" onclick="showPage('login')" class="nav-link-custom">
                <i class="fas fa-sign-in-alt"></i> Connexion
            </a>
            <a href="#" onclick="showPage('register')" class="nav-link-custom">
                <i class="fas fa-user-plus"></i> Inscription
            </a>
        `;
    }

    navContainer.innerHTML = html;
}

function showPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Show target page
    const page = document.getElementById(pageName);
    if (page) {
        page.classList.add('active');

        // Load specific page data
        if (pageName === 'home') {
            loadHomeData();
        } else if (pageName === 'dashboard') {
            loadDashboard();
        } else if (pageName === 'dons') {
            loadDons();
        } else if (pageName === 'messages') {
            loadMessagesPage();
        } else if (pageName === 'profile') {
            loadProfile();
        } else if (pageName === 'events') {
            loadEvents();
        } else if (pageName === 'contact') {
            // Static form, maybe clear validation
        }
    }
    window.scrollTo(0, 0);
}

// === NEW HOME PAGE DATA LOADER ===
async function loadHomeData() {
    const donsContainer = document.getElementById('homeDonsList');
    const eventsContainer = document.getElementById('homeEventsList');

    // Clear previous or show loading
    // donsContainer.innerHTML = '...'; 

    try {
        let headers = {};
        if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

        const donsRes = await fetch(`${API_URL}/dons`, { headers });
        if (donsRes.ok) {
            const dons = await donsRes.json();
            renderHomeDons(dons);
        } else {
            donsContainer.innerHTML = '<div class="col-12 text-center p-4 text-muted">Connectez-vous pour voir les dons.</div>';
        }

        const eventsRes = await fetch(`${API_URL}/events`, { headers });
        if (eventsRes.ok) {
            const events = await eventsRes.json();
            renderHomeEvents(events);
        } else {
            eventsContainer.innerHTML = '<div class="col-12 text-center p-4 text-muted">Connectez-vous pour voir les événements.</div>';
        }

    } catch (error) {
        console.error("Error loading home data", error);
    }
}

function renderHomeDons(dons) {
    const container = document.getElementById('homeDonsList');
    if (!container) return;

    if (dons.length === 0) {
        container.innerHTML = '<p class="text-center text-muted">Aucun don enregistré pour l\'instant.</p>';
        return;
    }

    let html = '';
    dons.forEach(don => {
        const isAdmin = currentUser && currentUser.role === 'Admin';
        html += `
            <div class="col-md-4 mb-4">
                <div class="card h-100 shadow-sm border-0">
                    <div class="card-body">
                        <h5 class="card-title text-success">${don.title}</h5>
                        <p class="card-text text-muted">${don.description || 'Pas de description'}</p>
                        <p class="card-text fw-bold">${don.category || 'Divers'} - ${don.amount ? don.amount + '€' : 'Don matériel'}</p>
                        
                        ${isAdmin ? `
                            <div class="mt-3 pt-3 border-top">
                                <button onclick="editDon('${don.id}')" class="btn btn-warning btn-sm me-1">
                                    <i class="fas fa-edit"></i> Modifier
                                </button>
                                <button onclick="deleteDon('${don.id}')" class="btn btn-danger btn-sm">
                                    <i class="fas fa-trash"></i> Supprimer
                                </button>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

function renderHomeEvents(events) {
    const container = document.getElementById('homeEventsList');
    if (!container) return;

    if (events.length === 0) {
        container.innerHTML = '<p class="text-center text-muted">Aucun événement enregistré.</p>';
        return;
    }

    let html = '';
    events.forEach(event => {
        const isAdmin = currentUser && currentUser.role === 'Admin';
        const isRegistered = currentUser && event.registeredUsers && event.registeredUsers.includes(currentUser.id);

        html += `
            <div class="col-md-4 mb-4">
                <div class="card h-100 shadow-sm border-0">
                    <div class="card-body">
                        <h5 class="card-title text-success">${event.title}</h5>
                        <p class="card-text text-muted small"><i class="fas fa-map-marker-alt"></i> ${event.location} | <i class="far fa-calendar-alt"></i> ${new Date(event.eventDate).toLocaleDateString()}</p>
                        <p class="card-text">${event.description || ''}</p>
                        
                        ${isAdmin ? `
                            <div class="mb-2">
                                <button onclick="editEvent('${event.id}')" class="btn btn-warning btn-sm me-1">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button onclick="deleteEvent('${event.id}')" class="btn btn-danger btn-sm">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        ` : ''}

                        ${currentUser ? (
                isRegistered ?
                    `<button onclick="unregisterEvent('${event.id}')" class="btn btn-outline-danger btn-sm w-100">
                                <i class="fas fa-times"></i> Se désinscrire
                             </button>`
                    :
                    `<button onclick="registerEvent('${event.id}')" class="btn btn-success btn-sm w-100">
                                <i class="fas fa-check"></i> S'inscrire
                             </button>`
            ) : `
                            <button onclick="showPage('login')" class="btn btn-outline-primary btn-sm w-100">
                                <i class="fas fa-sign-in-alt"></i> Connectez-vous
                            </button>
                        `}
                    </div>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}


// === AUTH FUNCTIONS ===
async function handleRegister(e) {
    e.preventDefault();
    const data = {
        firstName: document.getElementById('regFirstName').value,
        lastName: document.getElementById('regLastName').value,
        email: document.getElementById('regEmail').value,
        phone: document.getElementById('regPhone').value,
        password: document.getElementById('regPassword').value,
        role: document.getElementById('regRole').value
    };

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (response.ok) {
            authToken = result.token;
            currentUser = {
                id: result.userId,
                email: result.email,
                role: result.role,
                firstName: result.firstName,
                lastName: result.lastName
            };
            localStorage.setItem('token', authToken);
            localStorage.setItem('user', JSON.stringify(currentUser));
            updateNavigation();
            showPage('home'); // Go to home after register
        } else {
            document.getElementById('registerError').textContent = result.message || 'Erreur d\'inscription';
        }
    } catch (error) {
        document.getElementById('registerError').textContent = 'Erreur de connexion';
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const data = {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
    };

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (response.ok) {
            authToken = result.token;
            currentUser = {
                id: result.userId,
                email: result.email,
                role: result.role,
                firstName: result.firstName,
                lastName: result.lastName
            };
            localStorage.setItem('token', authToken);
            localStorage.setItem('user', JSON.stringify(currentUser));
            updateNavigation();
            showPage('home'); // Go to home after login
        } else {
            document.getElementById('loginError').textContent = result.message || 'Erreur de connexion';
        }
    } catch (error) {
        document.getElementById('loginError').textContent = 'Erreur de connexion';
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    authToken = null;
    currentUser = null;
    updateNavigation();
    showPage('home');
}

// === DASHBOARD & DATA FUNCTIONS ===
async function loadDashboard() {
    const content = document.getElementById('dashboardContent');
    content.innerHTML = '<div class="text-center p-3"><i class="fas fa-spinner fa-spin"></i> Chargement...</div>';

    if (currentUser.role === 'Admin') {
        await loadAdminDashboard();
    } else {
        // Redirect user to profile or home if they access dashboard accidentally
        showPage('home');
    }
}

async function loadAdminDashboard() {
    const content = document.getElementById('dashboardContent');
    try {
        const [donsRes, eventsRes, messagesRes, statsRes] = await Promise.all([
            fetch(`${API_URL}/dons`, { headers: { 'Authorization': `Bearer ${authToken}` } }),
            fetch(`${API_URL}/events`, { headers: { 'Authorization': `Bearer ${authToken}` } }),
            fetch(`${API_URL}/messages`, { headers: { 'Authorization': `Bearer ${authToken}` } }),
            fetch(`${API_URL}/stats`, { headers: { 'Authorization': `Bearer ${authToken}` } })
        ]);

        const dons = await donsRes.json();
        const events = await eventsRes.json();
        const messages = await messagesRes.json();
        const stats = await statsRes.json();

        window.adminDons = dons;
        window.adminEvents = events;
        window.adminMessages = messages;

        let html = `
            <div class="row g-4 mb-4">
                <div class="col-md-4">
                    <div class="card bg-success text-white text-center p-3 shadow-sm border-0">
                        <i class="fas fa-hand-holding-heart fa-3x mb-2"></i>
                        <h3>${stats.totalDons}</h3>
                        <p>Dons totaux</p>
                    </div>
                </div>
                 <div class="col-md-4">
                    <div class="card bg-info text-white text-center p-3 shadow-sm border-0">
                        <i class="fas fa-calendar-check fa-3x mb-2"></i>
                        <h3>${stats.totalEvents}</h3>
                        <p>Événements</p>
                    </div>
                </div>
                 <div class="col-md-4">
                    <div class="card bg-warning text-white text-center p-3 shadow-sm border-0">
                        <i class="fas fa-users fa-3x mb-2"></i>
                        <h3>${stats.totalUsers}</h3>
                        <p>Utilisateurs</p>
                    </div>
                </div>
            </div>

            <!-- Derniers Dons Table -->
            <div class="card shadow-sm border-0 mb-4">
                <div class="card-header bg-success text-white">
                    <div class="d-flex justify-content-between align-items-center">
                        <span><i class="fas fa-hand-holding-heart me-2"></i> Derniers dons</span>
                        <button onclick="showPage('make-don')" class="btn btn-sm btn-light text-success fw-bold">Ajouter</button>
                    </div>
                </div>
                <div class="card-body p-0">
                    <div class="table-responsive">
                        <table class="table table-hover mb-0">
                            <thead class="table-light">
                                <tr>
                                    <th>Titre</th>
                                    <th>Catégorie</th>
                                    <th>Montant</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${dons.map(don => `
                                    <tr>
                                        <td>${don.title}</td>
                                        <td>${don.category || 'N/A'}</td>
                                        <td>${don.amount ? don.amount + '€' : '-'}</td>
                                        <td>${new Date(don.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <button onclick="editDon('${don.id}')" class="btn btn-warning btn-sm"><i class="fas fa-edit"></i></button>
                                            <button onclick="deleteDon('${don.id}')" class="btn btn-danger btn-sm"><i class="fas fa-trash"></i></button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                        ${dons.length === 0 ? '<p class="text-center p-3 text-muted">Aucun don.</p>' : ''}
                    </div>
                </div>
            </div>

             <!-- EVENTS TABLE -->
            <div class="card shadow-sm border-0">
                <div class="card-header bg-info text-white">
                    <div class="d-flex justify-content-between align-items-center">
                        <span><i class="fas fa-calendar-alt me-2"></i> Événements</span>
                        <button onclick="showPage('admin-create-event')" class="btn btn-sm btn-light text-info fw-bold">Ajouter</button>
                    </div>
                </div>
                <div class="card-body p-0">
                    <div class="table-responsive">
                        <table class="table table-hover mb-0">
                            <thead class="table-light">
                                <tr>
                                    <th>Titre</th>
                                    <th>Date</th>
                                    <th>Lieu</th>
                                    <th>Participants</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${events.map(evt => `
                                    <tr>
                                        <td>${evt.title}</td>
                                        <td>${new Date(evt.eventDate).toLocaleDateString()}</td>
                                        <td>${evt.location}</td>
                                        <td>${evt.registeredUsers ? evt.registeredUsers.length : 0} / ${evt.maxParticipants}</td>
                                        <td>
                                            <button onclick="editEvent('${evt.id}')" class="btn btn-warning btn-sm"><i class="fas fa-edit"></i></button>
                                            <button onclick="deleteEvent('${evt.id}')" class="btn btn-danger btn-sm"><i class="fas fa-trash"></i></button>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                        ${events.length === 0 ? '<p class="text-center p-3 text-muted">Aucun événement.</p>' : ''}
                    </div>
                </div>
            </div>
        `;
        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<p class="text-danger">Erreur de chargement</p>';
    }
}

async function loadProfile() {
    const content = document.getElementById('profileContent');
    content.innerHTML = '<div class="text-center"><i class="fas fa-spinner fa-spin"></i> Chargement...</div>';

    try {
        const res = await fetch(`${API_URL}/profile`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const data = await res.json();

        let html = `
            <div class="card shadow-sm border-0 mb-4">
                <div class="card-body">
                    <h5 class="card-title text-success mb-3"><i class="fas fa-id-card"></i> Informations personnelles</h5>
                    <div class="row">
                        <div class="col-md-6">
                            <p><strong>Nom:</strong> ${data.user.firstName} ${data.user.lastName}</p>
                            <p><strong>Email:</strong> ${data.user.email}</p>
                        </div>
                        <div class="col-md-6">
                             <p><strong>Téléphone:</strong> ${data.user.phone}</p>
                             <p><strong>Rôle:</strong> ${data.user.role}</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <h4 class="text-success mb-3">Mes Dons (${data.dons.length})</h4>
            <div class="row mb-4">
        `;

        if (data.dons.length === 0) {
            html += '<div class="col-12"><p class="text-muted">Vous n\'avez pas encore fait de don.</p></div>';
        }

        data.dons.forEach(don => {
            html += `
                <div class="col-md-4 mb-3">
                    <div class="card h-100 border-success border-opacity-25">
                        <div class="card-body">
                            <h6 class="card-title fw-bold">${don.title}</h6>
                            <p class="mb-1"><strong>Montant:</strong> ${don.amount}€</p>
                            <p class="mb-0 text-muted"><small>Statut: ${don.status}</small></p>
                        </div>
                    </div>
                </div>
            `;
        });

        html += '</div><h4 class="text-success mb-3">Mes Événements</h4><div class="row">';

        if (data.events.length === 0) {
            html += '<div class="col-12"><p class="text-muted">Vous n\'êtes inscrit à aucun événement.</p></div>';
        }

        data.events.forEach(event => {
            html += `
                <div class="col-md-4 mb-3">
                     <div class="card h-100 border-info border-opacity-25">
                        <div class="card-body">
                            <h6 class="card-title fw-bold">${event.title}</h6>
                            <p class="mb-1"><small>${new Date(event.eventDate).toLocaleDateString()} à ${event.location}</small></p>
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div>';

        // === MESSAGES ENVOYÉS ===
        try {
            const msgRes = await fetch(`${API_URL}/messages`, { headers: { 'Authorization': `Bearer ${authToken}` } });
            if (msgRes.ok) {
                const allMsgs = await msgRes.json();
                // Filter only my messages 
                const myMsgs = allMsgs.filter(m => m.userId === currentUser.id);

                html += '<h4 class="text-success mb-3 mt-4">Messages Envoyés</h4><div class="row">';
                if (myMsgs.length === 0) {
                    html += '<div class="col-12"><p class="text-muted">Aucun message envoyé.</p></div>';
                } else {
                    myMsgs.forEach(msg => {
                        html += `
                            <div class="col-md-6 mb-3">
                                <div class="card h-100 shadow-sm border-0">
                                    <div class="card-body">
                                        <div class="d-flex justify-content-between align-items-start">
                                            <h6 class="card-title fw-bold text-dark">${msg.subject}</h6>
                                            <button onclick="deleteMessage('${msg.id}')" class="btn btn-sm text-danger" title="Supprimer"><i class="fas fa-trash"></i></button>
                                        </div>
                                        <p class="card-text text-muted small mb-2">${new Date(msg.createdAt).toLocaleDateString()}</p>
                                        <p class="card-text">${msg.content}</p>
                                        ${msg.reply ? `<div class="alert alert-success p-2 small mt-2"><i class="fas fa-reply"></i> <strong>Réponse:</strong> ${msg.reply}</div>` : '<span class="badge bg-warning text-dark">Non lu / En attente</span>'}
                                    </div>
                                </div>
                            </div>
                        `;
                    });
                }
                html += '</div>';
            }
        } catch (e) { console.error("Error loading messages", e); }

        content.innerHTML = html;
    } catch (error) {
        content.innerHTML = '<p class="text-danger">Erreur de chargement</p>';
    }
}

// Re-implement other CRUD functions (editDon, deleteDon, etc.) identically but with Bootstrap classes in alerts if needed
// For brevity, using standard alerts but ensuring logic is present.

async function deleteDon(donId) {
    if (!confirm('Êtes-vous sûr ?')) return;
    try {
        const res = await fetch(`${API_URL}/dons/${donId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        if (res.ok) {
            // Refresh current view
            const activePage = document.querySelector('.page.active').id;
            if (activePage === 'home') loadHomeData();
            if (activePage === 'dashboard') loadDashboard();
            if (activePage === 'dons') loadDons();
        }
    } catch (e) { alert('Erreur'); }
}

async function deleteMessage(id) {
    if (!confirm('Supprimer ce message ?')) return;
    try {
        const res = await fetch(`${API_URL}/messages/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        if (res.ok) {
            // Reload profile to refresh list
            loadProfile();
        } else {
            alert('Erreur: Impossible de supprimer ce message.');
        }
    } catch (e) { alert('Erreur'); }
}

async function editDon(donId) {
    returnPage = document.querySelector('.page.active').id;
    try {
        // Try to find in loaded lists first to save a call, or fetch
        let don = null;
        if (window.adminDons) don = window.adminDons.find(d => d.id === donId);

        if (!don) {
            const res = await fetch(`${API_URL}/dons/${donId}`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            if (res.ok) don = await res.json();
        }

        if (don) {
            showPage('make-don');
            document.getElementById('donId').value = don.id;
            document.getElementById('donTitle').value = don.title;
            document.getElementById('donDescription').value = don.description;
            document.getElementById('donAmount').value = don.amount;
            document.getElementById('donCategory').value = don.category;
            // Scroll to top
            window.scrollTo(0, 0);
        }
    } catch (e) { console.error(e); }
}

async function deleteEvent(eventId) {
    if (!confirm('Supprimer cet événement ?')) return;
    try {
        const res = await fetch(`${API_URL}/events/${eventId}`, {
            method: 'DELETE', headers: { 'Authorization': `Bearer ${authToken}` }
        });
        if (res.ok) {
            const activePage = document.querySelector('.page.active').id;
            if (activePage === 'home') loadHomeData();
            if (activePage === 'dashboard') loadDashboard();
        }
    } catch (e) { }
}

async function handleDonSubmit(e) {
    e.preventDefault();
    const donId = document.getElementById('donId').value;
    const don = {
        title: document.getElementById('donTitle').value,
        description: document.getElementById('donDescription').value,
        amount: parseFloat(document.getElementById('donAmount').value),
        category: document.getElementById('donCategory').value
    };
    try {
        const url = donId ? `${API_URL}/dons/${donId}` : `${API_URL}/dons`;
        const method = donId ? 'PUT' : 'POST';
        const res = await fetch(url, {
            method: method, headers: { 'Authorization': `Bearer ${authToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(don)
        });
        if (res.ok) {
            document.getElementById('makeDonForm').reset();
            document.getElementById('donId').value = '';

            if (donId) {
                // Edit Mode: Go back to where we came from
                showPage(returnPage);
            } else {
                // Create Mode: Stay here
                alert('Don enregistré !');
            }
        } else { alert('Erreur'); }
    } catch (e) { alert('Erreur'); }
}

async function editEvent(eventId) {
    returnPage = document.querySelector('.page.active').id;
    try {
        let evt = null;
        if (window.adminEvents) evt = window.adminEvents.find(e => e.id === eventId);

        if (!evt) {
            const res = await fetch(`${API_URL}/events/${eventId}`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            if (res.ok) evt = await res.json();
        }

        if (evt) {
            showPage('admin-create-event');
            // Ensure we have a hidden ID field. If not, we attribute it to the form dataset or create one.
            // But best to use a hidden input "eventId" which we need to add to index.html or create dynamically.
            let idInput = document.getElementById('eventId');
            if (!idInput) {
                // validation fallback if element missing in HTML
                idInput = document.createElement('input');
                idInput.type = 'hidden';
                idInput.id = 'eventId';
                document.getElementById('createEventForm').appendChild(idInput);
            }
            idInput.value = evt.id;

            document.getElementById('eventTitle').value = evt.title;
            document.getElementById('eventDescription').value = evt.description;
            document.getElementById('eventLocation').value = evt.location;
            // Format date for input type=date (YYYY-MM-DD)
            const d = new Date(evt.eventDate);
            document.getElementById('eventDate').value = d.toISOString().split('T')[0];
            document.getElementById('eventMaxParticipants').value = evt.maxParticipants;

            window.scrollTo(0, 0);
        }
    } catch (e) { console.error(e); }
}

async function handleCreateEventSubmit(e) {
    e.preventDefault();
    // Check if we have an ID for editing
    let eventId = null;
    const idInput = document.getElementById('eventId');
    if (idInput) eventId = idInput.value;

    const event = {
        title: document.getElementById('eventTitle').value,
        description: document.getElementById('eventDescription').value,
        location: document.getElementById('eventLocation').value,
        eventDate: document.getElementById('eventDate').value,
        maxParticipants: parseInt(document.getElementById('eventMaxParticipants').value)
    };
    try {
        const url = eventId ? `${API_URL}/events/${eventId}` : `${API_URL}/events`;
        const method = eventId ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method: method, headers: { 'Authorization': `Bearer ${authToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(event)
        });
        if (res.ok) {
            document.getElementById('createEventForm').reset();
            if (idInput) idInput.value = ''; // Clear ID

            if (eventId) {
                showPage(returnPage);
            } else {
                alert('Événement créé !');
            }
        } else { alert('Erreur'); }
    } catch (e) { alert('Erreur'); }
}

async function loadMessages() { /* Simplified */ }
async function loadMessagesPage() {
    const content = document.getElementById('messagesPageContent');
    content.innerHTML = 'Chargement...';
    try {
        const res = await fetch(`${API_URL}/messages`, { headers: { 'Authorization': `Bearer ${authToken}` } });
        const msgs = await res.json();
        window.adminMessages = msgs;

        let html = '<div class="row g-3">';
        msgs.forEach(msg => {
            const isMyMessage = currentUser && msg.userId === currentUser.id;
            html += `
                <div class="col-md-6">
                    <div class="card shadow-sm ${isMyMessage ? 'border-info' : ''}">
                        <div class="card-body">
                            <div class="d-flex justify-content-between">
                                <h5 class="card-title">${msg.subject}</h5>
                                ${isMyMessage ? '<span class="badge bg-info text-dark">Votre message</span>' : ''}
                            </div>
                            <h6 class="card-subtitle mb-2 text-muted">De: ${msg.userName} (${msg.userEmail})</h6>
                            <p class="card-text">${msg.content}</p>
                            ${msg.reply ? `
                                <div class="alert alert-secondary"><strong>Réponse:</strong> ${msg.reply}</div>
                            ` : (isMyMessage ? `
                                <div class="text-muted small"><i class="fas fa-ban"></i> Vous ne pouvez pas répondre à votre propre message</div>
                            ` : `
                                <button onclick="showReplyPage('${msg.id}')" class="btn btn-sm btn-outline-primary">Répondre</button>
                            `)}
                        </div>
                    </div>
                </div>
            `;
        });
        content.innerHTML = html + '</div>';
    } catch (e) { content.innerHTML = 'Erreur'; }
}

async function showReplyPage(id) {
    const msg = window.adminMessages.find(m => m.id === id);
    if (msg) {
        document.getElementById('messageToReplyPreview').innerHTML = `<strong>${msg.subject}</strong>: ${msg.content}`;
        document.getElementById('replyMessageId').value = id;
        showPage('admin-reply');
    }
}

async function handleReplySubmit(e) {
    e.preventDefault();
    const id = document.getElementById('replyMessageId').value;
    const content = document.getElementById('replyContent').value;
    try {
        const res = await fetch(`${API_URL}/messages/${id}/reply`, {
            method: 'POST', headers: { 'Authorization': `Bearer ${authToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(content)
        });
        if (res.ok) {
            alert('Répondu !');
            showPage('messages');
        }
    } catch (e) { alert('Erreur'); }
}

async function handleContactSubmit(e) {
    e.preventDefault();

    if (!authToken) {
        alert("Veuillez vous connecter pour envoyer un message.");
        showPage('login');
        return;
    }

    const data = {
        subject: document.getElementById('contactSubject').value,
        content: document.getElementById('contactMessage').value
    };
    try {
        const res = await fetch(`${API_URL}/messages`, {
            method: 'POST', headers: { 'Authorization': `Bearer ${authToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (res.ok) {
            document.getElementById('contactForm').reset();
            alert('Message envoyé avec succès !');
        } else {
            const err = await res.json();
            alert('Erreur lors de l\'envoi: ' + (err.message || res.statusText));
        }
    } catch (e) { alert('Erreur réseau ou serveur.'); }
}

// Ensure loadDons and loadEvents are also defined specifically for their pages as per request
// I'll add them here if they weren't in the snippet above (they were mostly there as loadDons was earlier)
// Just making sure loadDons and loadEvents reuse specific rendering or duplicate if needed.
// Based on showPage('dons'), it calls loadDons()

async function loadDons() {
    const content = document.getElementById('donsContent');
    content.innerHTML = '<div class="text-center p-3"><i class="fas fa-spinner fa-spin"></i> Chargement...</div>';

    try {
        const res = await fetch(`${API_URL}/dons`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const dons = await res.json();

        let html = '<div class="row">';
        dons.forEach(don => {
            const isAdmin = currentUser && currentUser.role === 'Admin';
            html += `
                <div class="col-md-4 mb-4">
                    <div class="card h-100 shadow-sm border-0">
                        <div class="card-body">
                            <h5 class="card-title text-success">${don.title}</h5>
                            <p class="card-text text-muted">${don.description || 'Pas de description'}</p>
                            <p class="card-text fw-bold">${don.category || 'Divers'} - ${don.amount ? don.amount + '€' : 'Don matériel'}</p>
                             ${isAdmin ? `
                            <div class="mt-3 pt-3 border-top">
                                <button onclick="editDon('${don.id}')" class="btn btn-warning btn-sm me-1">
                                    <i class="fas fa-edit"></i> Modifier
                                </button>
                                <button onclick="deleteDon('${don.id}')" class="btn btn-danger btn-sm">
                                    <i class="fas fa-trash"></i> Supprimer
                                </button>
                            </div>
                        ` : ''}
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        content.innerHTML = html;
    } catch (e) {
        content.innerHTML = '<p class="text-danger">Erreur de chargement des dons.</p>';
    }
}

async function loadEvents() {
    const content = document.getElementById('eventsContent');
    content.innerHTML = '<div class="text-center p-3"><i class="fas fa-spinner fa-spin"></i> Chargement...</div>';

    try {
        const res = await fetch(`${API_URL}/events`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const events = await res.json();

        let html = '<div class="row">';
        events.forEach(event => {
            const isAdmin = currentUser && currentUser.role === 'Admin';
            const isRegistered = currentUser && event.registeredUsers && event.registeredUsers.includes(currentUser.id);
            html += `
                <div class="col-md-4 mb-4">
                    <div class="card h-100 shadow-sm border-0">
                        <div class="card-body">
                            <h5 class="card-title text-success">${event.title}</h5>
                             <p class="card-text text-muted small"><i class="fas fa-map-marker-alt"></i> ${event.location} | <i class="far fa-calendar-alt"></i> ${new Date(event.eventDate).toLocaleDateString()}</p>
                            <p class="card-text text-muted">${event.description || ''}</p>
                             ${isAdmin ? `
                                <div class="mb-2">
                                    <button onclick="editEvent('${event.id}')" class="btn btn-warning btn-sm me-1"><i class="fas fa-edit"></i></button>
                                    <button onclick="deleteEvent('${event.id}')" class="btn btn-danger btn-sm"><i class="fas fa-trash"></i></button>
                                </div>
                            ` : ''}
                            ${currentUser ? (
                    isRegistered ?
                        `<button onclick="unregisterEvent('${event.id}')" class="btn btn-outline-danger btn-sm w-100"><i class="fas fa-times"></i> Se désinscrire</button>`
                        :
                        `<button onclick="registerEvent('${event.id}')" class="btn btn-success btn-sm w-100"><i class="fas fa-check"></i> S'inscrire</button>`
                ) : ''}
                        </div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        content.innerHTML = html;
    } catch (e) {
        content.innerHTML = '<p class="text-danger">Erreur de chargement des événements.</p>';
    }
}

// Add register/unregister event stubs if missing
async function registerEvent(id) {
    try {
        const res = await fetch(`${API_URL}/events/${id}/register`, { method: 'POST', headers: { 'Authorization': `Bearer ${authToken}` } });
        if (res.ok) { alert('Inscrit !'); loadEvents(); loadHomeData(); }
    } catch (e) { }
}
async function unregisterEvent(id) {
    try {
        const res = await fetch(`${API_URL}/events/${id}/unregister`, { method: 'POST', headers: { 'Authorization': `Bearer ${authToken}` } });
        if (res.ok) { alert('Désinscrit !'); loadEvents(); loadHomeData(); }
    } catch (e) { }
}
