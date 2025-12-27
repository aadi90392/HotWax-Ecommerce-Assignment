// --- GLOBAL VARIABLES ---
const API_URL = "https://fakestoreapi.com/products";
let allProducts = []; // Saare products yahan store honge fetch ke baad
let cart = JSON.parse(localStorage.getItem("myCart")) || []; // LocalStorage se cart load karo
let isRegistering = false; // Auth toggle karne ke liye

// --- 1. AUTHENTICATION LOGIC ---

// Form Submit hone par ye chalega
document.getElementById("auth-form").addEventListener("submit", function(e) {
    e.preventDefault(); // Page refresh hone se roko

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    if (isRegistering) {
        // --- REGISTER LOGIC ---
        const name = document.getElementById("name").value;
        const confirmPass = document.getElementById("confirm-pass").value;

        // Validations
        if (password.length < 6) return alert("Password must be at least 6 characters!");
        if (password !== confirmPass) return alert("Passwords do not match!");

        // Save User to LocalStorage
        const user = { name, email, password };
        localStorage.setItem("user_" + email, JSON.stringify(user)); // Unique key for each email
        
        alert("Registration Successful! Please Login.");
        toggleAuthMode(); // Login page pe wapas bhejo
    } else {
        // --- LOGIN LOGIC ---
        const storedUser = JSON.parse(localStorage.getItem("user_" + email));

        if (storedUser && storedUser.password === password) {
            alert("Login Successful! Welcome " + storedUser.name);
            localStorage.setItem("currentUser", JSON.stringify(storedUser)); // Session maintain karo
            showShop(); // Shop dikhao
        } else {
            alert("Invalid Email or Password");
        }
    }
});

// Login se Register switch karne ka logic
function toggleAuthMode() {
    isRegistering = !isRegistering;
    const title = document.getElementById("form-title");
    const btn = document.getElementById("submit-btn");
    const nameInp = document.getElementById("name");
    const confirmInp = document.getElementById("confirm-pass");

    if (isRegistering) {
        title.innerText = "Register";
        btn.innerText = "Register";
        nameInp.classList.remove("hidden");
        confirmInp.classList.remove("hidden");
    } else {
        title.innerText = "Login";
        btn.innerText = "Login";
        nameInp.classList.add("hidden");
        confirmInp.classList.add("hidden");
    }
}

function logout() {
    localStorage.removeItem("currentUser");
    location.reload(); // App restart karo
}

// --- 2. PRODUCT FETCHING & DISPLAY ---

// Jab Shop open hogi tab ye function chalega
async function showShop() {
    // UI Change
    document.getElementById("auth-section").classList.add("hidden");
    document.getElementById("cart-section").classList.add("hidden");
    document.getElementById("shop-section").classList.remove("hidden");
    document.getElementById("navbar").classList.remove("hidden");

    updateCartCount();

    // Agar products pehle se load nahi hain, tabhi fetch karo
    if (allProducts.length === 0) {
        document.getElementById("loader").classList.remove("hidden"); // Show Spinner
        try {
            const res = await fetch(API_URL);
            allProducts = await res.json();
            renderProducts(allProducts); // Products dikhao
            populateCategories(); // Categories dropdown bharo
        } catch (error) {
            console.error("Error fetching data:", error);
            alert("Failed to load products");
        } finally {
            document.getElementById("loader").classList.add("hidden"); // Hide Spinner
        }
    }
}

// Products ko HTML mein dikhane ka logic (DOM Manipulation)
function renderProducts(products) {
    const grid = document.getElementById("product-grid");
    grid.innerHTML = ""; // Purana clear karo

    products.forEach(product => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
            <img src="${product.image}" alt="img">
            <h4>${product.title}</h4>
            <p><strong>$${product.price}</strong></p>
            <p style="color:gray; font-size:12px">${product.category}</p>
            <button onclick="addToCart(${product.id})">Add to Cart</button>
        `;
        grid.appendChild(card);
    });
}

// --- 3. FILTER & SEARCH LOGIC ---

function handleSearch() {
    const query = document.getElementById("search-input").value.toLowerCase();
    const filtered = allProducts.filter(p => p.title.toLowerCase().includes(query));
    renderProducts(filtered);
}

function populateCategories() {
    const categories = ["all", ...new Set(allProducts.map(p => p.category))];
    const select = document.getElementById("category-filter");
    select.innerHTML = categories.map(cat => `<option value="${cat}">${cat.toUpperCase()}</option>`).join("");
}

function handleFilter() {
    const category = document.getElementById("category-filter").value;
    if (category === "all") {
        renderProducts(allProducts);
    } else {
        const filtered = allProducts.filter(p => p.category === category);
        renderProducts(filtered);
    }
}

// --- 4. CART LOGIC (With LocalStorage) ---

function addToCart(id) {
    const product = allProducts.find(p => p.id === id);
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        alert("Item already in cart!");
    } else {
        cart.push(product); // Cart array mein daalo
        saveCart(); // LocalStorage update karo
        alert("Added to Cart!");
    }
    updateCartCount();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id); // Jo ID match na kare use rakho (Remove logic)
    saveCart();
    renderCartItems(); // Cart refresh karo
    updateCartCount();
}

function saveCart() {
    localStorage.setItem("myCart", JSON.stringify(cart));
}

function updateCartCount() {
    document.getElementById("cart-count").innerText = cart.length;
}

// --- 5. CART PAGE DISPLAY ---

function showCart() {
    document.getElementById("shop-section").classList.add("hidden");
    document.getElementById("cart-section").classList.remove("hidden");
    renderCartItems();
}

function renderCartItems() {
    const container = document.getElementById("cart-items");
    container.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
        container.innerHTML = "<p>Your cart is empty.</p>";
    }

    cart.forEach(item => {
        total += item.price;
        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
            <div style="display:flex; align-items:center">
                <img src="${item.image}">
                <div style="margin-left:15px">
                    <h4>${item.title}</h4>
                    <p>$${item.price}</p>
                </div>
            </div>
            <button onclick="removeFromCart(${item.id})" class="btn-red">Remove</button>
        `;
        container.appendChild(div);
    });

    document.getElementById("total-price").innerText = total.toFixed(2);
}

function checkout() {
    if(cart.length > 0) {
        alert("Thank you for your purchase!");
        cart = []; // Cart khali karo
        saveCart();
        showShop();
    } else {
        alert("Cart is empty!");
    }
}

// Check if user is already logged in on page load
window.onload = function() {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (user) {
        showShop();
    }
};