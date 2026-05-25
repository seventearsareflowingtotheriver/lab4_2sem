let utils = []; 
window.token = "";
let currentSorting = ""; 
let currentFilteredData = [];

let searchElement = document.getElementById("search");
let cardsContainer = document.getElementById("cards");
let minPriceField = document.getElementById("min-value");
let maxPriceField = document.getElementById("max-value");
let chartSelect = document.getElementById('chart-type-select');

document.addEventListener("authStateChanged", () => {
    const adminPanel = document.getElementById("admin-panel");
    if (adminPanel) {
        adminPanel.style.display = window.userRole === "admin" ? "flex" : "none";
    }
    displayData();
});

async function loadDataFromServer() {
    let minPrice = minPriceField ? minPriceField.value : 0;
    let maxPrice = maxPriceField ? maxPriceField.value : 10000;
    let searchQuery = searchElement ? searchElement.value.trim().toLowerCase() : "";

    let url = new URL("https://backend-for-students-production.up.railway.app/api/items-query");
    if (minPrice) url.searchParams.append("minPrice", minPrice);
    if (maxPrice) url.searchParams.append("maxPrice", maxPrice);
    
    if (currentSorting) {
        url.searchParams.append("sorting", currentSorting);
    }

    try {
        let response = await fetch(url);
        let data = await response.json();
        
        utils = data.map(item => ({ ...item, amount: 1 }));
        currentFilteredData = [...utils];
        
        displayData(); 
    } catch (err) {
        console.error(err);
    }
}

function displayData() {
    if (!cardsContainer) return;
    cardsContainer.innerHTML = "";

    currentFilteredData.forEach(item => {
        let card = document.createElement("div");
        card.className = "card";
        
        let adminControls = window.userRole === "admin" ? `
            <div style="display: flex; gap: 5px; margin-top: 10px;">
                <button onclick='editItem("${item._id || item.id}")' style="flex: 1; border-color: #ff9900; color: #ff9900;">Edit</button>
                <button onclick='deleteItem("${item._id || item.id}")' style="flex: 1; border-color: var(--color-accent); color: var(--color-accent);">Del</button>
            </div>
        ` : "";

        card.innerHTML = `
            <h3>${item.name}</h3>
            <p>Type: ${item.type}</p>
            <p>System: ${item.system}</p>
            <p><b>$${item.price}</b></p>
            <button onclick='addToCart(${JSON.stringify(item)})'>Add to cart</button> 
            ${adminControls}
        `;
        cardsContainer.appendChild(card);
    });

    renderCanvasChart();
}

async function deleteItem(id) {
    if (!id) return;
    try {
        let response = await fetch(`https://backend-for-students-production.up.railway.app/api/items/${id}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${window.token}` }
        });
        if (response.ok) loadDataFromServer();
    } catch (err) {
        console.error(err);
    }
}

async function editItem(id) {
    if (!id) return;
    let newPrice = prompt("Enter new price:");
    if (!newPrice || isNaN(newPrice)) return;

    try {
        let response = await fetch(`https://backend-for-students-production.up.railway.app/api/items/${id}`, {
            method: "PUT",
            headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${window.token}` 
            },
            body: JSON.stringify({ price: parseFloat(newPrice) })
        });
        if (response.ok) loadDataFromServer();
    } catch (err) {
        console.error(err);
    }
}

function renderCanvasChart() {
    const canvas = document.getElementById('analyticsCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const typeCounts = {};
    currentFilteredData.forEach(item => {
        typeCounts[item.type] = (typeCounts[item.type] || 0) + 1;
    });

    const labels = Object.keys(typeCounts);
    const values = Object.values(typeCounts);
    const total = values.reduce((sum, val) => sum + val, 0);

    if (total === 0) return;

    const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'];
    const mode = chartSelect ? chartSelect.value : 'pie';

    if (mode === 'pie') {
        let startAngle = 0;
        labels.forEach((label, i) => {
            let sliceAngle = (values[i] / total) * 2 * Math.PI;
            ctx.fillStyle = colors[i % colors.length];
            ctx.beginPath();
            ctx.moveTo(150, 200); 
            ctx.arc(150, 200, 120, startAngle, startAngle + sliceAngle);
            ctx.closePath();
            ctx.fill();
            ctx.fillRect(320, 50 + i * 25, 15, 15);
            ctx.fillStyle = "black";
            ctx.font = "14px Arial";
            ctx.fillText(`${label} (${values[i]})`, 345, 63 + i * 25);
            startAngle += sliceAngle;
        });
    } else if (mode === 'bar') {
        const maxVal = Math.max(...values);
        labels.forEach((label, i) => {
            let barHeight = (values[i] / maxVal) * 250; 
            let x = 50 + i * 75;
            let y = 320 - barHeight;
            ctx.fillStyle = colors[i % colors.length];
            ctx.fillRect(x, y, 50, barHeight);
            ctx.fillStyle = "black";
            ctx.font = "12px Arial";
            ctx.fillText(values[i], x + 20, y - 8);
            ctx.fillText(label.substring(0, 8), x, 340); 
        });
    } else if (mode === 'line') {
        const maxVal = Math.max(...values);
        ctx.strokeStyle = "#36A2EB";
        ctx.lineWidth = 3;
        let points = labels.map((label, i) => ({
            x: 50 + i * 75,
            y: 320 - (values[i] / maxVal) * 250,
            label: label,
            val: values[i]
        }));
        ctx.beginPath();
        points.forEach((p, i) => {
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
        points.forEach(p => {
            ctx.fillStyle = "#FF6384";
            ctx.beginPath();
            ctx.arc(p.x, p.y, 5, 0, 2 * Math.PI);
            ctx.fill();
            ctx.fillStyle = "black";
            ctx.fillText(p.val, p.x - 5, p.y - 10);
            ctx.fillText(p.label.substring(0, 8), p.x - 10, 340);
        });
    }
}

if (chartSelect) chartSelect.addEventListener('change', renderCanvasChart);

let ascSortBtn = document.getElementById("asc-sort");
let descSortBtn = document.getElementById("desc-sort");
let nameAzSortBtn = document.getElementById("name-az-sort");
let nameZaSortBtn = document.getElementById("name-za-sort");

if (ascSortBtn) ascSortBtn.onclick = () => { currentSorting = "price_asc"; loadDataFromServer(); };
if (descSortBtn) descSortBtn.onclick = () => { currentSorting = "price_desc"; loadDataFromServer(); };
if (nameAzSortBtn) nameAzSortBtn.onclick = () => { currentSorting = "name_asc"; loadDataFromServer(); };
if (nameZaSortBtn) nameZaSortBtn.onclick = () => { currentSorting = "name_desc"; loadDataFromServer(); };

function addToCart(item) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let existing = cart.find(cartItem => cartItem.name === item.name);
    if (existing) {
        existing.amount++;
    } else {
        cart.push({ ...item, amount: 1 });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
}

let addItemButton = document.getElementById("add-item");

async function addItem() {
    let name = document.getElementById("new-name").value;
    let type = document.getElementById("new-type").value;
    let system = document.getElementById("new-system").value;
    let price = parseFloat(document.getElementById("new-price").value) || 0;

    if (!name || !type || !system) return;

    try {
        let response = await fetch("https://backend-for-students-production.up.railway.app/api/items", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${window.token}` 
            },
            body: JSON.stringify({ name, type, system, price })
        });

        if (response.ok) {
            loadDataFromServer();
            document.getElementById("new-name").value = "";
            document.getElementById("new-type").value = "";
            document.getElementById("new-system").value = "";
            document.getElementById("new-price").value = "";
        }
    } catch(err) {
        console.error(err);
    }
}

if (searchElement) searchElement.addEventListener("input", loadDataFromServer);
if (minPriceField) minPriceField.addEventListener("input", loadDataFromServer);
if (maxPriceField) maxPriceField.addEventListener("input", loadDataFromServer);
if (addItemButton) addItemButton.addEventListener("click", addItem);

loadDataFromServer();