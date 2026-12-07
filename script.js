const products = {
    icecream: [
        { id: 1, name: "بستنی مخصوص نوبهار", price: 850000 },
        { id: 2, name: "بستنی شکلاتی ویژه", price: 650000 },
        { id: 3, name: "بستنی پسته‌ای", price: 950000 },
        { id: 4, name: "بستنی زعفرانی", price: 750000 },
        { id: 5, name: "بستنی اسکوپی ویژه", price: 600000 }
    ],
    juice: [
        { id: 6, name: "آبمیوه طبیعی ویژه", price: 550000 },
        { id: 7, name: "اسموتی توت‌فرنگی", price: 750000 },
        { id: 8, name: "آب انبه مخصوص", price: 650000 },
        { id: 9, name: "آب پرتقال طبیعی", price: 500000 },
        { id: 10, name: "اسموتی استوایی", price: 850000 }
    ],
    baklava: [
        { id: 11, name: "باقلوا پسته‌ای", price: 1200000 },
        { id: 12, name: "باقلوا شکلاتی", price: 900000 },
        { id: 13, name: "باقلوا ویژه نوبهار", price: 1500000 },
        { id: 14, name: "باقلوا گردویی", price: 1000000 },
        { id: 15, name: "باقلوا بادامی", price: 1100000 }
    ]
};

const titles = {
    icecream: "🍨 انواع بستنی",
    juice: "🍹 انواع آبمیوه",
    baklava: "🍯 انواع باقلوا"
};

const $ = id => document.getElementById(id);
const fmt = n => n.toLocaleString("fa-IR") + " تومان";

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let currentCategory = "icecream";

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

function cartCount() {
    return cart.reduce((t, i) => t + i.quantity, 0);
}

function updateCartCount() {
    document.querySelectorAll(".cart-count").forEach(el => el.textContent = cartCount());
}

/* ---------- صفحه‌ها (روت ساده با هش) ---------- */

function route() {
    const name = location.hash.slice(1) || "home";
    const valid = ["home", "products", "cart", "about"];
    const view = valid.includes(name) ? name : "home";

    document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === view));
    document.querySelectorAll("nav a").forEach(a => a.classList.toggle("active", a.dataset.view === view));

    if (view === "products") renderProducts();
    if (view === "cart") renderCart();
    window.scrollTo(0, 0);
}

/* ---------- محصولات ---------- */

function renderProducts() {
    $("category-title").textContent = titles[currentCategory];
    $("product-list").innerHTML = products[currentCategory].map(p => `
        <div class="product-card">
            <h3>${p.name}</h3>
            <p>${fmt(p.price)}</p>
            <button data-add="${p.id}">افزودن به سبد خرید</button>
        </div>
    `).join("");

    document.querySelectorAll(".cat-btn").forEach(b =>
        b.classList.toggle("active", b.dataset.cat === currentCategory)
    );
}

function addToCart(id) {
    const product = Object.values(products).flat().find(p => p.id === id);
    const existing = cart.find(i => i.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartCount();
    alert("محصول به سبد خرید اضافه شد!");
}

/* ---------- سبد خرید ---------- */

function renderCart() {
    const itemsEl = $("cart-items");
    itemsEl.innerHTML = "";

    const empty = cart.length === 0;
    $("empty-msg").style.display = empty ? "block" : "none";
    $("cart-summary").style.display = empty ? "none" : "flex";

    let total = 0;
    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        itemsEl.innerHTML += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h3>${item.name}</h3>
                    <p>${fmt(item.price)}</p>
                </div>
                <div class="qty-controls">
                    <button data-action="dec" data-id="${item.id}">−</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button data-action="inc" data-id="${item.id}">+</button>
                </div>
                <div class="item-subtotal">${fmt(subtotal)}</div>
                <button class="remove-btn" data-action="remove" data-id="${item.id}">حذف</button>
            </div>
        `;
    });

    $("cart-total").textContent = fmt(total);
    updateCartCount();
}

function changeQuantity(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.quantity = Math.max(1, item.quantity + delta);
    saveCart();
    renderCart();
}

function removeItem(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    renderCart();
}

/* ---------- رویدادها ---------- */

document.addEventListener("click", e => {
    const cat = e.target.closest(".cat-btn");
    if (cat) {
        currentCategory = cat.dataset.cat;
        renderProducts();
        return;
    }

    const add = e.target.closest("[data-add]");
    if (add) {
        addToCart(Number(add.dataset.add));
        return;
    }

    const action = e.target.closest("[data-action]");
    if (action) {
        const id = Number(action.dataset.id);
        const type = action.dataset.action;
        if (type === "inc") changeQuantity(id, 1);
        if (type === "dec") changeQuantity(id, -1);
        if (type === "remove") removeItem(id);
    }
});

window.addEventListener("hashchange", route);

updateCartCount();
route();
