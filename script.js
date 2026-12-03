
"use strict";

// ===== STORAGE KEYS =====
const CART_KEY = "shopeasy-modern-cart";
const ORDERS_KEY = "shopeasy-demo-orders";

// ===== LOAD SAVED DATA =====
function loadSavedData(key) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : [];
    } catch (error) {
        return [];
    }
}

let cart = loadSavedData(CART_KEY);
let orders = loadSavedData(ORDERS_KEY);

if (!Array.isArray(cart)) cart = [];
if (!Array.isArray(orders)) orders = [];

// Keep only valid cart items
cart = cart.filter(item =>
    item &&
    typeof item.name === "string" &&
    Number.isFinite(Number(item.price)) &&
    Number(item.price) >= 0 &&
    Number.isInteger(Number(item.quantity)) &&
    Number(item.quantity) > 0
).map(item => ({
    name: item.name,
    price: Number(item.price),
    quantity: Number(item.quantity)
}));

// ===== HELPER FUNCTIONS =====
function formatRupees(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
}

function saveCart() {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
        alert("Cart could not be saved in this browser.");
    }
}

function saveOrders() {
    try {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
        return true;
    } catch (error) {
        alert("Order History could not be saved in this browser.");
        return false;
    }
}

function getElement(id) {
    return document.getElementById(id);
}

function scrollToSection(id) {
    const section = getElement(id);

    if (section) {
        section.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

// ===== ADD TO CART =====
function addToCart(productName, price) {
    if (
        typeof productName !== "string" ||
        !productName.trim() ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 0
    ) {
        alert("Invalid product details.");
        return;
    }

    price = Number(price);

    const existingItem = cart.find(
        item => item.name === productName
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: productName,
            price: price,
            quantity: 1
        });
    }

    updateCart();
    alert(productName + " added to cart!");
}

// ===== DISPLAY CART =====
function updateCart() {
    const cartItems = getElement("cartItems");
    const totalElement = getElement("total");
    const cartCount = getElement("cartCount");

    let total = 0;
    let count = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        count += item.quantity;
    });

    if (cartCount) {
        cartCount.textContent = count;
    }

    if (totalElement) {
        totalElement.textContent =
            "Total: " + formatRupees(total);
    }

    if (cartItems) {
        cartItems.replaceChildren();

        if (cart.length === 0) {
            cartItems.textContent = "Your cart is empty.";
        } else {
            cart.forEach((item, index) => {
                const itemDiv = document.createElement("div");
                itemDiv.className = "cart-item";

                const name = document.createElement("p");
                const bold = document.createElement("b");

                bold.textContent = item.name;
                name.appendChild(bold);
                name.appendChild(
                    document.createTextNode(
                        " — " + formatRupees(item.price)
                    )
                );

                const quantity = document.createElement("p");
                quantity.textContent =
                    "Quantity: " + item.quantity;

                const itemTotal = document.createElement("p");
                itemTotal.textContent =
                    "Item Total: " +
                    formatRupees(item.price * item.quantity);

                const decreaseButton =
                    document.createElement("button");

                decreaseButton.type = "button";
                decreaseButton.textContent = "−";
                decreaseButton.onclick = () =>
                    decreaseQuantity(index);

                const increaseButton =
                    document.createElement("button");

                increaseButton.type = "button";
                increaseButton.textContent = "+";
                increaseButton.onclick = () =>
                    increaseQuantity(index);

                const removeButton =
                    document.createElement("button");

                removeButton.type = "button";
                removeButton.textContent = "Remove";
                removeButton.onclick = () =>
                    removeItem(index);

                itemDiv.append(
                    name,
                    quantity,
                    decreaseButton,
                    increaseButton,
                    removeButton,
                    itemTotal
                );

                cartItems.appendChild(itemDiv);
            });
        }
    }

    saveCart();
    updateCheckoutSummary();
}

// ===== CHANGE QUANTITY =====
function increaseQuantity(index) {
    if (!cart[index]) return;

    cart[index].quantity++;
    updateCart();
}

function decreaseQuantity(index) {
    if (!cart[index]) return;

    if (cart[index].quantity > 1) {
        cart[index].quantity--;
    } else {
        cart.splice(index, 1);
    }

    updateCart();
}

function removeItem(index) {
    if (!cart[index]) return;

    cart.splice(index, 1);
    updateCart();
}

// ===== CHECKOUT SUMMARY =====
function updateCheckoutSummary() {
    const summary = getElement("checkoutSummary");
    if (!summary) return;

    summary.replaceChildren();

    if (cart.length === 0) {
        summary.textContent = "Your cart is empty.";
        return;
    }

    let total = 0;

    cart.forEach(item => {
        const line = document.createElement("p");
        const itemTotal = item.price * item.quantity;

        line.textContent =
            item.name + " × " + item.quantity +
            " = " + formatRupees(itemTotal);

        summary.appendChild(line);
        total += itemTotal;
    });

    const totalLine = document.createElement("h3");
    totalLine.textContent = "Total: " + formatRupees(total);
    summary.appendChild(totalLine);
}

// ===== NAVIGATION =====
function showProducts() {
    scrollToSection("products");
}

function viewCart() {
    scrollToSection("cart");
}

function goToCustomer() {
    if (cart.length === 0) {
        alert("Please add a product to your cart first.");
        viewCart();
        return;
    }

    updateCheckoutSummary();
    scrollToSection("customer");
}

// ===== CUSTOMER FORM VALIDATION =====
const customerForm = getElement("customerForm");

if (customerForm) {
    customerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        if (cart.length === 0) {
            alert("Please add a product to your cart first.");
            viewCart();
            return;
        }

        if (!customerForm.reportValidity()) return;

        const mobile = getElement("customerMobile").value.trim();

        if (!/^[0-9]{10}$/.test(mobile)) {
            alert("Please enter a valid 10-digit mobile number.");
            getElement("customerMobile").focus();
            return;
        }

        updateCheckoutSummary();
        scrollToSection("payment");
    });
}

// ===== PLACE DEMO ORDER =====
function makePayment() {
    if (cart.length === 0) {
        alert("Your cart is empty. Please add a product first.");
        viewCart();
        return;
    }

    const form = getElement("customerForm");

    if (!form || !form.reportValidity()) {
        scrollToSection("customer");
        return;
    }

    const name = getElement("customerName").value.trim();
    const mobile = getElement("customerMobile").value.trim();
    const address = getElement("customerAddress").value.trim();
    const paymentSelect = getElement("paymentMethod");

    if (!name || !address || !/^[0-9]{10}$/.test(mobile)) {
        alert("Please enter valid customer details.");
        scrollToSection("customer");
        return;
    }

    if (!paymentSelect || !paymentSelect.value) {
        alert("Please select a demo payment method.");
        if (paymentSelect) paymentSelect.focus();
        return;
    }

    const method = paymentSelect.value;

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    // Create a new order with Pending status
    const order = {
        id: "SE" + Date.now(),
        date: new Date().toLocaleString("en-IN"),
        status: "Pending",
        customerName: name,
        paymentMethod: method,
        total: total,
        items: cart.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity
        }))
    };

    orders.unshift(order);

    if (!saveOrders()) {
        orders.shift();
        return;
    }

    // Show order confirmation
    const orderTotal = getElement("orderTotal");
    const orderMethod = getElement("orderMethod");
    const orderNumber = getElement("orderNumber");
    const success = getElement("success");

    if (orderTotal) {
        orderTotal.textContent =
            "Order Total: " + formatRupees(total);
    }

    if (orderMethod) {
        orderMethod.textContent =
            "Selected method: " + method;
    }

    if (orderNumber) {
        orderNumber.textContent =
            "Demo Order ID: " + order.id;
    }

    // Empty cart after saving order
    cart = [];
    updateCart();
    renderOrderHistory();

    if (success) {
        success.hidden = false;
        success.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    } else {
        alert("Demo order saved. Order ID: " + order.id);
    }
}

// ===== ORDER STATUS MANAGEMENT =====

function updateOrderStatus(orderId, newStatus) {

    const allowedStatuses = [
        "Pending",
        "Processing",
        "Delivered"
    ];

    if (!allowedStatuses.includes(newStatus)) {
        return;
    }

    const order = orders.find(item => item.id === orderId);

    if (!order) return;

    const oldStatus = order.status;
    order.status = newStatus;

    if (!saveOrders()) {
        order.status = oldStatus;
        return;
    }

    renderOrderHistory();
}

// ===== ORDER HISTORY =====

function renderOrderHistory() {

    const historyList = getElement("orderHistoryList");

    if (!historyList) return;

    historyList.replaceChildren();

    if (orders.length === 0) {
        historyList.textContent = "No orders yet.";
        return;
    }

    orders.forEach(order => {

        const card = document.createElement("div");
        card.className = "order-card";

        const heading = document.createElement("h3");
        heading.textContent = "Order " + order.id;

        const date = document.createElement("p");
        date.textContent = "Date: " + order.date;

        const customer = document.createElement("p");
        customer.textContent =
            "Customer: " + (order.customerName || "Customer");

        const method = document.createElement("p");
        method.textContent =
            "Payment Method: " + order.paymentMethod;

        const currentStatus = [
            "Pending",
            "Processing",
            "Delivered"
        ].includes(order.status) ? order.status : "Pending";

        const status = document.createElement("p");
        status.textContent = "Order Status: " + currentStatus;

        const statusLabel = document.createElement("label");
        statusLabel.textContent = "Change Order Status: ";

        const statusSelect = document.createElement("select");

        ["Pending", "Processing", "Delivered"].forEach(value => {

            const option = document.createElement("option");

            option.value = value;
            option.textContent = value;

            statusSelect.appendChild(option);
        });

        statusSelect.value = currentStatus;

        statusSelect.addEventListener("change", function() {
            updateOrderStatus(order.id, this.value);
        });

        statusLabel.appendChild(statusSelect);

        const itemsHeading = document.createElement("p");
        itemsHeading.textContent = "Products:";

        const itemList = document.createElement("ul");

        (Array.isArray(order.items) ? order.items : [])
            .forEach(item => {

                const listItem = document.createElement("li");

                listItem.textContent =
                    item.name + " × " + item.quantity +
                    " — " +
                    formatRupees(item.price * item.quantity);

                itemList.appendChild(listItem);
            });

        const total = document.createElement("h3");
        total.textContent =
            "Total: " + formatRupees(order.total);

        card.append(
            heading,
            date,
            customer,
            method,
            status,
            statusLabel,
            itemsHeading,
            itemList,
            total
        );

        historyList.appendChild(card);
    });
}

// ===== CONTINUE SHOPPING =====
function continueShopping() {

    const success = getElement("success");

    if (success) {
        success.hidden = true;
    }

    if (customerForm) {
        customerForm.reset();
    }

    const paymentSelect = getElement("paymentMethod");

    if (paymentSelect) {
        paymentSelect.value = "";
    }

    // Keep saved Order History
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// ===== INITIAL DISPLAY =====
updateCart();
renderOrderHistory();
