// --- 1. Data Produk (Bisa ditambah sesuai kebutuhan) ---
const products = [
    { id: 1, name: "Kopi Tubruk Aren", price: 15000, category: "kopi", image: "https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=500&q=80", bestSeller: true },
    { id: 2, name: "Iced Cafe Latte", price: 22000, category: "kopi", image: "kopi.jpg", bestSeller: true },
    { id: 3, name: "Matcha Latte", price: 25000, category: "non-kopi", image: "maca.jpg", bestSeller: false },
    { id: 4, name: "Red Velvet Blend", price: 26000, category: "non-kopi", image: "drink.jpg", bestSeller: true },
    { id: 5, name: "Roti Bakar Coklat Keju", price: 18000, category: "makanan", image: "roti.jpg", bestSeller: false },
    { id: 6, name: "Kentang Goreng", price: 15000, category: "makanan", image: "kentang.jpg", bestSeller: false }
];

// --- 2. State & Inisialisasi ---
let cart = JSON.parse(localStorage.getItem('cart')) || [];

document.addEventListener('DOMContentLoaded', () => {
    // Sembunyikan Loader setelah DOM siap & sedikit delay
    setTimeout(() => {
        document.getElementById('loader').style.opacity = '0';
        setTimeout(() => document.getElementById('loader').style.visibility = 'hidden', 500);
    }, 800);

    // Cek Dark Mode preference di LocalStorage
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        document.getElementById('theme-toggle').innerHTML = '<i class="fas fa-sun"></i>';
    }

    renderProducts('all');
    updateCartUI();
});

// --- 3. UI Interactions ---

// Sticky Navbar
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    navbar.classList.toggle('sticky', window.scrollY > 50);
});

// Mobile Menu Toggle
document.getElementById('mobile-menu').addEventListener('click', () => {
    document.querySelector('.nav-links').classList.toggle('active');
});

// Dark Mode Toggle
document.getElementById('theme-toggle').addEventListener('click', (e) => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    e.currentTarget.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
});

// Format Rupiah
const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
};

// Render Grid Produk
function renderProducts(filterCategory) {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = '';

    const filtered = filterCategory === 'all' ? products : products.filter(p => p.category === filterCategory);

    filtered.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            ${product.bestSeller ? '<span class="badge">Best Seller</span>' : ''}
            <img src="${product.image}" alt="${product.name}" class="product-img">
            <div class="product-info">
                <h3>${product.name}</h3>
                <span class="price">${formatRupiah(product.price)}</span>
                <button class="btn btn-add" onclick="addToCart(${product.id})">
                    <i class="fas fa-cart-plus"></i> Tambah
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Filter Logic
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        renderProducts(e.target.dataset.filter);
    });
});

// --- 4. Logic Keranjang (Cart) ---

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    saveCart();
    updateCartUI();
    showToast(`${product.name} ditambahkan!`);
}

function updateQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) {
        cart = cart.filter(i => i.id !== id);
    }
    
    saveCart();
    updateCartUI();
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveCart();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartUI() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartBadge = document.getElementById('cart-badge');
    const totalPriceEl = document.getElementById('total-price');

    cartItemsContainer.innerHTML = '';
    let total = 0;
    let totalItems = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align:center; opacity:0.6; margin-top: 2rem;">Keranjang masih kosong</p>';
    }

    cart.forEach(item => {
        total += item.price * item.qty;
        totalItems += item.qty;

        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>${formatRupiah(item.price)}</p>
                <div class="cart-qty">
                    <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})" title="Hapus"><i class="fas fa-trash"></i></button>
        `;
        cartItemsContainer.appendChild(itemEl);
    });

    cartBadge.innerText = totalItems;
    totalPriceEl.innerText = formatRupiah(total);
}

// Sidebar Cart Toggles
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');

document.getElementById('cart-toggle').addEventListener('click', () => {
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
});

const closeCart = () => {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
};
document.getElementById('close-cart').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);


// --- 5. Toast Notification ---
function showToast(message) {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    
    toastContainer.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Remove toast
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}


// --- 6. Checkout via WhatsApp ---
document.getElementById('checkout-form').addEventListener('submit', (e) => {
    e.preventDefault();

    if (cart.length === 0) {
        alert("Keranjang Anda masih kosong!");
        return;
    }

    const name = document.getElementById('cust-name').value;
    const phone = document.getElementById('cust-phone').value;
    const address = document.getElementById('cust-address').value || "Dine-in / Pickup";

    let message = `Halo *Kopi Nusantara* ☕,%0A%0ASaya ingin memesan:%0A`;
    let total = 0;

    cart.forEach(item => {
        const subtotal = item.price * item.qty;
        total += subtotal;
        message += `- ${item.qty}x ${item.name} (Rp ${item.price.toLocaleString('id-ID')})%0A`;
    });

    message += `%0A*Total: ${formatRupiah(total)}*%0A%0A`;
    message += `*Data Pemesan:*%0ANama: ${name}%0ANo HP: ${phone}%0AAlamat/Catatan: ${address}%0A%0AMohon konfirmasinya ya, terima kasih!`;

    // Ganti dengan nomor WhatsApp pemilik cafe (contoh pakai 62812...)
    const waNumber = "6287894940282"; 
    const waURL = `https://wa.me/${waNumber}?text=${message}`;

    window.open(waURL, '_blank');

    // Kosongkan keranjang setelah checkout (opsional)
    cart = [];
    saveCart();
    updateCartUI();
    closeCart();
});