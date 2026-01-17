// State Management
const state = {
    currentUser: null,
    transactions: [],
    clients: [],
    invoices: [],
    budgets: [],
    serviceOrders: [],
    theme: 'dark',
    currentView: 'dashboard'
};

// DOM Elements
const app = document.getElementById('app');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    console.log('Loki Gestão Financeira Initialized');
    loadState();
    render();
});

function loadState() {
    const savedUser = localStorage.getItem('loki_user');
    if (savedUser) {
        state.currentUser = JSON.parse(savedUser);
    }

    const savedTransactions = localStorage.getItem('loki_transactions');
    if (savedTransactions) {
        state.transactions = JSON.parse(savedTransactions);
    }

    const savedClients = localStorage.getItem('loki_clients');
    if (savedClients) {
        state.clients = JSON.parse(savedClients);
    }

    const savedInvoices = localStorage.getItem('loki_invoices');
    if (savedInvoices) {
        state.invoices = JSON.parse(savedInvoices);
    }

    const savedBudgets = localStorage.getItem('loki_budgets');
    if (savedBudgets) {
        state.budgets = JSON.parse(savedBudgets);
    }

    const savedServiceOrders = localStorage.getItem('loki_service_orders');
    if (savedServiceOrders) {
        state.serviceOrders = JSON.parse(savedServiceOrders);
    }

    const savedTheme = localStorage.getItem('loki_theme');
    if (savedTheme) {
        state.theme = savedTheme;
    }
    applyTheme(state.theme);
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('loki_theme', theme);
}

function render() {
    if (!state.currentUser) {
        renderAuth();
    } else {
        renderDashboard();
    }
}

// Auth Logic
function login(email, password) {
    const users = JSON.parse(localStorage.getItem('loki_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        state.currentUser = user;
        localStorage.setItem('loki_user', JSON.stringify(user));
        render();
        return true;
    }
    return false;
}

function register(name, email, password) {
    const users = JSON.parse(localStorage.getItem('loki_users') || '[]');

    if (users.find(u => u.email === email)) {
        alert('Email já cadastrado!');
        return false;
    }

    const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password, // In a real app, hash this!
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('loki_users', JSON.stringify(users));

    // Auto login after register
    state.currentUser = newUser;
    localStorage.setItem('loki_user', JSON.stringify(newUser));
    render();
    return true;
}

function logout() {
    state.currentUser = null;
    localStorage.removeItem('loki_user');
    render();
}

// Render Functions
function renderAuth(view = 'login') {
    const html = `
        <div class="auth-container flex-center">
            <div class="glass auth-box">
                <div class="text-center mb-4">
                    <div style="display: flex; justify-content: center; margin-bottom: 1.5rem;">
                        <img src="assets/logo.png" alt="Loki Logo" class="logo-login" style="max-width: 100px;">
                    </div>
                    <p class="text-secondary">Gestão Financeira Inteligente</p>
                </div>

                ${view === 'login' ? renderLoginForm() : renderRegisterForm()}
            </div>
        </div>
    `;
    app.innerHTML = html;

    // Add Event Listeners
    if (view === 'login') {
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const email = e.target.email.value;
            const password = e.target.password.value;
            if (!login(email, password)) {
                alert('Credenciais inválidas!');
            }
        });
        document.getElementById('showRegister').addEventListener('click', (e) => {
            e.preventDefault();
            renderAuth('register');
        });
    } else {
        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = e.target.name.value;
            const email = e.target.email.value;
            const password = e.target.password.value;
            register(name, email, password);
        });
        document.getElementById('showLogin').addEventListener('click', (e) => {
            e.preventDefault();
            renderAuth('login');
        });
    }
}

function renderLoginForm() {
    return `
        <form id="loginForm">
            <div class="form-group">
                <label>Email</label>
                <input type="email" name="email" class="glass-input w-full" required placeholder="seu@email.com">
            </div>
            <div class="form-group">
                <label>Senha</label>
                <input type="password" name="password" class="glass-input w-full" required placeholder="******">
            </div>
            <button type="submit" class="btn-loki w-full mb-4">Entrar</button>
            <p class="text-center text-sm">
                Não tem conta? <a href="#" id="showRegister" class="text-accent">Cadastre-se</a>
            </p>
        </form>
    `;
}

function renderRegisterForm() {
    return `
        <form id="registerForm">
            <div class="form-group">
                <label>Nome</label>
                <input type="text" name="name" class="glass-input w-full" required placeholder="Seu Nome">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" name="email" class="glass-input w-full" required placeholder="seu@email.com">
            </div>
            <div class="form-group">
                <label>Senha</label>
                <input type="password" name="password" class="glass-input w-full" required placeholder="******">
            </div>
            <button type="submit" class="btn-loki w-full mb-4">Criar Conta</button>
            <p class="text-center text-sm">
                Já tem conta? <a href="#" id="showLogin" class="text-accent">Faça Login</a>
            </p>
        </form>
    `;
}

// Navigation
function navigateTo(view) {
    const views = {
        'dashboard': renderDashboard,
        'clients': renderClients,
        'finance': renderFinancial,
        'budgets': renderBudgets,
        'os': renderServiceOrders,
        'reports': renderReports,
        'invoice': renderInvoice,
        'settings': renderSettings
    };

    if (views[view]) {
        state.currentView = view;
        views[view]();
        updateActiveNavItem(view);
    }
}

function updateActiveNavItem(view) {
    document.querySelectorAll('.nav-links li').forEach(li => {
        li.classList.remove('active');
        if (li.dataset.view === view) {
            li.classList.add('active');
        }
    });
}

function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

// Render Sidebar
function renderSidebar(activeView) {
    return `
        <nav class="sidebar">
            <div class="logo">
                <img src="assets/logo.png" alt="Loki Logo">
                <h2 class="logo-text">Loki</h2>
            </div>
            <ul class="nav-links">
                <li class="${activeView === 'dashboard' ? 'active' : ''}" onclick="navigateTo('dashboard')">
                    <i class="fas fa-home"></i> Dashboard
                </li>
                <li class="${activeView === 'finance' ? 'active' : ''}" onclick="navigateTo('finance')">
                    <i class="fas fa-wallet"></i> Financeiro
                </li>
                <li class="${activeView === 'clients' ? 'active' : ''}" onclick="navigateTo('clients')">
                    <i class="fas fa-users"></i> Clientes
                </li>
                <li class="${activeView === 'budgets' ? 'active' : ''}" onclick="navigateTo('budgets')">
                    <i class="fas fa-file-contract"></i> Orçamentos
                </li>
                <li class="${activeView === 'os' ? 'active' : ''}" onclick="navigateTo('os')">
                    <i class="fas fa-tools"></i> Ordens de Serviço
                </li>
                <li class="${activeView === 'invoice' ? 'active' : ''}" onclick="navigateTo('invoice')">
                    <i class="fas fa-file-invoice-dollar"></i> Módulo Fiscal
                </li>
                <li class="${activeView === 'reports' ? 'active' : ''}" onclick="navigateTo('reports')">
                    <i class="fas fa-chart-pie"></i> Relatórios
                </li>
                <li class="${activeView === 'settings' ? 'active' : ''}" onclick="navigateTo('settings')">
                    <i class="fas fa-cog"></i> Configurações
                </li>
            </ul>
            <div class="user-profile">
                <div class="avatar">
                    ${state.currentUser.name.charAt(0)}
                </div>
                <div class="user-info">
                    <span>${state.currentUser.name}</span>
                    <small onclick="logout()" style="cursor:pointer; color: var(--accent-color);">Sair da Conta</small>
                </div>
            </div>
        </nav>
        ${renderBottomNav(activeView)}
    `;
}

function renderBottomNav(activeView) {
    return `
        <div class="bottom-nav">
            <div class="bottom-nav-item ${activeView === 'dashboard' ? 'active' : ''}" onclick="navigateTo('dashboard')">
                <i class="fas fa-home"></i>
                <span>Início</span>
            </div>
            <div class="bottom-nav-item ${activeView === 'finance' ? 'active' : ''}" onclick="navigateTo('finance')">
                <i class="fas fa-wallet"></i>
                <span>Finanças</span>
            </div>
            <div class="bottom-nav-item ${activeView === 'clients' ? 'active' : ''}" onclick="navigateTo('clients')">
                <i class="fas fa-users"></i>
                <span>Clientes</span>
            </div>
            <div class="bottom-nav-item ${['budgets', 'os', 'invoice', 'reports', 'settings'].includes(activeView) ? 'active' : ''}" onclick="showMobileMenu()">
                <i class="fas fa-bars"></i>
                <span>Mais</span>
            </div>
        </div>
        <div id="mobileMenu" class="modal hidden">
            <div class="modal-content glass">
                <div class="flex-between mb-4">
                    <h3>Menu</h3>
                    <button class="btn-icon" onclick="hideMobileMenu()"><i class="fas fa-times"></i></button>
                </div>
                <ul class="nav-links" style="display: block;">
                    <li onclick="navigateTo('budgets'); hideMobileMenu()">
                        <i class="fas fa-file-contract"></i> Orçamentos
                    </li>
                    <li onclick="navigateTo('os'); hideMobileMenu()">
                        <i class="fas fa-tools"></i> Ordens de Serviço
                    </li>
                    <li onclick="navigateTo('invoice'); hideMobileMenu()">
                        <i class="fas fa-file-invoice-dollar"></i> Módulo Fiscal
                    </li>
                    <li onclick="navigateTo('reports'); hideMobileMenu()">
                        <i class="fas fa-chart-pie"></i> Relatórios
                    </li>
                    <li onclick="navigateTo('settings'); hideMobileMenu()">
                        <i class="fas fa-cog"></i> Configurações
                    </li>
                    <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 0.5rem 0;">
                    <li onclick="logout(); hideMobileMenu()" class="text-expense">
                        <i class="fas fa-sign-out-alt"></i> Sair da Conta
                    </li>
                </ul>
            </div>
        </div>
    `;
}

window.showMobileMenu = () => {
    document.getElementById('mobileMenu').classList.remove('hidden');
};

window.hideMobileMenu = () => {
    document.getElementById('mobileMenu').classList.add('hidden');
};

// Dashboard Logic
function getDashboardData() {
    const transactions = state.transactions;
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((acc, t) => acc + Number(t.amount), 0);
    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => acc + Number(t.amount), 0);

    return {
        income,
        expense,
        total: income - expense
    };
}

function renderHeader(title, showLogo = false) {
    return `
        <header class="glass mb-4" style="flex-direction: column; align-items: center; text-align: center;">
            ${showLogo ? `
                <div class="header-logo">
                    <img src="assets/logo.png" alt="Loki">
                </div>
            ` : ''}
            <h2>${title}</h2>
        </header>
    `;
}

function renderDashboard() {
    const data = getDashboardData();
    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('dashboard')}
            <main class="content">
                ${renderHeader('Dashboard', false)}
                
                <div class="grid-cards mb-4">
                    <div class="glass card">
                        <h3>Receitas</h3>
                        <p class="text-income text-xl">${formatCurrency(data.income)}</p>
                    </div>
                    <div class="glass card">
                        <h3>Despesas</h3>
                        <p class="text-expense text-xl">${formatCurrency(data.expense)}</p>
                    </div>
                    <div class="glass card">
                        <h3>Saldo</h3>
                        <p class="text-xl text-income">
                            ${formatCurrency(data.total)}
                        </p>
                    </div>
                </div>

                <div class="glass card">
                    <h3>Visão Geral</h3>
                    <div style="height: 300px;">
                        <canvas id="dashboardChart"></canvas>
                    </div>
                </div>
            </main>
        </div>
    `;

    setTimeout(renderDashboardChart, 100);
}

function renderDashboardChart() {
    const canvas = document.getElementById('dashboardChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Add Blur Effect Background to Chart Container
    const chartContainer = canvas.parentElement;
    chartContainer.style.position = 'relative';
    chartContainer.style.overflow = 'hidden';
    chartContainer.style.borderRadius = '12px';

    // Create blur element if not exists
    let blurBg = chartContainer.querySelector('.chart-blur-bg');
    if (!blurBg) {
        blurBg = document.createElement('div');
        blurBg.className = 'chart-blur-bg';
        blurBg.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 250px;
            height: 250px;
            background: radial-gradient(circle, var(--verde-acentuado) 0%, transparent 70%);
            filter: blur(60px);
            opacity: 0.2;
            z-index: 0;
            pointer-events: none;
        `;
        chartContainer.prepend(blurBg);
    }

    // Get last 7 days
    const dates = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        dates.push(d.toISOString().split('T')[0]);
    }

    const incomeData = dates.map(date => {
        return state.transactions
            .filter(t => t.date === date && t.type === 'income')
            .reduce((acc, t) => acc + Number(t.amount), 0);
    });

    const expenseData = dates.map(date => {
        return state.transactions
            .filter(t => t.date === date && t.type === 'expense')
            .reduce((acc, t) => acc + Number(t.amount), 0);
    });

    const isDark = state.theme === 'dark';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const textColor = isDark ? '#a0aec0' : '#4a5568';

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: dates.map(d => new Date(d + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'short' })),
            datasets: [
                {
                    label: 'Receitas',
                    data: incomeData,
                    backgroundColor: 'rgba(16, 185, 129, 0.5)',
                    borderColor: '#10B981',
                    borderWidth: 2,
                    borderRadius: 4,
                    barPercentage: 0.8,
                    categoryPercentage: 0.8
                },
                {
                    label: 'Despesas',
                    data: expenseData,
                    backgroundColor: 'rgba(5, 150, 105, 0.5)',
                    borderColor: '#059669',
                    borderWidth: 2,
                    borderRadius: 4,
                    barPercentage: 0.8,
                    categoryPercentage: 0.8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 1200,
                easing: 'easeOutCubic'
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: textColor,
                        usePointStyle: true,
                        font: { family: 'Outfit', size: 11, weight: '500' }
                    }
                },
                tooltip: {
                    backgroundColor: isDark ? '#111' : '#fff',
                    titleColor: isDark ? '#fff' : '#111',
                    bodyColor: isDark ? '#eee' : '#333',
                    padding: 12,
                    cornerRadius: 8,
                    titleFont: { family: 'Outfit', size: 14, weight: 'bold' },
                    bodyFont: { family: 'Outfit', size: 13 },
                    borderColor: 'rgba(16, 185, 129, 0.2)',
                    borderWidth: 1,
                    callbacks: {
                        label: function (item) {
                            return `${item.dataset.label}: ${formatCurrency(item.raw)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    grid: { color: gridColor, drawBorder: false },
                    ticks: { color: textColor, font: { family: 'Outfit', size: 11 } }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: textColor, font: { family: 'Outfit', size: 11 } }
                }
            }
        }
    });
}

// Financial Logic
function addTransaction(transaction) {
    state.transactions.push(transaction);
    saveTransactions();
    navigateTo(state.currentView);
}

function deleteTransaction(id) {
    if (confirm('Tem certeza que deseja excluir?')) {
        state.transactions = state.transactions.filter(t => t.id !== id);
        saveTransactions();
        navigateTo(state.currentView);
    }
}

function saveTransactions() {
    localStorage.setItem('loki_transactions', JSON.stringify(state.transactions));
}

// Render Financial
function renderFinancial() {
    const transactions = state.transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('finance')}
            <main class="content">
                <header class="glass mb-4 flex-between">
                    <h2>Financeiro</h2>
                    <button class="btn-loki" onclick="showTransactionModal()">
                        <i class="fas fa-plus"></i> Nova Transação
                    </button>
                </header>

                <!-- Filters -->
                <div class="glass mb-4 p-4 flex-between" style="padding: 1rem;">
                    <div class="flex-center" style="gap: 1rem;">
                        <input type="text" id="search" placeholder="Buscar..." class="glass-input" onkeyup="filterTransactions()">
                        <select id="filterType" class="glass-input" onchange="filterTransactions()">
                            <option value="all">Todos</option>
                            <option value="income">Receitas</option>
                            <option value="expense">Despesas</option>
                        </select>
                    </div>
                </div>

                <!-- Table -->
                <div class="table-container">
                    <table class="w-full">
                        <thead>
                            <tr>
                                <th>Data</th>
                                <th>Descrição</th>
                                <th>Categoria</th>
                                <th>Valor</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody id="transactionTableBody">
                            ${transactions.map(t => renderTransactionRow(t)).join('')}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
        ${renderTransactionModal()}
    `;
}

function renderTransactionRow(t) {
    return `
        <tr>
            <td data-label="Data">${new Date(t.date).toLocaleDateString('pt-BR')}</td>
            <td data-label="Descrição">${t.description}</td>
            <td data-label="Categoria"><span class="badge badge-${t.type === 'income' ? 'income' : 'expense'}">${t.category}</span></td>
            <td data-label="Valor" class="${t.type === 'income' ? 'text-income' : 'text-expense'}">
                ${formatCurrency(t.amount)}
            </td>
            <td data-label="Ações">
                <button class="btn-icon" onclick="deleteTransaction('${t.id}')" style="background:transparent; border:none; cursor:pointer;">
                    <i class="fas fa-trash text-expense"></i>
                </button>
            </td>
        </tr>
    `;
}

function renderTransactionModal() {
    return `
        <div id="transactionModal" class="modal hidden">
            <div class="modal-content glass">
                <div class="flex-between mb-4">
                    <h3>Nova Transação</h3>
                    <button class="btn-icon" onclick="closeTransactionModal()"><i class="fas fa-times"></i></button>
                </div>
                <form id="transactionForm" onsubmit="handleTransactionSubmit(event)">
                    <div class="form-group">
                        <label>Tipo</label>
                        <select name="type" class="glass-input w-full" required>
                            <option value="income">Receita</option>
                            <option value="expense">Despesa</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Descrição</label>
                        <input type="text" name="description" class="glass-input w-full" required>
                    </div>
                    <div class="form-group">
                        <label>Valor</label>
                        <input type="number" step="0.01" name="amount" class="glass-input w-full" required>
                    </div>
                    <div class="form-group">
                        <label>Categoria</label>
                        <input type="text" name="category" class="glass-input w-full" required>
                    </div>
                    <div class="form-group">
                        <label>Data</label>
                        <input type="date" name="date" class="glass-input w-full" required value="${new Date().toISOString().split('T')[0]}">
                    </div>
                    <button type="submit" class="btn-loki w-full">Salvar</button>
                </form>
            </div>
        </div>
    `;
}

// Modal & Form Handlers
window.showTransactionModal = () => {
    document.getElementById('transactionModal').classList.remove('hidden');
};

window.closeTransactionModal = () => {
    document.getElementById('transactionModal').classList.add('hidden');
};

window.handleTransactionSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const transaction = {
        id: Date.now().toString(),
        type: form.type.value,
        description: form.description.value,
        amount: Number(form.amount.value),
        category: form.category.value,
        date: form.date.value
    };

    addTransaction(transaction);
    closeTransactionModal();
};

window.filterTransactions = () => {
    const search = document.getElementById('search').value.toLowerCase();
    const type = document.getElementById('filterType').value;

    const filtered = state.transactions.filter(t => {
        const matchesSearch = t.description.toLowerCase().includes(search) || t.category.toLowerCase().includes(search);
        const matchesType = type === 'all' || t.type === type;
        return matchesSearch && matchesType;
    });

    const tbody = document.getElementById('transactionTableBody');
    tbody.innerHTML = filtered.map(t => renderTransactionRow(t)).join('');
};

// Reports Logic
function renderReports() {
    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('reports')}
            <main class="content">
                <header class="glass mb-4 flex-between">
                    <h2>Relatórios</h2>
                    <div class="btns">
                        <button class="btn-loki" onclick="exportCSV()">
                            <i class="fas fa-download"></i> Transações
                        </button>
                        <button class="btn-loki" onclick="exportFiscalCSV()">
                            <i class="fas fa-file-invoice"></i> Notas
                        </button>
                    </div>
                </header>

                <div class="grid-cards mb-4">
                    <div class="glass card">
                        <h3>Total em Notas Emitidas</h3>
                        <p class="text-income text-xl">${formatCurrency(getFiscalSummary().totalAmount)}</p>
                        <small class="text-secondary">${getFiscalSummary().count} notas fiscais</small>
                    </div>
                    <div class="glass card" style="grid-column: span 2;">
                        <h3>Fluxo Financeiro</h3>
                        <div style="height: 300px;">
                            <canvas id="financeChart"></canvas>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    `;

    setTimeout(renderChart, 100);
}

function renderChart() {
    const canvas = document.getElementById('financeChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Add Blur Effect Background to Chart Container
    const chartContainer = canvas.parentElement;
    chartContainer.style.position = 'relative';
    chartContainer.style.overflow = 'hidden';

    let blurBg = chartContainer.querySelector('.chart-blur-bg');
    if (!blurBg) {
        blurBg = document.createElement('div');
        blurBg.className = 'chart-blur-bg';
        blurBg.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 300px;
            height: 300px;
            background: radial-gradient(circle, var(--verde-acentuado) 0%, #3b82f6 30%, transparent 70%);
            filter: blur(80px);
            opacity: 0.12;
            z-index: 0;
            pointer-events: none;
        `;
        chartContainer.prepend(blurBg);
    }

    // Group data by date
    const transactions = state.transactions.sort((a, b) => new Date(a.date) - new Date(b.date));
    const dates = [...new Set(transactions.map(t => t.date))];

    const incomeData = dates.map(date => {
        return transactions
            .filter(t => t.date === date && t.type === 'income')
            .reduce((acc, t) => acc + Number(t.amount), 0);
    });

    const expenseData = dates.map(date => {
        return transactions
            .filter(t => t.date === date && t.type === 'expense')
            .reduce((acc, t) => acc + Number(t.amount), 0);
    });

    const isDark = state.theme === 'dark';

    // Chart Colors based on Theme
    const gridColor = isDark ? 'rgba(16, 185, 129, 0.05)' : 'rgba(11, 127, 90, 0.05)';
    const textColor = isDark ? '#6ee7b7' : '#047857';

    // Strict Palette definition
    const colIncome = isDark ? '#10B981' : '#10B981'; // Vibrant Green (Keep bright for visibility/consistency)
    const colExpense = isDark ? '#0E9F6E' : '#0B7F5A'; // Dark mode = lighter green for contrast, Light mode = deep green

    // Premium Area Gradients
    const incGradient = ctx.createLinearGradient(0, 0, 0, 400);
    incGradient.addColorStop(0, isDark ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.4)');
    incGradient.addColorStop(1, 'rgba(16, 185, 129, 0)');

    const expGradient = ctx.createLinearGradient(0, 0, 0, 400);
    expGradient.addColorStop(0, isDark ? 'rgba(14, 159, 110, 0.2)' : 'rgba(11, 127, 90, 0.4)');
    expGradient.addColorStop(1, 'rgba(11, 127, 90, 0)');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates.map(d => new Date(d).toLocaleDateString('pt-BR')),
            datasets: [
                {
                    label: 'Entradas',
                    data: incomeData,
                    borderColor: colIncome,
                    backgroundColor: incGradient,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: colIncome,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    borderWidth: 3
                },
                {
                    label: 'Saídas',
                    data: expenseData,
                    borderColor: colExpense,
                    backgroundColor: expGradient,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: colExpense,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    borderWidth: 3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 2500,
                easing: 'easeInOutQuart'
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: { color: textColor, font: { family: 'Outfit', size: 12 }, usePointStyle: true }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: isDark ? 'rgba(5, 5, 5, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                    titleColor: isDark ? '#10B981' : '#064e3b',
                    bodyColor: isDark ? '#e6fffa' : '#047857',
                    titleFont: { family: 'Outfit', size: 14 },
                    bodyFont: { family: 'Outfit', size: 13 },
                    borderColor: isDark ? 'rgba(16, 185, 129, 0.2)' : 'rgba(5, 150, 105, 0.1)',
                    borderWidth: 1
                }
            },
            scales: {
                y: {
                    grid: { color: gridColor, drawBorder: false },
                    ticks: { color: textColor, font: { family: 'Outfit' } }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: textColor, font: { family: 'Outfit' } }
                }
            }
        }
    });
}

window.exportCSV = () => {
    const transactions = state.transactions;
    const headers = ['Data', 'Descrição', 'Categoria', 'Tipo', 'Valor'];
    const csvContent = [
        headers.join(','),
        ...transactions.map(t => [
            t.date,
            `"${t.description}"`,
            `"${t.category}"`,
            t.type,
            t.amount
        ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'loki_financeiro.csv';
    link.click();
};

function getFiscalSummary() {
    const totalAmount = (state.invoices || []).reduce((acc, inv) => acc + inv.amount, 0);
    const count = (state.invoices || []).length;
    return { totalAmount, count };
}

window.exportFiscalCSV = () => {
    const invoices = state.invoices;
    const headers = ['Data', 'Número', 'Cliente', 'Documento', 'Valor', 'Descrição'];
    const csvContent = [
        headers.join(','),
        ...invoices.map(inv => [
            inv.date,
            inv.number,
            `"${inv.clientName}"`,
            `"${inv.clientDoc}"`,
            inv.amount,
            `"${inv.description}"`
        ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'loki_notas_fiscais.csv';
    link.click();
};

// Clients Logic
function addClient(client) {
    state.clients.push(client);
    saveClients();
    renderClients();
}

function deleteClient(id) {
    if (confirm('Tem certeza que deseja excluir este cliente?')) {
        state.clients = state.clients.filter(c => c.id !== id);
        saveClients();
        renderClients();
    }
}

function saveClients() {
    localStorage.setItem('loki_clients', JSON.stringify(state.clients));
}

function renderClients() {
    const clients = state.clients.sort((a, b) => a.name.localeCompare(b.name));

    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('clients')}
            <main class="content">
                <header class="glass mb-4 flex-between">
                    <h2>Gestão de Clientes</h2>
                    <button class="btn-loki" onclick="showClientModal()">
                        <i class="fas fa-plus"></i> Novo Cliente
                    </button>
                </header>

                <div class="table-container">
                    <table class="w-full">
                        <thead>
                            <tr>
                                <th>Nome / Razão Social</th>
                                <th>CPF / CNPJ</th>
                                <th>Email</th>
                                <th>Telefone</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${clients.length ? clients.map(c => `
                                <tr>
                                    <td data-label="Nome">${c.name}</td>
                                    <td data-label="Doc">${c.doc}</td>
                                    <td data-label="Email">${c.email || '-'}</td>
                                    <td data-label="Fone">${c.phone || '-'}</td>
                                    <td data-label="Ações">
                                        <button class="btn-icon" onclick="deleteClient('${c.id}')" style="background:transparent; border:none; cursor:pointer;">
                                            <i class="fas fa-trash text-expense"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('') : '<tr><td colspan="5" class="text-center p-4">Nenhum cliente cadastrado.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
        ${renderClientModal()}
    `;
}

function renderClientModal() {
    return `
        <div id="clientModal" class="modal hidden">
            <div class="modal-content glass">
                <div class="flex-between mb-4">
                    <h3>Novo Cliente</h3>
                    <button class="btn-icon" onclick="closeClientModal()"><i class="fas fa-times"></i></button>
                </div>
                
                <div class="mb-4">
                    <label class="mb-2 block text-secondary" style="font-size: 0.85rem; font-weight: 600;">Selecione o Tipo de Cadastro:</label>
                    <div class="flex-column" style="display: flex; flex-direction: column; gap: 0.75rem; background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 12px; border: 1px solid var(--glass-border);">
                        <label style="display: flex; align-items: center; gap: 0.8rem; cursor: pointer; padding: 5px;">
                            <input type="radio" name="personType" value="pf" checked onchange="toggleClientType()" style="width: 20px; height: 20px; accent-color: var(--verde-loki);">
                            <span style="font-size: 0.95rem;">Pessoa Física (CPF)</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 0.8rem; cursor: pointer; padding: 5px;">
                            <input type="radio" name="personType" value="pj" onchange="toggleClientType()" style="width: 20px; height: 20px; accent-color: var(--verde-loki);">
                            <span style="font-size: 0.95rem;">Pessoa Jurídica (CNPJ)</span>
                        </label>
                    </div>
                </div>

                <form id="clientForm" onsubmit="handleClientSubmit(event)">
                    <div class="form-group">
                        <label id="docLabel">CPF</label>
                        <div style="position: relative;">
                            <input type="text" name="doc" id="clientDoc" class="glass-input w-full" required oninput="applyDocMask(this)" onblur="checkDoc(this)">
                            <button type="button" onclick="checkDoc(document.getElementById('clientDoc'))" style="position: absolute; right: 10px; top: 10px; border: none; background: transparent; color: var(--verde-acentuado); cursor: pointer; font-size: 1.2rem;" title="Buscar Dados">
                                <i class="fas fa-search"></i>
                            </button>
                        </div>
                        <small id="docFeedback" class="text-secondary" style="display: block; margin-top: 5px; min-height: 20px;"></small>
                    </div>

                    <div class="form-group">
                        <label>Nome Completo / Razão Social</label>
                        <input type="text" name="name" id="clientName" class="glass-input w-full" required>
                    </div>

                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" name="email" id="clientEmail" class="glass-input w-full">
                    </div>

                    <div class="form-group">
                        <label>Telefone</label>
                        <input type="text" name="phone" id="clientPhone" class="glass-input w-full" oninput="applyPhoneMask(this)">
                    </div>

                    <div class="form-group">
                        <label>Endereço</label>
                        <input type="text" name="address" id="clientAddress" class="glass-input w-full">
                    </div>

                    <button type="submit" class="btn-loki w-full">Salvar Cliente</button>
                </form>
            </div>
        </div>
    `;
}

window.showClientModal = () => {
    document.getElementById('clientModal').classList.remove('hidden');
    toggleClientType(); // Reset state
};

window.closeClientModal = () => {
    document.getElementById('clientModal').classList.add('hidden');
};

window.toggleClientType = () => {
    const type = document.querySelector('input[name="personType"]:checked').value;
    const docLabel = document.getElementById('docLabel');
    const docInput = document.getElementById('clientDoc');
    const docFeedback = document.getElementById('docFeedback');

    docInput.value = '';
    docFeedback.textContent = '';

    if (type === 'pf') {
        docLabel.textContent = 'CPF';
        docInput.placeholder = '000.000.000-00';
        docInput.maxLength = 14;
    } else {
        docLabel.textContent = 'CNPJ (Busca Automática)';
        docInput.placeholder = '00.000.000/0000-00';
        docInput.maxLength = 18;
    }
};

window.applyDocMask = (input) => {
    let value = input.value.replace(/\D/g, '');
    const type = document.querySelector('input[name="personType"]:checked').value;

    if (type === 'pf') {
        if (value.length > 11) value = value.slice(0, 11);
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    } else {
        if (value.length > 14) value = value.slice(0, 14);
        value = value.replace(/^(\d{2})(\d)/, '$1.$2');
        value = value.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
        value = value.replace(/\.(\d{3})(\d)/, '.$1/$2');
        value = value.replace(/(\d{4})(\d)/, '$1-$2');
    }

    input.value = value;
};

window.applyPhoneMask = (input) => {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);

    if (value.length > 10) {
        value = value.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
    } else {
        value = value.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
    }

    input.value = value;
};

window.checkDoc = async (input) => {
    const type = document.querySelector('input[name="personType"]:checked').value;
    const value = input.value.replace(/\D/g, '');
    const feedback = document.getElementById('docFeedback');

    // Feedback inicial
    feedback.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verificando...';
    feedback.style.color = 'var(--verde-acentuado)';

    // Pequeno delay para UX
    await new Promise(r => setTimeout(r, 300));

    if (type === 'pj') {
        if (value.length === 14) {
            feedback.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Buscando dados na Receita...';
            feedback.style.color = 'var(--verde-acentuado)';

            try {
                const response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${value}`);

                if (!response.ok) {
                    throw new Error('CNPJ não encontrado na base de dados.');
                }

                const data = await response.json();
                console.log('Dados recebidos:', data);

                document.getElementById('clientName').value = data.razao_social || data.nome_fantasia || '';
                document.getElementById('clientEmail').value = data.email || '';

                if (data.ddd_telefone_1) {
                    const ddd = data.ddd_telefone_1;
                    const tel = data.telefone_1;
                    document.getElementById('clientPhone').value = `(${ddd}) ${tel}`;
                }

                const address = `${data.logradouro}, ${data.numero} ${data.complemento || ''} - ${data.bairro}, ${data.municipio} - ${data.uf}`;
                document.getElementById('clientAddress').value = address;

                feedback.innerHTML = '<i class="fas fa-check-circle"></i> Empresa encontrada com sucesso!';
                feedback.style.color = 'var(--text-income)';
            } catch (error) {
                console.error('Erro na busca:', error);
                feedback.innerHTML = '<i class="fas fa-exclamation-circle"></i> ' + error.message;
                feedback.style.color = 'var(--text-expense)';
            }
        } else {
            feedback.innerHTML = '<i class="fas fa-exclamation-circle"></i> Digite o CNPJ completo (14 números).';
            feedback.style.color = 'var(--text-expense)';
        }
    } else {
        // Validação de CPF
        if (value.length === 11) {
            if (validateCPF(value)) {
                // Buscar CPF nos clientes já cadastrados
                const existingClient = state.clients.find(c => c.doc.replace(/\D/g, '') === value);

                if (existingClient) {
                    // Cliente já existe - preencher dados automaticamente
                    feedback.innerHTML = '<i class="fas fa-check-circle"></i> CPF encontrado! Dados preenchidos automaticamente';
                    feedback.style.color = 'var(--text-income)';

                    document.getElementById('clientName').value = existingClient.name || '';
                    document.getElementById('clientEmail').value = existingClient.email || '';
                    document.getElementById('clientPhone').value = existingClient.phone || '';
                    document.getElementById('clientAddress').value = existingClient.address || '';
                } else {
                    // CPF válido mas não cadastrado
                    feedback.innerHTML = '<i class="fas fa-check-circle"></i> CPF Válido - Preencha os dados abaixo';
                    feedback.style.color = 'var(--text-income)';

                    const nameField = document.getElementById('clientName');
                    setTimeout(() => {
                        nameField.focus();
                    }, 100);
                }
            } else {
                feedback.innerHTML = '<i class="fas fa-times-circle"></i> CPF Inválido';
                feedback.style.color = 'var(--text-expense)';
            }
        } else {
            feedback.innerHTML = '<i class="fas fa-exclamation-circle"></i> Digite o CPF completo (11 números).';
            feedback.style.color = 'var(--text-expense)';
        }
    }
};

function validateCPF(cpf) {
    cpf = cpf.replace(/[^\d]+/g, '');
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
    let soma = 0, resto;
    for (let i = 1; i <= 9; i++) soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if ((resto === 10) || (resto === 11)) resto = 0;
    if (resto !== parseInt(cpf.substring(9, 10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if ((resto === 10) || (resto === 11)) resto = 0;
    if (resto !== parseInt(cpf.substring(10, 11))) return false;
    return true;
}

window.handleClientSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const type = document.querySelector('input[name="personType"]:checked').value;

    const client = {
        id: Date.now().toString(),
        type,
        name: form.name.value,
        doc: form.doc.value,
        email: form.email.value,
        phone: form.phone.value,
        address: form.address.value,
        createdAt: new Date().toISOString()
    };

    addClient(client);
    closeClientModal();
    form.reset();
};

function saveInvoices() {
    localStorage.setItem('loki_invoices', JSON.stringify(state.invoices));
}

function saveBudgets() {
    localStorage.setItem('loki_budgets', JSON.stringify(state.budgets));
}

function saveServiceOrders() {
    localStorage.setItem('loki_service_orders', JSON.stringify(state.serviceOrders));
}

function generateFinancialFromDoc(doc, type) {
    const transaction = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
        type: 'income',
        description: `${type}: ${doc.description || doc.clientName || 'Documento'}`,
        amount: Number(doc.amount),
        category: type,
        date: new Date().toISOString().split('T')[0]
    };
    state.transactions.push(transaction);
    saveTransactions();
    alert(`Lançamento financeiro gerado para ${type}!`);
}

// Budgets Logic
function renderBudgets() {
    const budgets = state.budgets.sort((a, b) => new Date(b.date) - new Date(a.date));

    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('budgets')}
            <main class="content">
                <header class="glass mb-4 flex-between">
                    <h2>Gestão de Orçamentos</h2>
                    <button class="btn-loki" onclick="showBudgetModal()">
                        <i class="fas fa-plus"></i> Novo Orçamento
                    </button>
                </header>

                <div class="table-container">
                    <table class="w-full">
                        <thead>
                            <tr>
                                <th>Data</th>
                                <th>Cliente</th>
                                <th>Descrição</th>
                                <th>Valor</th>
                                <th>Status</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${budgets.length ? budgets.map(b => `
                                <tr>
                                    <td data-label="Data">${new Date(b.date).toLocaleDateString('pt-BR')}</td>
                                    <td data-label="Cliente">${b.clientName}</td>
                                    <td data-label="Descrição">${b.description}</td>
                                    <td data-label="Valor">${formatCurrency(b.amount)}</td>
                                    <td data-label="Status"><span class="badge ${b.status === 'aprovado' ? 'badge-income' : 'badge-expense'}">${b.status}</span></td>
                                    <td data-label="Ações">
                                        <button class="btn-icon" onclick="approveBudget('${b.id}')" title="Aprovar e Gerar Financeiro" ${b.status === 'aprovado' ? 'disabled style="opacity:0.5"' : 'style="background:transparent; border:none; cursor:pointer;"'}>
                                            <i class="fas fa-check text-income"></i>
                                        </button>
                                        <button class="btn-icon" onclick="deleteBudget('${b.id}')" style="background:transparent; border:none; cursor:pointer;">
                                            <i class="fas fa-trash text-expense"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('') : '<tr><td colspan="6" class="text-center p-4">Nenhum orçamento cadastrado.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
        ${renderBudgetModal()}
    `;
}

function renderBudgetModal() {
    return `
        <div id="budgetModal" class="modal hidden">
            <div class="modal-content glass">
                <div class="flex-between mb-4">
                    <h3>Novo Orçamento</h3>
                    <button class="btn-icon" onclick="closeBudgetModal()"><i class="fas fa-times"></i></button>
                </div>
                <form id="budgetForm" onsubmit="handleBudgetSubmit(event)">
                    <div class="form-group">
                        <label>Cliente</label>
                        <select name="clientName" class="glass-input w-full" required>
                            <option value="">Selecione um cliente</option>
                            ${state.clients.map(c => `<option value="${c.name}">${c.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Descrição do Serviço/Produtos</label>
                        <textarea name="description" class="glass-input w-full" rows="3" required></textarea>
                    </div>
                    <div class="form-group">
                        <label>Valor Total (R$)</label>
                        <input type="number" step="0.01" name="amount" class="glass-input w-full" required>
                    </div>
                    <button type="submit" class="btn-loki w-full">Salvar Orçamento</button>
                </form>
            </div>
        </div>
    `;
}

window.showBudgetModal = () => {
    document.getElementById('budgetModal').classList.remove('hidden');
};

window.closeBudgetModal = () => {
    document.getElementById('budgetModal').classList.add('hidden');
};

window.handleBudgetSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const budget = {
        id: Date.now().toString(),
        clientName: form.clientName.value,
        description: form.description.value,
        amount: Number(form.amount.value),
        date: new Date().toISOString().split('T')[0],
        status: 'pendente'
    };

    state.budgets.push(budget);
    saveBudgets();
    closeBudgetModal();
    renderBudgets();
};

window.approveBudget = (id) => {
    const budget = state.budgets.find(b => b.id === id);
    if (budget && budget.status !== 'aprovado') {
        budget.status = 'aprovado';
        saveBudgets();
        generateFinancialFromDoc(budget, 'Orçamento');
        renderBudgets();
    }
};

window.deleteBudget = (id) => {
    if (confirm('Excluir este orçamento?')) {
        state.budgets = state.budgets.filter(b => b.id !== id);
        saveBudgets();
        renderBudgets();
    }
};

// Service Orders Logic
function renderServiceOrders() {
    const osList = state.serviceOrders.sort((a, b) => new Date(b.date) - new Date(a.date));

    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('os')}
            <main class="content">
                <header class="glass mb-4 flex-between">
                    <h2>Ordens de Serviço</h2>
                    <button class="btn-loki" onclick="showOSModal()">
                        <i class="fas fa-plus"></i> Nova OS
                    </button>
                </header>

                <div class="table-container">
                    <table class="w-full">
                        <thead>
                            <tr>
                                <th>Data</th>
                                <th>Cliente</th>
                                <th>Equipamento/Serviço</th>
                                <th>Valor</th>
                                <th>Status</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${osList.length ? osList.map(os => `
                                <tr>
                                    <td data-label="Data">${new Date(os.date).toLocaleDateString('pt-BR')}</td>
                                    <td data-label="Cliente">${os.clientName}</td>
                                    <td data-label="Serviço">${os.description}</td>
                                    <td data-label="Valor">${formatCurrency(os.amount)}</td>
                                    <td data-label="Status"><span class="badge ${os.status === 'concluída' ? 'badge-income' : 'badge-expense'}">${os.status}</span></td>
                                    <td data-label="Ações">
                                        <button class="btn-icon" onclick="finalizeOS('${os.id}')" title="Finalizar e Gerar Financeiro" ${os.status === 'concluída' ? 'disabled style="opacity:0.5"' : 'style="background:transparent; border:none; cursor:pointer;"'}>
                                            <i class="fas fa-check-double text-income"></i>
                                        </button>
                                        <button class="btn-icon" onclick="deleteOS('${os.id}')" style="background:transparent; border:none; cursor:pointer;">
                                            <i class="fas fa-trash text-expense"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('') : '<tr><td colspan="6" class="text-center p-4">Nenhuma ordem de serviço cadastrada.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
        ${renderOSModal()}
    `;
}

function renderOSModal() {
    return `
        <div id="osModal" class="modal hidden">
            <div class="modal-content glass">
                <div class="flex-between mb-4">
                    <h3>Nova Ordem de Serviço</h3>
                    <button class="btn-icon" onclick="closeOSModal()"><i class="fas fa-times"></i></button>
                </div>
                <form id="osForm" onsubmit="handleOSSubmit(event)">
                    <div class="form-group">
                        <label>Cliente</label>
                        <select name="clientName" class="glass-input w-full" required>
                            <option value="">Selecione um cliente</option>
                            ${state.clients.map(c => `<option value="${c.name}">${c.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Descrição do Problema / Serviço</label>
                        <textarea name="description" class="glass-input w-full" rows="3" required></textarea>
                    </div>
                    <div class="form-group">
                        <label>Valor Estimado (R$)</label>
                        <input type="number" step="0.01" name="amount" class="glass-input w-full" required>
                    </div>
                    <button type="submit" class="btn-loki w-full">Abrir OS</button>
                </form>
            </div>
        </div>
    `;
}

window.showOSModal = () => {
    document.getElementById('osModal').classList.remove('hidden');
};

window.closeOSModal = () => {
    document.getElementById('osModal').classList.add('hidden');
};

window.handleOSSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const os = {
        id: Date.now().toString(),
        clientName: form.clientName.value,
        description: form.description.value,
        amount: Number(form.amount.value),
        date: new Date().toISOString().split('T')[0],
        status: 'em aberto'
    };

    state.serviceOrders.push(os);
    saveServiceOrders();
    closeOSModal();
    renderServiceOrders();
};

window.finalizeOS = (id) => {
    const os = state.serviceOrders.find(o => o.id === id);
    if (os && os.status !== 'concluída') {
        os.status = 'concluída';
        saveServiceOrders();
        generateFinancialFromDoc(os, 'Ordem de Serviço');
        renderServiceOrders();
    }
};

window.deleteOS = (id) => {
    if (confirm('Excluir esta OS?')) {
        state.serviceOrders = state.serviceOrders.filter(o => o.id !== id);
        saveServiceOrders();
        renderServiceOrders();
    }
};

// Invoice Logic
function renderInvoice() {
    const invoices = state.invoices.sort((a, b) => new Date(b.date) - new Date(a.date));

    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('invoice')}
            <main class="content">
                <header class="glass mb-4 flex-between">
                    <h2>Módulo Fiscal (NFS-e)</h2>
                    <button class="btn-loki" onclick="showInvoiceModal()">
                        <i class="fas fa-plus"></i> Emitir Nova NF
                    </button>
                </header>

                <div class="table-container">
                    <table class="w-full">
                        <thead>
                            <tr>
                                <th>Data</th>
                                <th>Número</th>
                                <th>Cliente</th>
                                <th>Valor</th>
                                <th>Arquivos</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${invoices.length ? invoices.map(inv => `
                                <tr>
                                    <td data-label="Data">${new Date(inv.date).toLocaleDateString('pt-BR')}</td>
                                    <td data-label="Número">${inv.number}</td>
                                    <td data-label="Cliente">${inv.clientName}</td>
                                    <td data-label="Valor">${formatCurrency(inv.amount)}</td>
                                    <td data-label="Arquivos">
                                        <button class="btn-icon" onclick="downloadPDF('${inv.id}')" title="Baixar PDF" style="background:transparent; border:none; cursor:pointer;">
                                            <i class="fas fa-file-pdf text-expense"></i>
                                        </button>
                                        <button class="btn-icon" onclick="downloadXML('${inv.id}')" title="Baixar XML" style="background:transparent; border:none; cursor:pointer;">
                                            <i class="fas fa-file-code text-income"></i>
                                        </button>
                                    </td>
                                    <td data-label="Ações">
                                        <button class="btn-icon" onclick="deleteInvoice('${inv.id}')" style="background:transparent; border:none; cursor:pointer;">
                                            <i class="fas fa-trash text-expense"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('') : '<tr><td colspan="6" class="text-center p-4">Nenhuma nota fiscal emitida.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
        ${renderInvoiceModal()}
    `;
}

function renderInvoiceModal() {
    return `
        <div id="invoiceModal" class="modal hidden">
            <div class="modal-content glass" style="max-width: 600px;">
                <div class="flex-between mb-4">
                    <h3>Emissão de Nota Fiscal</h3>
                    <button class="btn-icon" onclick="closeInvoiceModal()"><i class="fas fa-times"></i></button>
                </div>
                <form id="invoiceForm" onsubmit="handleInvoiceSubmit(event)">
                    <div class="form-group">
                        <label>Cliente</label>
                        <select name="clientIndex" id="invoiceClient" class="glass-input w-full" required onchange="updateInvoiceFields()">
                            <option value="">Selecione um cliente</option>
                            ${state.clients.map((c, index) => `<option value="${index}">${c.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>CNPJ/CPF do Cliente</label>
                        <input type="text" id="invoiceClientDoc" class="glass-input w-full" readonly style="opacity:0.7">
                    </div>
                    <div class="form-group">
                        <label>Descrição do Serviço</label>
                        <textarea name="description" class="glass-input w-full" rows="3" required placeholder="Ex: Desenvolvimento de software..."></textarea>
                    </div>
                    <div class="form-group">
                        <label>Valor Total (R$)</label>
                        <input type="number" step="0.01" name="amount" class="glass-input w-full" required>
                    </div>
                    <div class="mb-4" style="display: flex; gap: 1rem; align-items: center;">
                        <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                            <input type="checkbox" name="generateFinancial" checked style="width: 18px; height: 18px;"> Gerar Lançamento Financeiro
                        </label>
                    </div>
                    <button type="submit" class="btn-loki w-full">
                        <i class="fas fa-check-circle"></i> Emitir NF e Salvar
                    </button>
                </form>
            </div>
        </div>
    `;
}

window.showInvoiceModal = () => {
    document.getElementById('invoiceModal').classList.remove('hidden');
};

window.closeInvoiceModal = () => {
    document.getElementById('invoiceModal').classList.add('hidden');
};

window.updateInvoiceFields = () => {
    const index = document.getElementById('invoiceClient').value;
    const docField = document.getElementById('invoiceClientDoc');
    if (index !== "") {
        docField.value = state.clients[index].doc;
    } else {
        docField.value = "";
    }
};

window.handleInvoiceSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const client = state.clients[form.clientIndex.value];

    const invoice = {
        id: Date.now().toString(),
        number: `2026${String(state.invoices.length + 1).padStart(4, '0')}`,
        clientName: client.name,
        clientDoc: client.doc,
        description: form.description.value,
        amount: Number(form.amount.value),
        date: new Date().toISOString().split('T')[0]
    };

    state.invoices.push(invoice);
    saveInvoices();

    if (form.generateFinancial.checked) {
        generateFinancialFromDoc(invoice, 'Nota Fiscal');
    }

    closeInvoiceModal();
    renderInvoice();
};

window.downloadPDF = (id) => {
    const inv = state.invoices.find(i => i.id === id);
    if (!inv) return;

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const primaryColor = '#1A8F6A';

    doc.setFillColor(primaryColor);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('NOTA FISCAL DE SERVIÇO', 105, 25, { align: 'center' });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    let y = 60;

    doc.setFontSize(14); doc.setTextColor(primaryColor);
    doc.text('EMITENTE', 20, y); y += 10;
    doc.setFontSize(12); doc.setTextColor(0, 0, 0);
    doc.text(state.currentUser.name, 20, y); y += 20;

    doc.setFontSize(14); doc.setTextColor(primaryColor);
    doc.text('TOMADOR DO SERVIÇO', 20, y); y += 10;
    doc.setFontSize(12); doc.setTextColor(0, 0, 0);
    doc.text(`Nome: ${inv.clientName}`, 20, y); y += 7;
    doc.text(`CPF / CNPJ: ${inv.clientDoc}`, 20, y); y += 20;

    doc.setFillColor(240, 240, 240);
    doc.rect(20, y, 170, 10, 'F');
    doc.setFontSize(10);
    doc.text('DESCRIÇÃO DO SERVIÇO', 25, y + 7);
    doc.text('VALOR', 160, y + 7); y += 15;

    doc.setFontSize(12);
    doc.text(inv.description, 25, y);
    doc.text(`R$ ${inv.amount.toFixed(2)}`, 160, y); y += 50;

    doc.setDrawColor(primaryColor);
    doc.line(20, y, 190, y); y += 10;
    doc.setFontSize(14); doc.setTextColor(primaryColor);
    doc.text(`TOTAL A PAGAR: R$ ${inv.amount.toFixed(2)}`, 190, y, { align: 'right' });

    doc.save(`NF-${inv.number}.pdf`);
};

window.downloadXML = (id) => {
    const inv = state.invoices.find(i => i.id === id);
    if (!inv) return;

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<nfse>
    <infNfse>
        <numero>${inv.number}</numero>
        <dataEmissao>${inv.date}</dataEmissao>
        <prestador>
            <nome>${state.currentUser.name}</nome>
        </prestador>
        <tomador>
            <nome>${inv.clientName}</nome>
            <documento>${inv.clientDoc}</documento>
        </tomador>
        <servico>
            <itemListaServico>01.01</itemListaServico>
            <discriminacao>${inv.description}</discriminacao>
            <valorServicos>${inv.amount.toFixed(2)}</valorServicos>
        </servico>
    </infNfse>
</nfse>`;

    const blob = new Blob([xml], { type: 'application/xml' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `NF-${inv.number}.xml`;
    link.click();
};

window.deleteInvoice = (id) => {
    if (confirm('Tem certeza que deseja cancelar/excluir esta NF?')) {
        state.invoices = state.invoices.filter(i => i.id !== id);
        saveInvoices();
        renderInvoice();
    }
};

// Settings Logic
function renderSettings() {
    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('settings')}
            <main class="content">
                <header class="glass mb-4">
                    <h2>Configurações</h2>
                </header>

                <div class="grid-cards">
                    <div class="glass card">
                        <h3 class="mb-4">Perfil do Usuário</h3>
                        <form onsubmit="updateProfile(event)">
                            <div class="form-group">
                                <label>Nome</label>
                                <input type="text" name="name" class="glass-input w-full" value="${state.currentUser.name}" required>
                            </div>
                            <div class="form-group">
                                <label>Email</label>
                                <input type="email" name="email" class="glass-input w-full" value="${state.currentUser.email}" readonly style="opacity: 0.7; cursor: not-allowed;">
                            </div>
                            <button type="submit" class="btn-loki mt-2">Salvar Alterações</button>
                        </form>
                    </div>

                    <div class="glass card">
                        <h3 class="mb-4">Dados e Backup</h3>
                        <p class="text-secondary mb-4">Seus dados são salvos automaticamente no navegador. Faça um backup regular para garantir.</p>
                        <button onclick="downloadBackup()" class="btn-loki w-full">
                            <i class="fas fa-download"></i> Baixar Backup dos Dados
                        </button>
                        <input type="file" id="restoreFile" style="display: none" onchange="restoreBackup(this)">
                        <button onclick="document.getElementById('restoreFile').click()" class="btn-loki w-full mt-2" style="background: transparent; border: 1px solid var(--verde-loki);">
                            <i class="fas fa-upload"></i> Restaurar Backup
                        </button>
                    </div>

                    <div class="glass card">
                        <h3 class="mb-4 text-danger">Zona de Perigo</h3>
                        <button onclick="logout()" class="btn-loki mt-2" style="background: var(--text-danger);">
                            <i class="fas fa-sign-out-alt"></i> Sair da Conta
                        </button>
                    </div>
                </div>
            </main>
        </div>
    `;
}

window.updateProfile = (e) => {
    e.preventDefault();
    const name = e.target.name.value;

    state.currentUser.name = name;
    localStorage.setItem('loki_user', JSON.stringify(state.currentUser));

    // Update users array
    const users = JSON.parse(localStorage.getItem('loki_users') || '[]');
    const userIndex = users.findIndex(u => u.email === state.currentUser.email);
    if (userIndex !== -1) {
        users[userIndex].name = name;
        localStorage.setItem('loki_users', JSON.stringify(users));
    }

    alert('Perfil atualizado com sucesso!');
    renderSettings(); // Re-render to update sidebar name
};

window.toggleTheme = () => {
    const newTheme = state.theme === 'dark' ? 'light' : 'dark';
    state.theme = newTheme;
    localStorage.setItem('loki_theme', newTheme);
    applyTheme(newTheme);
};

window.downloadBackup = () => {
    const data = {
        users: JSON.parse(localStorage.getItem('loki_users') || '[]'),
        transactions: JSON.parse(localStorage.getItem('loki_transactions') || '[]'),
        theme: localStorage.getItem('loki_theme') || 'dark',
        currentUser: state.currentUser,
        backupDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `loki_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
};

window.restoreBackup = (input) => {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);

            if (data.users) localStorage.setItem('loki_users', JSON.stringify(data.users));
            if (data.transactions) localStorage.setItem('loki_transactions', JSON.stringify(data.transactions));
            if (data.theme) localStorage.setItem('loki_theme', data.theme);

            alert('Backup restaurado com sucesso! A página será recarregada.');
            location.reload();
        } catch (err) {
            alert('Erro ao restaurar backup: Arquivo inválido.');
            console.error(err);
        }
    };
    reader.readAsText(file);
};
