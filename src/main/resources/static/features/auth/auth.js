import { injectNavbar } from '../../shared/js/layout.js';

const API_BASE_URL = 'http://localhost:8080/api';

const tabLogin = document.getElementById('tabLogin');
const tabRegister = document.getElementById('tabRegister');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const uiMessage = document.getElementById('uiMessage');

// show a message box, red if error
function showMessage(text, isError = false) {
    uiMessage.textContent = text;
    uiMessage.className = `ui-message ${isError ? 'error' : 'success'}`;
    uiMessage.style.display = 'block';
}

// switch between login form and register form
function toggleTabs(activeTab, inactiveTab, showForm, hideForm) {
    activeTab.classList.add('active');
    inactiveTab.classList.remove('active');
    showForm.classList.remove('hidden');
    hideForm.classList.add('hidden');
    uiMessage.style.display = 'none';
}

tabLogin.addEventListener('click', () => toggleTabs(tabLogin, tabRegister, loginForm, registerForm));
tabRegister.addEventListener('click', () => toggleTabs(tabRegister, tabLogin, registerForm, loginForm));

// login form submit, send to backend and save the user session
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    uiMessage.style.display = 'none';

    const payload = {
        username: document.getElementById('loginUsername').value.trim(),
        password: document.getElementById('loginPassword').value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'התחברות נכשלה');
        }

        showMessage('התחברות בוצעה בהצלחה! מנתב לגלריה...');

        // save session so other pages know we are logged in
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('currentUser', JSON.stringify({ id: data.id, username: data.username, fullName: data.fullName }));

        setTimeout(() => {
            window.location.href = '../gallery/index.html';
        }, 1200);

    } catch (err) {
        console.error('login error:', err);
        showMessage(`שגיאה: ${err.message}`, true);
    }
});

// register form submit, creates account and logs in right away
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    uiMessage.style.display = 'none';

    const payload = {
        fullName: document.getElementById('regName').value.trim(),
        username: document.getElementById('regUsername').value.trim(),
        email: document.getElementById('regEmail').value.trim(),
        password: document.getElementById('regPassword').value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'הרשמה נכשלה');
        }

        showMessage('החשבון נוצר בהצלחה! מבצע התחברות...');

        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('currentUser', JSON.stringify({ id: data.id, username: data.username, fullName: data.fullName }));

        setTimeout(() => {
            window.location.href = '../gallery/index.html';
        }, 1200);

    } catch (err) {
        console.error('register error:', err);
        showMessage(`שגיאה: ${err.message}`, true);
    }
});

document.addEventListener('DOMContentLoaded', injectNavbar);
