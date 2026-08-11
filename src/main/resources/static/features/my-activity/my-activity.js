import { injectNavbar } from '../../shared/js/layout.js';
import { getImageUrl } from '../../shared/js/api.js';

const API_BASE_URL = 'http://localhost:8080/api';

let activityCache = {
    bids: [],
    sales: [],
    wins: [],
    watchlist: []
};

let activityGridContainer = null;
let tabButtons = [];

// get the logged in user from localStorage, null if not logged in
function getAuthenticatedUser() {
    try {
        const session = localStorage.getItem('currentUser');
        if (!session) return null;
        const parsed = JSON.parse(session);
        return parsed && parsed.id ? parsed : null;
    } catch (error) {
        console.error(error);
        return null;
    }
}

// watchlist is just item ids saved in localStorage, so we need to go fetch the actual items
async function loadLocalWatchlist() {
    try {
        const ids = JSON.parse(localStorage.getItem('user_watchlist') || '[]');
        if (ids.length === 0) {
            activityCache.watchlist = [];
            return;
        }
        const response = await fetch(`${API_BASE_URL}/items/batch?ids=${ids.join(',')}`);
        activityCache.watchlist = response.ok ? await response.json() : [];
    } catch (error) {
        activityCache.watchlist = [];
    }
}

// format date to dd/mm/yyyy, hh:mm in hebrew locale
function formatDateString(dateString) {
    if (!dateString) return '--/--/---- --:--';
    try {
        const date = new Date(dateString);
        return date.toLocaleString('he-IL', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (e) {
        return dateString;
    }
}

// build the html card for one item, badge/label depends on which tab we're in
function createItemCardHTML(item, tabContext) {
    const secureBase64Fallback = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

    const hasImage = item.images && item.images.length > 0 && item.images[0].imageUrl;
    const imageUrl = hasImage ? getImageUrl(item.images[0].imageUrl) : secureBase64Fallback;

    const hasCurrentPrice = item.currentPrice !== null && item.currentPrice !== undefined && item.currentPrice > 0;
    const resolvedPrice = hasCurrentPrice ? item.currentPrice : (item.startingPrice || 0);
    const priceLabel = hasCurrentPrice ? 'הצעה מובילה' : 'מחיר התחלתי';

    let badgeClass = 'active';
    let badgeText = 'פעיל';

    if (tabContext === 'wins') {
        badgeClass = 'winning';
        badgeText = 'זכייה במכרז';
    } else if (item.status === 'SOLD' || new Date(item.endTime) < new Date()) {
        badgeClass = 'closed';
        badgeText = 'נסגר';
    }

    return `
        <div class="activity-card" data-id="${item.id}">
            <h3>${item.title || 'מוצר ללא כותרת'}</h3>

            ${hasImage ? `
            <div class="card-image-wrapper" style="height: 120px; text-align: center; margin-bottom: 10px;">
                <img src="${imageUrl}" alt="Product image" style="max-height: 100%; max-width: 100%; object-fit: contain;"
                     onerror="this.onerror=null; this.src='${secureBase64Fallback}';">
            </div>` : ''}

            <p>${priceLabel}: <strong>${resolvedPrice.toLocaleString()} ש"ח</strong></p>
            <p>סיום: <span>${formatDateString(item.endTime)}</span></p>

            <span class="status-badge ${badgeClass}">${badgeText}</span>

            <a href="../item-details/index.html?id=${item.id}" class="btn-action-link">צפה בפרטים</a>
        </div>
    `;
}

// render the given list of items into the grid, or show empty message
function renderGrid(list, tabContext) {
    if (!activityGridContainer) return;

    if (!list || list.length === 0) {
        activityGridContainer.innerHTML = `
            <div class="no-activity-message">
                לא נמצאו רשומות התואמות לקטגוריה זו במסגרת החשבון שלך.
            </div>
        `;
        return;
    }

    activityGridContainer.innerHTML = list.map(item => createItemCardHTML(item, tabContext)).join('');
}

// keep the same tab selected after a page refresh
function restoreActiveTab() {
    const savedTabId = sessionStorage.getItem('activeActivityTab');
    if (savedTabId) {
        const targetTab = document.getElementById(savedTabId);
        if (targetTab) {
            tabButtons.forEach(btn => btn.classList.remove('active'));
            targetTab.classList.add('active');
        }
    }
}

// clicking a tab switches the grid and saves the choice for later
function bindTabNavigation() {
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            sessionStorage.setItem('activeActivityTab', button.id);

            let targetKey = 'bids';
            if (button.id === 'tabSales') targetKey = 'sales';
            if (button.id === 'tabWins') targetKey = 'wins';
            if (button.id === 'tabWatchlist') targetKey = 'watchlist';

            renderGrid(activityCache[targetKey], targetKey);
        });
    });
}

// load bids/sales/wins from the server + watchlist from localStorage, then render
async function fetchUserActivityData() {
    const userSession = getAuthenticatedUser();

    if (!userSession) {
        window.location.href = '../auth/index.html';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/activity?userId=${userSession.id}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) {
            throw new Error(`activity fetch failed: ${response.status}`);
        }

        const data = await response.json();

        activityCache.bids = data.bids || [];
        activityCache.sales = data.sales || [];
        activityCache.wins = data.wins || [];

        await loadLocalWatchlist();

        const activeTab = document.querySelector('.activity-tabs .tab-btn.active');
        let initialKey = 'bids';
        if (activeTab) {
            if (activeTab.id === 'tabSales') initialKey = 'sales';
            if (activeTab.id === 'tabWins') initialKey = 'wins';
            if (activeTab.id === 'tabWatchlist') initialKey = 'watchlist';
        }

        renderGrid(activityCache[initialKey], initialKey);

    } catch (error) {
        console.error(error);
        if (activityGridContainer) {
            activityGridContainer.innerHTML = `
                <div class="no-activity-message" style="color: red; border-color: red;">
                    תקלה בתקשורת מול השרת בתהליך שליפת הפעילויות שלך.
                </div>
            `;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    activityGridContainer = document.getElementById('activityGrid');
    tabButtons = document.querySelectorAll('.activity-tabs .tab-btn');

    restoreActiveTab();
    injectNavbar();
    bindTabNavigation();
    fetchUserActivityData();
});
