// DOM Elements
const menuBtn = document.querySelector('.menu-btn');
const navbar = document.querySelector('.navbar');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanes = document.querySelectorAll('.tab-pane');
const quantityInput = document.getElementById('quantity');
const increaseQty = document.getElementById('increase-qty');
const decreaseQty = document.getElementById('decrease-qty');
const searchBtn = document.getElementById('search-btn');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const sortSelect = document.getElementById('sort');

// Mobile Menu Toggle
menuBtn.addEventListener('click', () => {
    navbar.classList.toggle('active');
    menuBtn.classList.toggle('active');
});

// Tab Switching
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab');
        
        // Remove active class from all buttons and panes
        tabBtns.forEach(btn => btn.classList.remove('active'));
        tabPanes.forEach(pane => pane.classList.remove('active'));
        
        // Add active class to clicked button and corresponding pane
        btn.classList.add('active');
        document.getElementById(`${tabId}-tab`).classList.add('active');
    });
});

// Quantity Selector
increaseQty.addEventListener('click', () => {
    const currentValue = parseInt(quantityInput.value);
    const maxValue = parseInt(quantityInput.getAttribute('max')) || Infinity;
    if (currentValue < maxValue) {
        quantityInput.value = currentValue + 1;
    }
});

decreaseQty.addEventListener('click', () => {
    const currentValue = parseInt(quantityInput.value);
    const minValue = parseInt(quantityInput.getAttribute('min')) || 1;
    if (currentValue > minValue) {
        quantityInput.value = currentValue - 1;
    }
});

// Product Search
searchBtn.addEventListener('click', () => {
    const searchTerm = searchInput.value.trim();
    if (searchTerm) {
        window.location.href = `products.html?search=${encodeURIComponent(searchTerm)}`;
    }
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

// Category Filter
categorySelect.addEventListener('change', () => {
    const category = categorySelect.value;
    if (category === 'all') {
        window.location.href = 'products.html';
    } else {
        window.location.href = `products.html?category=${category}`;
    }
});

// Sort Filter
sortSelect.addEventListener('change', () => {
    const sort = sortSelect.value;
    const url = new URL(window.location.href);
    url.searchParams.set('sort', sort);
    window.location.href = url.toString();
});

// Initialize LightGallery if it exists on the page
if (typeof lightGallery !== 'undefined') {
    lightGallery(document.getElementById('product-gallery'), {
        selector: '.gallery-item',
        download: false,
        thumbnail: true
    });
}

// Check if user is logged in and update UI
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (token && user) {
        document.getElementById('login-link').style.display = 'none';
        document.getElementById('register-link').style.display = 'none';
        document.getElementById('dashboard-link').style.display = 'block';
        document.getElementById('logout-link').style.display = 'block';
        
        if (user.role === 'seller' || user.role === 'admin') {
            document.getElementById('seller-link').style.display = 'block';
        }
    }
}

// Logout Function
document.getElementById('logout')?.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
});

// Initialize cart count
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    document.getElementById('cart-count').textContent = cart.reduce((total, item) => total + item.quantity, 0);
}

// Check auth status and cart count on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    updateCartCount();
    
    // Set active category in filter
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    if (category && categorySelect) {
        categorySelect.value = category;
    }
    
    // Set active sort in filter
    const sort = urlParams.get('sort');
    if (sort && sortSelect) {
        sortSelect.value = sort;
    }
});