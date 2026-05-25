let cart = JSON.parse(localStorage.getItem("cart")) || [];
let cartContainer = document.getElementById("cart-items");
const pushOrderButton = document.getElementById("push-order");

let total = 0;
window.token = "";

function displayCart() {
    cartContainer.innerHTML = "";
    total = 0;

    cart.forEach((item, index) => {
        total += item.price * item.amount;

        let div = document.createElement("div");
        div.className = "card";

        div.innerHTML = `
            <h3>${item.name}</h3>
            <p>Type: ${item.type}</p>
            <p>System: ${item.system}</p>

            <p>Price: <b>$${item.price}</b></p>

            <p>
                Amount: 
                <button onclick="decreaseAmount(${index})">-</button>
                <b>${item.amount}</b>
                <button onclick="increaseAmount(${index})">+</button>
            </p>

            <p>
                Subtotal: 
                <b>$${(item.price * item.amount).toFixed(2)}</b>
            </p>

            <button onclick="removeItem(${index})">
                Remove
            </button>
        `;

        cartContainer.appendChild(div);
    });

    let totalFix = total === 0
        ? "FREE"
        : `$${total.toFixed(2)}`;

    let cartSize = cart.reduce((sum, item) => sum + item.amount, 0);

    let amountFix = cartSize === 1 ? "item" : "items";

    document.getElementById("total-res").innerText =
        `TOTAL: ${totalFix} for ${cartSize} ${amountFix}`;
}

function increaseAmount(index) {
    cart[index].amount++;

    localStorage.setItem("cart", JSON.stringify(cart));

    displayCart();
}

function decreaseAmount(index) {
    if (cart[index].amount > 1) {
        cart[index].amount--;
    } else {
        cart.splice(index, 1);
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    displayCart();
}

function removeItem(index) {
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    displayCart();
}

if (pushOrderButton) {
    pushOrderButton.addEventListener('click', () => {
        if (cart.length === 0) return;

        if (!window.token) {
            alert("Unauthorized. Register or log in to place an order.");
            const modalWindow = document.getElementById("login");
            if (modalWindow) modalWindow.classList.add("show");
            return;
        }

        alert("Order completed.");
        cart = [];
        localStorage.setItem("cart", JSON.stringify(cart));
        displayCart();
    });
}

displayCart();