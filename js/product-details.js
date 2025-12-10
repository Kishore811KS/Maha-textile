document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (!productId) {
        window.location.href = 'products.html';
        return;
    }
    
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        window.location.href = 'products.html';
        return;
    }
    
    // Update breadcrumb
    document.getElementById('product-category').textContent = 
        product.category.charAt(0).toUpperCase() + product.category.slice(1);
    document.getElementById('product-name').textContent = product.name;
    
    // Display product details
    document.getElementById('product-detail-container').innerHTML = `
        <div class="product-gallery">
            <div class="main-image">
                <img src="${product.images[0]}" alt="${product.name}">
            </div>
        </div>
        <div class="product-info">
            <h1>${product.name}</h1>
            <div class="product-price">
                <span class="current-price">₹${product.price.toLocaleString()}</span>
            </div>
            <div class="product-description">
                <p>${product.description}</p>
            </div>
            <div class="product-actions">
                <div class="quantity-selector">
                    <button class="quantity-btn minus">-</button>
                    <input type="number" value="1" min="1" max="${product.stock}">
                    <button class="quantity-btn plus">+</button>
                </div>
                <button class="btn add-to-cart">Add to Cart</button>
                <button class="btn btn-outline add-to-wishlist">
                    <i class="far fa-heart"></i> Add to Wishlist
                </button>
            </div>
            <div class="product-meta">
                <div class="meta-item">
                    <span class="meta-label">Category:</span>
                    <span>${product.category}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-label">Availability:</span>
                    <span>${product.stock > 0 ? 'In Stock' : 'Out of Stock'}</span>
                </div>
            </div>
        </div>
    `;
    
    // Add event listeners for quantity, cart, etc.
    // ...
});