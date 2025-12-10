// Initialize products if not exists
function getProducts() {
    const storedProducts = localStorage.getItem('products');
    
    if (storedProducts) {
        return JSON.parse(storedProducts);
    } else {
        const sampleProducts = [
            {
                id: '1',
                name: 'Pure Silk Kanjivaram Saree',
                price: 2999,
                originalPrice: 3999,
                category: 'silk',
                description: 'Authentic Kanjivaram silk saree with golden zari work',
                images: ['images/silk.jpg'],
                stock: 10,
                material: 'Pure Silk',
                blouse: 'Yes',
                delivery: '3-5 business days',
                rating: 4.5,
                reviews: 24,
                seller: 'Mahalakshmi Boutique'
            },
            
            {
                id: '2',
                name: 'Cotton Printed Saree',
                price: 999,
                originalPrice: 1499,
                category: 'cotton',
                description: 'Lightweight cotton saree with traditional print',
                images: ['images/sa1.jpg'],
                stock: 15,
                material: 'Pure Cotton',
                blouse: 'No',
                delivery: '2-4 business days',
                rating: 4.2,
                reviews: 12,
                seller: 'Mahalakshmi Boutique'
            },
            {
                id: '3',
                name: 'Cotton Printed Saree',
                price: 999,
                originalPrice: 1499,
                category: 'cotton',
                description: 'Lightweight cotton saree with traditional print',
                images: ['images/sa1.jpg'],
                stock: 15,
                material: 'Pure Cotton',
                blouse: 'No',
                delivery: '2-4 business days',
                rating: 4.2,
                reviews: 12,
                seller: 'Mahalakshmi Boutique'
            }
        
        ];
        
        localStorage.setItem('products', JSON.stringify(sampleProducts));
        return sampleProducts;
    }
}

// Initialize cart if not exists
if (!localStorage.getItem('cart')) {
    localStorage.setItem('cart', JSON.stringify([]));
}

// Initialize favorites if not exists
if (!localStorage.getItem('favorites')) {
    localStorage.setItem('favorites', JSON.stringify({}));
}

// Display all products
function displayAllProducts() {
    const products = getProducts();
    const productGrid = document.getElementById('product-grid');
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    const searchTerm = urlParams.get('search')?.toLowerCase();
    
    let filteredProducts = [...products];
    
    // Filter by category if specified
    if (category) {
        filteredProducts = filteredProducts.filter(p => p.category === category);
    }
    
    // Filter by search term if specified
    if (searchTerm) {
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(searchTerm) || 
            p.description.toLowerCase().includes(searchTerm) ||
            p.category.toLowerCase().includes(searchTerm)
        );
    }
    
    if (filteredProducts.length === 0) {
        productGrid.innerHTML = `
            <div class="no-products">
                <p>No sarees found matching your criteria.</p>
                <a href="products.html" class="btn">View All Sarees</a>
            </div>
        `;
        return;
    }

    // Get user's favorites
    const user = JSON.parse(localStorage.getItem('user'));
    let userFavorites = [];
    if (user) {
        const favorites = JSON.parse(localStorage.getItem('favorites')) || {};
        userFavorites = favorites[user.id] || [];
    }

    // Generate product cards
    productGrid.innerHTML = filteredProducts.map(product => {
        const isFavorite = userFavorites.includes(product.id);
        return `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <img src="${product.images[0]}" alt="${product.name}">
                ${product.originalPrice > product.price ? `
                    <span class="product-badge">
                        ${Math.round(((product.originalPrice - product.price) / product.originalPrice * 100))}% OFF
                    </span>
                ` : ''}
                <div class="product-wishlist ${isFavorite ? 'active' : ''}" data-id="${product.id}">
                    <i class="${isFavorite ? 'fas' : 'far'} fa-heart"></i>
                </div>
            </div>
            <div class="product-content">
                <p class="product-category">${product.category.charAt(0).toUpperCase() + product.category.slice(1)} Sarees</p>
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">
                    <span class="current-price">₹${product.price.toLocaleString()}</span>
                    ${product.originalPrice > product.price ? `
                        <span class="original-price">₹${product.originalPrice.toLocaleString()}</span>
                    ` : ''}
                </div>
                <div class="product-rating">
                    <div class="stars">
                        ${renderStars(product.rating)}
                    </div>
                    <span class="review-count">(${product.reviews})</span>
                </div>
                <button class="btn product-btn add-to-cart" data-id="${product.id}">Add to Cart</button>
            </div>
        </div>
        `;
    }).join('');
    
    addProductCardEventListeners();
}

// Add to cart function
function addToCart(productId, quantity = 1) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    if (!product) return;

    let cart = JSON.parse(localStorage.getItem('cart'));
    const existingItem = cart.find(item => item.product === productId);

    if (existingItem) {
        if (existingItem.quantity + quantity <= product.stock) {
            existingItem.quantity += quantity;
        } else {
            alert(`Only ${product.stock} available in stock`);
            return;
        }
    } else {
        cart.push({
            product: productId,
            name: product.name,
            price: product.price,
            image: product.images[0],
            quantity: quantity,
            stock: product.stock
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showCartNotification(product.name, quantity);
}

// Update cart count in header
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = count;
    }
}

// Show notification when item is added to cart
function showCartNotification(productName, quantity) {
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
        <p>${quantity} × ${productName} added to cart</p>
        <a href="cart.html">View Cart</a>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Helper function to render star ratings
function renderStars(rating) {
    let stars = '';
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
        if (i <= fullStars) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i === fullStars + 1 && hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    
    return stars;
}

// Toggle product favorite status
function toggleWishlist(productId, button) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.pathname);
        return;
    }
    
    let favorites = JSON.parse(localStorage.getItem('favorites')) || {};
    if (!favorites[user.id]) {
        favorites[user.id] = [];
    }
    
    const index = favorites[user.id].indexOf(productId);
    const icon = button.querySelector('i');
    
    if (index === -1) {
        // Add to favorites
        favorites[user.id].push(productId);
        icon.classList.remove('far');
        icon.classList.add('fas');
        icon.style.color = '#f44336';
        showFavoriteNotification('Added to favorites');
    } else {
        // Remove from favorites
        favorites[user.id].splice(index, 1);
        icon.classList.remove('fas');
        icon.classList.add('far');
        icon.style.color = '';
        showFavoriteNotification('Removed from favorites');
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

// Show favorite notification
function showFavoriteNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'favorite-notification';
    notification.innerHTML = `<p>${message}</p>`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 2000);
}

// Add event listeners to product cards
function addProductCardEventListeners() {
    // Product click (go to details)
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('add-to-cart') && 
                !e.target.classList.contains('product-wishlist') && 
                !e.target.closest('.product-wishlist')) {
                const productId = card.getAttribute('data-id');
                window.location.href = `product-details.html?id=${productId}`;
            }
        });
    });
    
    // Add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = btn.getAttribute('data-id');
            addToCart(productId, 1);
        });
    });
    
    // Wishlist buttons
    document.querySelectorAll('.product-wishlist').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = btn.getAttribute('data-id');
            toggleWishlist(productId, btn);
        });
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    displayAllProducts();
    updateCartCount();
    
    // Filter products when category changes
    document.getElementById('category')?.addEventListener('change', function() {
        const category = this.value;
        if (category === 'all') {
            window.location.href = 'products.html';
        } else {
            window.location.href = `products.html?category=${category}`;
        }
    });
    
    // Sort products when sort option changes
    document.getElementById('sort')?.addEventListener('change', function() {
        // Implement your sorting logic here
        console.log('Sort by:', this.value);
    });
    
    // Search functionality
    document.getElementById('search-btn')?.addEventListener('click', function() {
        const searchTerm = document.getElementById('search').value;
        if (searchTerm) {
            window.location.href = `products.html?search=${encodeURIComponent(searchTerm)}`;
        }
    });
});
// Get products from localStorage or use sample data if none exists
function getProducts() {
    // Check if products exist in localStorage
    const storedProducts = localStorage.getItem('products');
    
    if (storedProducts) {
        return JSON.parse(storedProducts);
    } else {
        // Default sample products if none in localStorage
        const sampleProducts = [
            {
                id: '1',
                name: 'Pure Silk Kanjivaram Saree',
                price: 2999,
                originalPrice: 3999,
                category: 'silk',
                description: 'Authentic Kanjivaram silk saree with golden zari work',
                images: ['images/silk.jpg'],
                stock: 10,
                material: 'Pure Silk',
                blouse: 'Yes',
                delivery: '3-5 business days',
                rating: 4.5,
                reviews: 24,
                seller: 'Mahalakshmi Boutique'
            },
            {
                id: '2',
                name: 'Cotton Printed Saree',
                price: 999,
                originalPrice: 1499,
                category: 'cotton',
                description: 'Lightweight cotton saree with traditional print',
                images: ['images/sa1.jpg'],
                stock: 15,
                material: 'Pure Cotton',
                blouse: 'No',
                delivery: '2-4 business days',
                rating: 4.2,
                reviews: 12,
                seller: 'Mahalakshmi Boutique'
            }
        ];
        
        // Save to localStorage for future use
        localStorage.setItem('products', JSON.stringify(sampleProducts));
        return sampleProducts;
    }
}

// Initialize cart if not exists
if (!localStorage.getItem('cart')) {
    localStorage.setItem('cart', JSON.stringify([]));
}

// Display all products
function displayAllProducts() {
    const products = getProducts(); // Get products from localStorage
    const productGrid = document.getElementById('product-grid');
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    const searchTerm = urlParams.get('search')?.toLowerCase();
    
    let filteredProducts = [...products];
    
    // Filter by category if specified
    if (category) {
        filteredProducts = filteredProducts.filter(p => p.category === category);
    }
    
    // Filter by search term if specified
    if (searchTerm) {
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(searchTerm) || 
            p.description.toLowerCase().includes(searchTerm) ||
            p.category.toLowerCase().includes(searchTerm)
        );
    }
    
    if (filteredProducts.length === 0) {
        productGrid.innerHTML = `
            <div class="no-products">
                <p>No sarees found matching your criteria.</p>
                <a href="products.html" class="btn">View All Sarees</a>
            </div>
        `;
        return;
    }
    
    productGrid.innerHTML = filteredProducts.map(product => `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <img src="${product.images[0]}" alt="${product.name}">
                ${product.originalPrice > product.price ? `
                    <span class="product-badge">
                        ${Math.round(((product.originalPrice - product.price) / product.originalPrice * 100))}% OFF
                    </span>
                ` : ''}
                <div class="product-wishlist" data-id="${product.id}">
                    <i class="far fa-heart"></i>
                </div>
            </div>
            <div class="product-content">
                <p class="product-category">${product.category.charAt(0).toUpperCase() + product.category.slice(1)} Sarees</p>
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">
                    <span class="current-price">₹${product.price.toLocaleString()}</span>
                    ${product.originalPrice > product.price ? `
                        <span class="original-price">₹${product.originalPrice.toLocaleString()}</span>
                    ` : ''}
                </div>
                <div class="product-rating">
                    <div class="stars">
                        ${renderStars(product.rating)}
                    </div>
                    <span class="review-count">(${product.reviews})</span>
                </div>
                <button class="btn product-btn add-to-cart" data-id="${product.id}">Add to Cart</button>
            </div>
        </div>
    `).join('');
    
    // Add event listeners
    addProductCardEventListeners();
}

// Add to cart function
function addToCart(productId, quantity = 1) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    if (!product) return;

    let cart = JSON.parse(localStorage.getItem('cart'));
    const existingItem = cart.find(item => item.product === productId);

    if (existingItem) {
        // Update quantity if already in cart
        if (existingItem.quantity + quantity <= product.stock) {
            existingItem.quantity += quantity;
        } else {
            alert(`Only ${product.stock} available in stock`);
            return;
        }
    } else {
        // Add new item to cart
        cart.push({
            product: productId,
            name: product.name,
            price: product.price,
            image: product.images[0],
            quantity: quantity,
            stock: product.stock
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showCartNotification(product.name, quantity);
}

// Update cart count in header
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = count;
    }
}

// Show notification when item is added
function showCartNotification(productName, quantity) {
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
        <p>${quantity} × ${productName} added to cart</p>
        <a href="cart.html">View Cart</a>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Helper function to render star ratings
function renderStars(rating) {
    let stars = '';
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
        if (i <= fullStars) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i === fullStars + 1 && hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    
    return stars;
}

// Add event listeners to product cards
function addProductCardEventListeners() {
    // Product click (go to details)
    document.querySelectorAll('.product-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.classList.contains('add-to-cart') && 
                !e.target.classList.contains('product-wishlist') && 
                !e.target.closest('.product-wishlist')) {
                const productId = card.getAttribute('data-id');
                window.location.href = `product-details.html?id=${productId}`;
            }
        });
    });
    
    // Add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = btn.getAttribute('data-id');
            addToCart(productId, 1);
        });
    });
    
    // Wishlist buttons
    document.querySelectorAll('.product-wishlist').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = btn.getAttribute('data-id');
            toggleWishlist(productId, btn);
        });
    });
}

// Toggle wishlist function
function toggleWishlist(productId, button) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.pathname);
        return;
    }
    
    let favorites = JSON.parse(localStorage.getItem('favorites')) || {};
    if (!favorites[user.id]) {
        favorites[user.id] = [];
    }
    
    const index = favorites[user.id].indexOf(productId);
    const icon = button.querySelector('i');
    
    if (index === -1) {
        // Add to favorites
        favorites[user.id].push(productId);
        icon.classList.remove('far');
        icon.classList.add('fas');
        icon.style.color = '#f44336'; // Red color for filled heart
    } else {
        // Remove from favorites
        favorites[user.id].splice(index, 1);
        icon.classList.remove('fas');
        icon.classList.add('far');
        icon.style.color = ''; // Reset color
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    displayAllProducts();
    updateCartCount();
    
    // Initialize wishlist icons if user is logged in
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        const favorites = JSON.parse(localStorage.getItem('favorites')) || {};
        if (favorites[user.id]) {
            favorites[user.id].forEach(productId => {
                const buttons = document.querySelectorAll(`.product-wishlist[data-id="${productId}"]`);
                buttons.forEach(button => {
                    const icon = button.querySelector('i');
                    if (icon) {
                        icon.classList.remove('far');
                        icon.classList.add('fas');
                        icon.style.color = '#f44336';
                    }
                });
            });
        }
    }
});