// wrapper functions around the backend REST api, so pages don't call fetch directly

const API_BASE_URL = 'http://localhost:8080/api';

// get all categories for the filter dropdown
export async function getCategories() {
    const response = await fetch(`${API_BASE_URL}/categories`);
    if (!response.ok) throw new Error(`Categories fetch failed: ${response.status}`);
    return response.json();
}

// if there's no image just point to the placeholder
export function getImageUrl(filename) {
    if (!filename) return '../../shared/components/placeholder.png';
    return `${API_BASE_URL}/media/${filename}`;
}

// send the image file to the server, used when publishing a new item
export async function uploadImage(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/media/upload`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) throw new Error(`Upload failed: ${response.status}`);
    return response.json();
}

// create a new auction item
export async function createItem(itemData) {
    const response = await fetch(`${API_BASE_URL}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData)
    });
    if (!response.ok) throw new Error(`Creation failed: ${response.status}`);
    return response;
}

// get items, filters is optional (keyword, category, price range)
export async function getItems(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const url = queryParams ? `${API_BASE_URL}/items?${queryParams}` : `${API_BASE_URL}/items`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Items fetch failed: ${response.status}`);
    return response.json();
}

// get one item with all its details
export async function getItemById(id) {
    const response = await fetch(`${API_BASE_URL}/items/${id}`);
    if (!response.ok) throw new Error(`Failed to fetch item ${id}`);
    return response.json();
}

// get the bids/sales/wins of a user, for the my activity page
export async function getActivity(userId) {
    const response = await fetch(`${API_BASE_URL}/activity?userId=${userId}`);
    if (!response.ok) throw new Error(`Activity fetch failed: ${response.status}`);
    return response.json();
}

// send a bid (manual or proxy) to the server
export async function placeBid(bidData) {
    const response = await fetch(`${API_BASE_URL}/bids`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bidData)
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `שגיאה בהגשת הצעה (${response.status})`);
    }

    return response.json();
}
