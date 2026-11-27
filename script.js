const state = {
    currentDate: new Date(),
    currentMonth: new Date().getMonth(),
    currentYear: new Date().getFullYear(),
    selectedDate: null,
    tiffinData: {},
    settings: {
        monthlyAmount: 3000,
        lunchPrice: 50,
        dinnerPrice: 60,
        autoMark: true,
        reminder: false,
        theme: 'light'
    }
};

const elements = {
    calendarBody: document.getElementById('calendarBody'),
    currentMonth: document.getElementById('currentMonth'),
    prevMonth: document.getElementById('prevMonth'),
    nextMonth: document.getElementById('nextMonth'),
    goToday: document.getElementById('goToday'),
    lunchTodayStatus: document.getElementById('lunchTodayStatus'),
    dinnerTodayStatus: document.getElementById('dinnerTodayStatus'),
    lunchTaken: document.getElementById('lunchTaken'),
    lunchSkipped: document.getElementById('lunchSkipped'),
    dinnerTaken: document.getElementById('dinnerTaken'),
    dinnerSkipped: document.getElementById('dinnerSkipped'),
    lunchProgress: document.getElementById('lunchProgress'),
    dinnerProgress: document.getElementById('dinnerProgress'),
    dayModal: document.getElementById('dayModal'),
    closeModal: document.getElementById('closeModal'),
    modalTitle: document.getElementById('modalTitle'),
    lunchReasonContainer: document.getElementById('lunchReasonContainer'),
    dinnerReasonContainer: document.getElementById('dinnerReasonContainer'),
    lunchReason: document.getElementById('lunchReason'),
    dinnerReason: document.getElementById('dinnerReason'),
    lunchCustomReason: document.getElementById('lunchCustomReason'),
    dinnerCustomReason: document.getElementById('dinnerCustomReason'),
    dayNotes: document.getElementById('dayNotes'),
    saveDay: document.getElementById('saveDay'),
    clearDay: document.getElementById('clearDay'),
    reportModal: document.getElementById('reportModal'),
    reportBtn: document.getElementById('reportBtn'),
    closeReport: document.getElementById('closeReport'),
    reportContent: document.getElementById('reportContent'),
    downloadReport: document.getElementById('downloadReport'),
    settingsModal: document.getElementById('settingsModal'),
    settingsBtn: document.getElementById('settingsBtn'),
    closeSettings: document.getElementById('closeSettings'),
    monthlyAmount: document.getElementById('monthlyAmount'),
    lunchPrice: document.getElementById('lunchPrice'),
    dinnerPrice: document.getElementById('dinnerPrice'),
    autoMark: document.getElementById('autoMark'),
    reminder: document.getElementById('reminder'),
    saveSettings: document.getElementById('saveSettings'),
    clearAllData: document.getElementById('clearAllData'),
    themeToggle: document.getElementById('themeToggle'),
    exportBtn: document.getElementById('exportBtn'),
    importBtn: document.getElementById('importBtn'),
    importInput: document.getElementById('importInput'),
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toastMessage')
};

const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

function getDateKey(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getTodayKey() {
    const today = new Date();
    return getDateKey(today.getFullYear(), today.getMonth(), today.getDate());
}

function showToast(message, type = 'success') {
    elements.toastMessage.textContent = message;
    elements.toast.querySelector('i').className = type === 'success'
        ? 'fas fa-check-circle'
        : 'fas fa-exclamation-circle';
    elements.toast.classList.add('show');
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

function formatDate(day, month, year) {
    return `${day} ${monthNames[month]} ${year}`;
}

function loadData() {
    const savedData = localStorage.getItem('tiffinTrackerData');
    if (savedData) {
        state.tiffinData = JSON.parse(savedData);
    }
    const savedSettings = localStorage.getItem('tiffinTrackerSettings');
    if (savedSettings) {
        state.settings = { ...state.settings, ...JSON.parse(savedSettings) };
    }
    applySettings();
}

function saveData() {
    localStorage.setItem('tiffinTrackerData', JSON.stringify(state.tiffinData));
}

function saveSettings() {
    localStorage.setItem('tiffinTrackerSettings', JSON.stringify(state.settings));
}

function applySettings() {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
    elements.themeToggle.innerHTML = state.settings.theme === 'dark'
        ? '<i class="fas fa-sun"></i>'
        : '<i class="fas fa-moon"></i>';
    elements.monthlyAmount.value = state.settings.monthlyAmount;
    elements.lunchPrice.value = state.settings.lunchPrice;
    elements.dinnerPrice.value = state.settings.dinnerPrice;
    elements.autoMark.checked = state.settings.autoMark;
    elements.reminder.checked = state.settings.reminder;
}

function autoMarkToday() {
    if (!state.settings.autoMark) return;
    const todayKey = getTodayKey();
    if (!state.tiffinData[todayKey]) {
        state.tiffinData[todayKey] = {
            lunch: { status: 'taken', reason: '', customReason: '' },
            dinner: { status: 'taken', reason: '', customReason: '' },
            notes: '',
            autoMarked: true,
            createdAt: new Date().toISOString()
        };
        saveData();
    }
}

function checkDateChange() {
    const now = new Date();
    const currentDay = now.getDate();
    if (state.lastCheckedDay !== currentDay) {
        state.lastCheckedDay = currentDay;
        autoMarkToday();
        renderCalendar();
        updateTodayStatus();
    }
}

function renderCalendar() {
    elements.calendarBody.innerHTML = '';
    elements.currentMonth.textContent = `${monthNames[state.currentMonth]} ${state.currentYear}`;
    const firstDay = new Date(state.currentYear, state.currentMonth, 1).getDay();
    const daysInMonth = new Date(state.currentYear, state.currentMonth + 1, 0).getDate();
    const today = new Date();
    const todayDate = today.getDate();
    const todayMonth = today.getMonth();
    const todayYear = today.getFullYear();
    for (let i = 0; i < firstDay; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.classList.add('day-cell', 'empty');
        elements.calendarBody.appendChild(emptyCell);
    }
    for (let day = 1; day <= daysInMonth; day++) {
        const dayCell = document.createElement('div');
        dayCell.classList.add('day-cell');
        const dateKey = getDateKey(state.currentYear, state.currentMonth, day);
        const dayData = state.tiffinData[dateKey];
        const dayNumber = document.createElement('span');
        dayNumber.classList.add('day-number');
        dayNumber.textContent = day;
        dayCell.appendChild(dayNumber);
        const mealIndicators = document.createElement('div');
        mealIndicators.classList.add('meal-indicators');
        if (dayData) {
            dayCell.classList.add('has-data');
            const lunchStatus = dayData.lunch?.status;
            const dinnerStatus = dayData.dinner?.status;
            if (lunchStatus === 'taken' && dinnerStatus === 'taken') {
                dayCell.classList.add('both-taken');
            } else if (lunchStatus === 'skipped' && dinnerStatus === 'skipped') {
                dayCell.classList.add('both-skipped');
            } else if (lunchStatus === 'taken' && dinnerStatus === 'skipped') {
                dayCell.classList.add('lunch-only');
            } else if (lunchStatus === 'skipped' && dinnerStatus === 'taken') {
                dayCell.classList.add('dinner-only');
            } else if (lunchStatus || dinnerStatus) {
                dayCell.classList.add('partial');
            }
            if (lunchStatus) {
                const lunchDot = document.createElement('span');
                lunchDot.classList.add('meal-dot', 'lunch', lunchStatus);
                mealIndicators.appendChild(lunchDot);
            }
            if (dinnerStatus) {
                const dinnerDot = document.createElement('span');
                dinnerDot.classList.add('meal-dot', 'dinner', dinnerStatus);
                mealIndicators.appendChild(dinnerDot);
            }
        }
        dayCell.appendChild(mealIndicators);
        if (day === todayDate && state.currentMonth === todayMonth && state.currentYear === todayYear) {
            dayCell.classList.add('today');
        }
        dayCell.addEventListener('click', () => openDayModal(day));
        elements.calendarBody.appendChild(dayCell);
    }
    updateSummary();
}

function updateSummary() {
    const daysInMonth = new Date(state.currentYear, state.currentMonth + 1, 0).getDate();
    let lunchTaken = 0, lunchSkipped = 0;
    let dinnerTaken = 0, dinnerSkipped = 0;
    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = getDateKey(state.currentYear, state.currentMonth, day);
        const dayData = state.tiffinData[dateKey];
        if (dayData) {
            if (dayData.lunch?.status === 'taken') lunchTaken++;
            if (dayData.lunch?.status === 'skipped') lunchSkipped++;
            if (dayData.dinner?.status === 'taken') dinnerTaken++;
            if (dayData.dinner?.status === 'skipped') dinnerSkipped++;
        }
    }
    elements.lunchTaken.textContent = lunchTaken;
    elements.lunchSkipped.textContent = lunchSkipped;
    elements.dinnerTaken.textContent = dinnerTaken;
    elements.dinnerSkipped.textContent = dinnerSkipped;
    const lunchTotal = lunchTaken + lunchSkipped;
    const dinnerTotal = dinnerTaken + dinnerSkipped;
    elements.lunchProgress.style.width = lunchTotal > 0
        ? `${(lunchTaken / lunchTotal) * 100}%`
        : '0%';
    elements.dinnerProgress.style.width = dinnerTotal > 0
        ? `${(dinnerTaken / dinnerTotal) * 100}%`
        : '0%';
}

function updateTodayStatus() {
    const todayKey = getTodayKey();
    const todayData = state.tiffinData[todayKey];
    if (todayData) {
        elements.lunchTodayStatus.textContent = todayData.lunch?.status === 'taken'
            ? '✅ Taken'
            : todayData.lunch?.status === 'skipped'
                ? '❌ Skipped'
                : '-';
        elements.dinnerTodayStatus.textContent = todayData.dinner?.status === 'taken'
            ? '✅ Taken'
            : todayData.dinner?.status === 'skipped'
                ? '❌ Skipped'
                : '-';
    } else {
        elements.lunchTodayStatus.textContent = '-';
        elements.dinnerTodayStatus.textContent = '-';
    }
}

function openDayModal(day) {
    state.selectedDate = day;
    const dateKey = getDateKey(state.currentYear, state.currentMonth, day);
    const dayData = state.tiffinData[dateKey];
    elements.modalTitle.textContent = formatDate(day, state.currentMonth, state.currentYear);
    document.querySelectorAll('.toggle-btn').forEach(btn => btn.classList.remove('active'));
    elements.lunchReasonContainer.classList.remove('show');
    elements.dinnerReasonContainer.classList.remove('show');
    elements.lunchReason.value = '';
    elements.dinnerReason.value = '';
    elements.lunchCustomReason.value = '';
    elements.dinnerCustomReason.value = '';
    elements.dayNotes.value = '';
    if (dayData) {
        if (dayData.lunch?.status) {
            const lunchBtn = document.querySelector(`.toggle-btn[data-meal="lunch"][data-status="${dayData.lunch.status}"]`);
            if (lunchBtn) {
                lunchBtn.classList.add('active');
                if (dayData.lunch.status === 'skipped') {
                    elements.lunchReasonContainer.classList.add('show');
                }
            }
            elements.lunchReason.value = dayData.lunch.reason || '';
            elements.lunchCustomReason.value = dayData.lunch.customReason || '';
        }
        if (dayData.dinner?.status) {
            const dinnerBtn = document.querySelector(`.toggle-btn[data-meal="dinner"][data-status="${dayData.dinner.status}"]`);
            if (dinnerBtn) {
                dinnerBtn.classList.add('active');
                if (dayData.dinner.status === 'skipped') {
                    elements.dinnerReasonContainer.classList.add('show');
                }
            }
            elements.dinnerReason.value = dayData.dinner.reason || '';
            elements.dinnerCustomReason.value = dayData.dinner.customReason || '';
        }
        elements.dayNotes.value = dayData.notes || '';
    }
    elements.dayModal.classList.add('active');
}

function closeDayModal() {
    elements.dayModal.classList.remove('active');
    state.selectedDate = null;
}

function saveDayData() {
    if (!state.selectedDate) return;
    const dateKey = getDateKey(state.currentYear, state.currentMonth, state.selectedDate);
    const lunchBtn = document.querySelector('.toggle-btn[data-meal="lunch"].active');
    const dinnerBtn = document.querySelector('.toggle-btn[data-meal="dinner"].active');
    const lunchStatus = lunchBtn ? lunchBtn.dataset.status : null;
    const dinnerStatus = dinnerBtn ? dinnerBtn.dataset.status : null;
    if (!lunchStatus && !dinnerStatus && !elements.dayNotes.value.trim()) {
        delete state.tiffinData[dateKey];
    } else {
        state.tiffinData[dateKey] = {
            lunch: {
                status: lunchStatus,
                reason: elements.lunchReason.value,
                customReason: elements.lunchCustomReason.value
            },
            dinner: {
                status: dinnerStatus,
                reason: elements.dinnerReason.value,
                customReason: elements.dinnerCustomReason.value
            },
            notes: elements.dayNotes.value,
            updatedAt: new Date().toISOString()
        };
    }
    saveData();
    renderCalendar();
    updateTodayStatus();
    closeDayModal();
    showToast('Saved successfully!');
}

function clearDayData() {
    if (!state.selectedDate) return;
    const dateKey = getDateKey(state.currentYear, state.currentMonth, state.selectedDate);
    delete state.tiffinData[dateKey];
    saveData();
    renderCalendar();
    updateTodayStatus();
    closeDayModal();
    showToast('Day cleared!');
}

function generateReport() {
    const daysInMonth = new Date(state.currentYear, state.currentMonth + 1, 0).getDate();
    let lunchTaken = 0, lunchSkipped = 0;
    let dinnerTaken = 0, dinnerSkipped = 0;
    let skippedDays = [];
    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = getDateKey(state.currentYear, state.currentMonth, day);
        const dayData = state.tiffinData[dateKey];
        if (dayData) {
            if (dayData.lunch?.status === 'taken') lunchTaken++;
            if (dayData.lunch?.status === 'skipped') {
                lunchSkipped++;
                skippedDays.push({
                    day,
                    meal: 'Lunch',
                    reason: dayData.lunch.reason || dayData.lunch.customReason || 'No reason'
                });
            }
            if (dayData.dinner?.status === 'taken') dinnerTaken++;
            if (dayData.dinner?.status === 'skipped') {
                dinnerSkipped++;
                skippedDays.push({
                    day,
                    meal: 'Dinner',
                    reason: dayData.dinner.reason || dayData.dinner.customReason || 'No reason'
                });
            }
        }
    }
    const monthlyAmount = state.settings.monthlyAmount;
    const lunchDeduction = lunchSkipped * state.settings.lunchPrice;
    const dinnerDeduction = dinnerSkipped * state.settings.dinnerPrice;
    const totalDeduction = lunchDeduction + dinnerDeduction;
    const payableAmount = Math.max(0, monthlyAmount - totalDeduction);
    let html = `
        <div class="report-section">
            <h4><i class="fas fa-calendar"></i> ${monthNames[state.currentMonth]} ${state.currentYear}</h4>
            <div class="report-stats">
                <div class="report-stat">
                    <div class="value">${lunchTaken + dinnerTaken}</div>
                    <div class="label">Total Meals Taken</div>
                </div>
                <div class="report-stat">
                    <div class="value">${lunchSkipped + dinnerSkipped}</div>
                    <div class="label">Total Meals Skipped</div>
                </div>
            </div>
        </div>
        <div class="report-section">
            <h4><i class="fas fa-sun"></i> Lunch Summary</h4>
            <div class="report-stats">
                <div class="report-stat">
                    <div class="value" style="color: var(--taken-color);">${lunchTaken}</div>
                    <div class="label">Taken</div>
                </div>
                <div class="report-stat">
                    <div class="value" style="color: var(--skipped-color);">${lunchSkipped}</div>
                    <div class="label">Skipped</div>
                </div>
            </div>
        </div>
        <div class="report-section">
            <h4><i class="fas fa-moon"></i> Dinner Summary</h4>
            <div class="report-stats">
                <div class="report-stat">
                    <div class="value" style="color: var(--taken-color);">${dinnerTaken}</div>
                    <div class="label">Taken</div>
                </div>
                <div class="report-stat">
                    <div class="value" style="color: var(--skipped-color);">${dinnerSkipped}</div>
                    <div class="label">Skipped</div>
                </div>
            </div>
        </div>
        <div class="report-section">
            <h4><i class="fas fa-rupee-sign"></i> Cost Summary</h4>
            <div class="report-stats">
                <div class="report-stat">
                    <div class="value">₹${monthlyAmount}</div>
                    <div class="label">Monthly Amount</div>
                </div>
                <div class="report-stat">
                    <div class="value" style="color: var(--skipped-color);">₹${totalDeduction}</div>
                    <div class="label">Skipped Deduction</div>
                </div>
            </div>
            <div class="report-stats">
                <div class="report-stat">
                    <div class="value">₹${lunchDeduction}</div>
                    <div class="label">Lunch Deduction</div>
                </div>
                <div class="report-stat">
                    <div class="value">₹${dinnerDeduction}</div>
                    <div class="label">Dinner Deduction</div>
                </div>
            </div>
            <div class="cost-summary" style="margin-top: 15px;">
                <div class="amount">₹${payableAmount}</div>
                <div class="label">Total Amount to Pay</div>
            </div>
        </div>
    `;
    if (skippedDays.length > 0) {
        html += `
            <div class="report-section">
                <h4><i class="fas fa-list"></i> Skipped Meals Details</h4>
                <ul class="report-list">
                    ${skippedDays.map(item => `
                        <li>
                            <strong>${item.day} ${monthNames[state.currentMonth]}</strong> -
                            ${item.meal}: ${item.reason}
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
    }
    elements.reportContent.innerHTML = html;
    elements.reportModal.classList.add('active');
}

function closeReportModal() {
    elements.reportModal.classList.remove('active');
}

function downloadReport() {
    const daysInMonth = new Date(state.currentYear, state.currentMonth + 1, 0).getDate();
    let lunchTaken = 0, lunchSkipped = 0;
    let dinnerTaken = 0, dinnerSkipped = 0;
    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = getDateKey(state.currentYear, state.currentMonth, day);
        const dayData = state.tiffinData[dateKey];
        if (dayData) {
            if (dayData.lunch?.status === 'taken') lunchTaken++;
            if (dayData.lunch?.status === 'skipped') lunchSkipped++;
            if (dayData.dinner?.status === 'taken') dinnerTaken++;
            if (dayData.dinner?.status === 'skipped') dinnerSkipped++;
        }
    }
    const monthlyAmount = state.settings.monthlyAmount;
    const lunchDeduction = lunchSkipped * state.settings.lunchPrice;
    const dinnerDeduction = dinnerSkipped * state.settings.dinnerPrice;
    const totalDeduction = lunchDeduction + dinnerDeduction;
    const payableAmount = Math.max(0, monthlyAmount - totalDeduction);
    const report = `
========================================
TIFFIN TRACKER - MONTHLY REPORT
========================================
Month: ${monthNames[state.currentMonth]} ${state.currentYear}
----------------------------------------
LUNCH SUMMARY
----------------------------------------
Taken: ${lunchTaken} days
Skipped: ${lunchSkipped} days
Deduction: ₹${lunchDeduction}
----------------------------------------
DINNER SUMMARY
----------------------------------------
Taken: ${dinnerTaken} days
Skipped: ${dinnerSkipped} days
Deduction: ₹${dinnerDeduction}
----------------------------------------
TOTAL
----------------------------------------
Total Meals Taken: ${lunchTaken + dinnerTaken}
Total Meals Skipped: ${lunchSkipped + dinnerSkipped}
Monthly Amount: ₹${monthlyAmount}
Skipped Deduction: ₹${totalDeduction}
Amount to Pay: ₹${payableAmount}
========================================
Generated on: ${new Date().toLocaleString()}
========================================
    `;
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tiffin-report-${monthNames[state.currentMonth]}-${state.currentYear}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Report downloaded!');
}

function openSettingsModal() {
    elements.settingsModal.classList.add('active');
}

function closeSettingsModal() {
    elements.settingsModal.classList.remove('active');
}

function saveSettingsData() {
    state.settings.monthlyAmount = parseInt(elements.monthlyAmount.value) || 0;
    state.settings.lunchPrice = parseInt(elements.lunchPrice.value) || 0;
    state.settings.dinnerPrice = parseInt(elements.dinnerPrice.value) || 0;
    state.settings.autoMark = elements.autoMark.checked;
    state.settings.reminder = elements.reminder.checked;
    saveSettings();
    closeSettingsModal();
    showToast('Settings saved!');
    if (state.settings.autoMark) {
        autoMarkToday();
        renderCalendar();
        updateTodayStatus();
    }
}

function clearAllData() {
    if (confirm('Are you sure you want to delete ALL data? This cannot be undone!')) {
        state.tiffinData = {};
        saveData();
        renderCalendar();
        updateTodayStatus();
        closeSettingsModal();
        showToast('All data cleared!');
    }
}

function toggleTheme() {
    state.settings.theme = state.settings.theme === 'light' ? 'dark' : 'light';
    saveSettings();
    applySettings();
}

function exportData() {
    const exportObj = {
        data: state.tiffinData,
        settings: state.settings,
        exportedAt: new Date().toISOString()
    };
    const dataStr = JSON.stringify(exportObj, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tiffin-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Data exported!');
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedObj = JSON.parse(e.target.result);
            if (importedObj.data) {
                state.tiffinData = { ...state.tiffinData, ...importedObj.data };
                saveData();
            }
            if (importedObj.settings) {
                state.settings = { ...state.settings, ...importedObj.settings };
                saveSettings();
                applySettings();
            }
            renderCalendar();
            updateTodayStatus();
            showToast('Data imported successfully!');
        } catch (error) {
            showToast('Error importing data!', 'error');
            console.error('Import error:', error);
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}

function goToPrevMonth() {
    state.currentMonth--;
    if (state.currentMonth < 0) {
        state.currentMonth = 11;
        state.currentYear--;
    }
    renderCalendar();
}

function goToNextMonth() {
    state.currentMonth++;
    if (state.currentMonth > 11) {
        state.currentMonth = 0;
        state.currentYear++;
    }
    renderCalendar();
}

function goToToday() {
    const today = new Date();
    state.currentMonth = today.getMonth();
    state.currentYear = today.getFullYear();
    renderCalendar();
}

function setupEventListeners() {
    elements.prevMonth.addEventListener('click', goToPrevMonth);
    elements.nextMonth.addEventListener('click', goToNextMonth);
    elements.goToday.addEventListener('click', goToToday);
    elements.closeModal.addEventListener('click', closeDayModal);
    elements.saveDay.addEventListener('click', saveDayData);
    elements.clearDay.addEventListener('click', clearDayData);
    elements.dayModal.addEventListener('click', (e) => {
        if (e.target === elements.dayModal) closeDayModal();
    });
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const meal = btn.dataset.meal;
            const status = btn.dataset.status;
            document.querySelectorAll(`.toggle-btn[data-meal="${meal}"]`).forEach(b => {
                b.classList.remove('active');
            });
            btn.classList.add('active');
            const reasonContainer = meal === 'lunch'
                ? elements.lunchReasonContainer
                : elements.dinnerReasonContainer;
            if (status === 'skipped') {
                reasonContainer.classList.add('show');
            } else {
                reasonContainer.classList.remove('show');
            }
        });
    });
    elements.reportBtn.addEventListener('click', generateReport);
    elements.closeReport.addEventListener('click', closeReportModal);
    elements.downloadReport.addEventListener('click', downloadReport);
    elements.reportModal.addEventListener('click', (e) => {
        if (e.target === elements.reportModal) closeReportModal();
    });
    elements.settingsBtn.addEventListener('click', openSettingsModal);
    elements.closeSettings.addEventListener('click', closeSettingsModal);
    elements.saveSettings.addEventListener('click', saveSettingsData);
    elements.clearAllData.addEventListener('click', clearAllData);
    elements.settingsModal.addEventListener('click', (e) => {
        if (e.target === elements.settingsModal) closeSettingsModal();
    });
    elements.themeToggle.addEventListener('click', toggleTheme);
    elements.exportBtn.addEventListener('click', exportData);
    elements.importBtn.addEventListener('click', () => elements.importInput.click());
    elements.importInput.addEventListener('change', importData);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeDayModal();
            closeReportModal();
            closeSettingsModal();
        }
    });
    setInterval(checkDateChange, 60000);
}

function init() {
    loadData();
    autoMarkToday();
    renderCalendar();
    updateTodayStatus();
    setupEventListeners();
    state.lastCheckedDay = new Date().getDate();
    console.log('🍱 Tiffin Tracker Pro initialized!');
}

document.addEventListener('DOMContentLoaded', init);
