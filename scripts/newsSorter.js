let news = [
    {header: "50% SALE FROM LIAN HUAN INC.", date: "20.03.2026", time: "02:28", status: "important"},
    {header: "PINEHACKS REVEALS PINEAPP v1.3", date: "16.03.2026", time: "06:56", status: "default"},
    {header: "NETGHOST STOPS SUPPORT FOR ANDROID 9", date: "12.02.2026", time: "14:48", status: "important"},
    {header: "TERMINALIST AI NOW SUPPORTS VOICE COMMANDS", date: "22.03.2026", time: "13:37", status: "default"},
    {header: "SNAKEATER ANTIVIRUS PREVENTS MASSIVE RANSOMWARE ATTACK", date: "18.03.2026", time: "11:11", status: "very important"},
    {header: "ZER0TECH STORE REACHES 100,000 ACTIVE USERS!", date: "10.03.2026", time: "23:59", status: "important"},
    {header: "CYBERSHIELD macOS EDITION: WHAT'S NEW?", date: "05.03.2026", time: "09:11", status: "default"},
    {header: "WARNING: FAKE 'WINCRACK' COPIES SPREADING MALWARE", date: "01.03.2026", time: "01:23", status: "very important"},
    {header: "SPRING CYBER SALE: UP TO 70% OFF ON ALL AI SOFT", date: "28.02.2026", time: "05:56", status: "default"},
    {header: "BLUETOOTH SNIPER TEMPORARILY REMOVED FOR REVIEW", date: "25.02.2026", time: "09:11", status: "very important"},
    {header: "WINLAND UI GETS A MAJOR REDESIGN", date: "15.02.2026", time: "00:01", status: "important"},
    {header: "asdsadasdsadsad", date: "22.03.2026", time: "12:12", status: "default"},
    {header: "21332134213", date: "22.03.2026", time: "23:23", status: "default"}
];

news = news.map(item => ({
    ...item,
    description: "бу-бу-бу бе-бе-бе"
}));

let cardsContainer = document.getElementById("cards");

function parseDateTime(dateStr, timeStr) {
    let [day, month, year] = dateStr.split(".");
    let [hour, minute] = timeStr.split(":");

    return new Date(year, month - 1, day, hour, minute);
}

const moreBtn = document.getElementById("more-btn");
let showAll = false;

function displayNews() {
    cardsContainer.innerHTML = "";

    const visibleNews = showAll ? news : news.slice(0, 6);

    visibleNews.forEach(item => {
        let card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <h3>${item.header}</h3>
            <p>
                Status:
                ${item.status === "very important"
                    ? `<b>${item.status.toUpperCase()}</b>`
                    : item.status.toUpperCase()}
            </p>
            <p>Date: ${item.date}</p>
            <p>Time: ${item.time}</p>
            <button>Show</button>
        `;

        const showPageBtn = card.querySelector("button");

        showPageBtn.addEventListener("click", function() {
            openModal(item);
        });

        cardsContainer.appendChild(card);
    });
}

moreBtn.addEventListener("click", function() {
    showAll = true;
    moreBtn.remove();
    displayNews();
});

const modal = document.getElementById("modal");
const closeModal = document.getElementById("close-modal");

function openModal(item) {
    document.getElementById("modal-title").textContent = item.header;
    document.getElementById("modal-status").textContent = item.status;
    document.getElementById("modal-date").textContent = item.date;
    document.getElementById("modal-time").textContent = item.time;
    document.getElementById("modal-description").textContent = item.description;

    modal.classList.add("show");
}

closeModal.addEventListener("click", function() {
    modal.classList.remove("show");
});

news.sort((a, b) => parseDateTime(b.date, b.time) - parseDateTime(a.date, a.time));
displayNews();