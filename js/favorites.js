// js/favorites.js
document.addEventListener('DOMContentLoaded', function() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'login.html?redirect=favorites.html';
        return;
    }

    const favorites = JSON.parse(localStorage.getItem('favorites')) || {};
    const userFavorites = favorites[user.id] || [];
    const products = JSON.parse(localStorage.getItem('products')) || [];
    
    const wishlistGrid = document.querySelector('.wishlist-grid');
    
    if (userFavorites.length === 0) {
        wishlistGrid.innerHTML = `
            <div class="empty-wishlist">
                <i class="far fa-heart"></i>
                <h3>Your wishlist is empty</h3>
                <p>You haven't added any sarees to your wishlist yet</p>
                <a href="products.html" class="btn">Browse Sarees</a>
            </div>
        `;
        return;
    }
    
    const favoriteProducts = products.filter(p => userFavorites.includes(p.id));
    
    wishlistGrid.innerHTML = favoriteProducts.map(product => `
        <div class="wishlist-item" data-id="${product.id}">
            <div class="wishlist-product">
                <img src="${product.images[0]}" alt="${product.name}">
                <button class="remove-wishlist"><i class="fas fa-times"></i></button>
                <div class="wishlist-product-info">
                    <h4>${product.name}</h4>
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
                        <span class="review-count">(${product.reviews} reviews)</span>
                    </div>
                </div>
            </div>
            <div class="wishlist-actions">
                <button class="btn add-to-cart" data-id="${product.id}">Add to Cart</button>
            </div>
        </div>
    `).join('');
    
    // Add event listeners
    document.querySelectorAll('.remove-wishlist').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.closest('.wishlist-item').getAttribute('data-id');
            removeFromWishlist(productId);
        });
    });
    
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            addToCart(productId, 1);
        });
    });
});

function removeFromWishlist(productId) {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) return;
    
    let favorites = JSON.parse(localStorage.getItem('favorites')) || {};
    if (favorites[user.id]) {
        favorites[user.id] = favorites[user.id].filter(id => id !== productId);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        
        // Remove the item from DOM
        document.querySelector(`.wishlist-item[data-id="${productId}"]`)?.remove();
        
        // Check if wishlist is now empty
        if (favorites[user.id].length === 0) {
            const wishlistGrid = document.querySelector('.wishlist-grid');
            wishlistGrid.innerHTML = `
                <div class="empty-wishlist">
                    <i class="far fa-heart"></i>
                    <h3>Your wishlist is empty</h3>
                    <p>You haven't added any sarees to your wishlist yet</p>
                    <a href="products.html" class="btn">Browse Sarees</a>
                </div>
            `;
        }
    }
}

// Reuse these functions from products.js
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

function addToCart(productId, quantity = 1) {
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const product = products.find(p => p.id === productId);
    if (!product) return;

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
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

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    document.getElementById('cart-count').textContent = count;
}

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