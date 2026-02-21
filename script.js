let isLogin = true;
let totalWaste = 0;
let wasteChart;

// 1. AUTHENTICATION TOGGLE
function toggleAuth() {
    isLogin = !isLogin;
    document.getElementById('form-title').innerText = isLogin ? "Welcome Back" : "Start Your Journey";
    document.getElementById('main-btn').innerText = isLogin ? "Login" : "Sign Up";
}

document.getElementById('auth-form').addEventListener('submit', (e) => {
    e.preventDefault();
    showDashboard();
});

function showDashboard() {
    document.getElementById('auth-container').classList.add('hidden');
    document.getElementById('dashboard-container').classList.remove('hidden');
    
    if ("Notification" in window) Notification.requestPermission();
    initChart();
}

// 2. PANTRY & EXPIRY LOGIC
function addToPantry() {
    const item = document.getElementById('pantry-item').value;
    const dateVal = document.getElementById('expiry-date').value;
    
    if (!item || !dateVal) return;

    const expiryDate = new Date(dateVal);
    const today = new Date();
    const diffDays = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));

    const list = document.getElementById('pantry-list');
    const li = document.createElement('li');
    
    if (diffDays <= 7 && diffDays >= 0) {
        li.className = "warning-item";
        li.innerHTML = `<span><strong>${item}</strong></span> <span class="status-tag tag-soon">Expires in ${diffDays} days!</span>`;
        sendNotification(item, diffDays);
    } else {
        li.innerHTML = `<span>${item}</span> <span class="status-tag tag-ok">Due: ${dateVal}</span>`;
    }

    list.prepend(li);
}

function sendNotification(item, days) {
    if (Notification.permission === "granted") {
        new Notification("Expiry Alert 🚨", {
            body: `Your ${item} expires in ${days} days. Use it soon to reduce waste!`
        });
    }
}

// 3. WASTE TRACKING LOGIC
function logWaste() {
    const name = document.getElementById('waste-name').value;
    const weight = parseFloat(document.getElementById('waste-weight').value);

    if (name && weight > 0) {
        totalWaste += weight;
        
        // Update Stats
        document.getElementById('stat-waste').innerText = totalWaste.toFixed(1);
        document.getElementById('stat-co2').innerText = (totalWaste * 2.5).toFixed(1);

        // Update List
        const li = document.createElement('li');
        li.innerHTML = `<span>${name}</span> <span>${weight}kg</span>`;
        document.getElementById('waste-history').prepend(li);

        // Update Chart
        wasteChart.data.datasets[0].data[6] += weight; // Adds to Sunday (demo)
        wasteChart.update();
    }
}

// 4. CHART INITIALIZATION
function initChart() {
    const ctx = document.getElementById('wasteChart').getContext('2d');
    wasteChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Waste (kg)',
                data: [0.5, 0.8, 0.3, 1.1, 0.4, 0.2, 0],
                borderColor: '#2d6a4f',
                backgroundColor: 'rgba(116, 198, 157, 0.1)',
                fill: true,
                tension: 0.4
            }]
        }
    });
}

function logout() { location.reload(); }