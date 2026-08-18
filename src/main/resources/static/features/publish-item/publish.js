import { injectNavbar, requireLogin } from '../../shared/js/layout.js';
import { getCategories, uploadImage, createItem } from '../../shared/js/api.js';

const form = document.getElementById('publishItemForm');
const categorySelect = document.getElementById('categoryId');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const uiMessage = document.getElementById('uiMessage');

// end date/time is split into 3 separate inputs (date + hour + minute dropdowns)
// because the native <input type="time"> picker behaves differently across browsers
const endDateInput = document.getElementById('endDate');
const endHourSelect = document.getElementById('endHour');
const endMinuteSelect = document.getElementById('endMinute');

// show a message box, disappears after 5 sec
function showStatus(text, isError = false) {
    uiMessage.textContent = text;
    uiMessage.className = `ui-message ${isError ? 'error' : 'success'}`;
    uiMessage.style.display = 'block';
    setTimeout(() => { uiMessage.style.display = 'none'; }, 5000);
}

// fill the hour (00-23) and minute (00-59) dropdowns
function populateTimeDropdowns() {
    if (!endHourSelect || !endMinuteSelect) return;

    let hourOptions = '<option value="" disabled selected>שעה</option>';
    for (let h = 0; h < 24; h++) {
        const hourString = h.toString().padStart(2, '0');
        hourOptions += `<option value="${hourString}">${hourString}</option>`;
    }
    endHourSelect.innerHTML = hourOptions;

    let minuteOptions = '<option value="" disabled selected>דקות</option>';
    for (let m = 0; m < 60; m++) {
        const minuteString = m.toString().padStart(2, '0');
        minuteOptions += `<option value="${minuteString}">${minuteString}</option>`;
    }
    endMinuteSelect.innerHTML = minuteOptions;
}

// open the browser's date picker when clicking the date input
function forceNativeDatePicker(inputEl) {
    if (inputEl && typeof inputEl.showPicker === 'function') {
        try {
            inputEl.showPicker();
        } catch (error) {
            console.warn('showPicker blocked:', error);
        }
    }
}

// runs on page load, checks login, loads categories, sets up the form
async function initialize() {
    if (!requireLogin()) return;
    await injectNavbar();

    populateTimeDropdowns();

    // can't pick a date in the past
    if (endDateInput) {
        const today = new Date();
        const formattedToday = today.toISOString().split('T')[0];
        endDateInput.min = formattedToday;
    }

    try {
        const categories = await getCategories();
        categorySelect.innerHTML = '<option value="" disabled selected>בחר קטגוריה</option>';
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            categorySelect.appendChild(option);
        });
    } catch (err) {
        console.error(err);
        categorySelect.innerHTML = '<option value="" disabled>שגיאה בטעינת קטגוריות</option>';
    }

    if (endDateInput) {
        endDateInput.addEventListener('click', () => forceNativeDatePicker(endDateInput));
    }
}

// validates the form, uploads the image, then creates the item
async function handleFormSubmit(event) {
    event.preventDefault();
    submitBtn.disabled = true;
    submitBtn.textContent = 'מעבד פרסום...';
    uiMessage.style.display = 'none';

    try {
        const fileInput = document.getElementById('imageFile');
        if (!fileInput.files[0]) throw new Error('אנא בחר קובץ תמונה להעלאה.');

        const rawDate = endDateInput.value;
        const rawHour = endHourSelect.value;
        const rawMinute = endMinuteSelect.value;

        if (!rawDate || !rawHour || !rawMinute) {
            throw new Error('אנא מלא את כל שדות התאריך והשעה של סיום המכרז.');
        }

        // "YYYY-MM-DDTHH:MM:00"
        const combinedIsoDateTime = `${rawDate}T${rawHour}:${rawMinute}:00`;

        const targetDateTime = new Date(combinedIsoDateTime);
        const currentDateTime = new Date();

        if (targetDateTime <= currentDateTime) {
            throw new Error('מועד סיום המכרז חייב להיות זמן עתידי בלבד (מאוחר יותר מהשעה הנוכחית).');
        }

        const uploadResponse = await uploadImage(fileInput.files[0]);
        const uploadedImagePath = uploadResponse.imagePath;

        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const payload = {
            title: document.getElementById('title').value,
            description: document.getElementById('description').value,
            startingPrice: parseFloat(document.getElementById('startingPrice').value),
            endTime: combinedIsoDateTime,
            sellerId: currentUser?.id,
            category: { id: parseInt(categorySelect.value, 10) },
            images: [
                { imageUrl: uploadedImagePath }
            ]
        };

        await createItem(payload);

        showStatus('המוצר פורסם בהצלחה!', false);
        form.reset();
        populateTimeDropdowns();

    } catch (err) {
        console.error(err);
        showStatus(`פרסום המכירה נכשל: ${err.message}`, true);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'פרסם מכירה עכשיו';
    }
}

document.addEventListener('DOMContentLoaded', initialize);
form.addEventListener('submit', handleFormSubmit);

cancelBtn.addEventListener('click', () => {
    form.reset();
    populateTimeDropdowns();
    uiMessage.style.display = 'none';
});
