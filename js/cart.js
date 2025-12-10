// Initialize cart if not exists
if (!localStorage.getItem('cart')) {
    localStorage.setItem('cart', JSON.stringify([]));
}

// Add to cart function
function addToCart(productId, quantity = 1) {
    // Get product data (in real app, this would come from your database)
    const products = [
        {
            id: '1',
            name: 'Pure Silk Kanjivaram Saree',
            price: 4999,
            image: 'images/saree1.jpg',
            stock: 10
        },
        {
            id: '2',
            name: 'Cotton Printed Saree',
            price: 999,
            image: 'images/saree2.jpg',
            stock: 15
        },
        // Add more products as needed
    ];
    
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
            image: product.image,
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
    document.getElementById('cart-count').textContent = count;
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

// Display cart items
function displayCartItems() {
    const cartContainer = document.getElementById('cart-items');
    const cartTotal = document.querySelector('.cart-summary');
    const cart = JSON.parse(localStorage.getItem('cart')) || [];

    if (cart.length === 0) {
        cartContainer.innerHTML = '<tr><td colspan="5" class="text-center">Your cart is empty</td></tr>';
        return;
    }

    // Clear existing items
    cartContainer.innerHTML = '';

    // Add each cart item
    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        cartContainer.innerHTML += `
            <tr>
                <td>
                    <div class="cart-product">
                        <img src="${item.image}" alt="${item.name}">
                        <div>
                            <h4>${item.name}</h4>
                            <p>SKU: MB${item.product}</p>
                        </div>
                    </div>
                </td>
                <td>₹${item.price.toLocaleString()}</td>
                <td>
                    <div class="quantity-control">
                        <button class="quantity-btn decrease" data-id="${item.product}">-</button>
                        <input type="number" value="${item.quantity}" min="1" max="${item.stock}" 
                               class="quantity-input" data-id="${item.product}">
                        <button class="quantity-btn increase" data-id="${item.product}">+</button>
                    </div>
                </td>
                <td>₹${subtotal.toLocaleString()}</td>
                <td>
                    <button class="remove-item" data-id="${item.product}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });

    // Calculate totals
    updateCartTotals();

    // Add event listeners
    addCartEventListeners();
}

// Update cart totals
function updateCartTotals() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = subtotal > 1000 ? 0 : 50;
    const tax = subtotal * 0.05;
    const total = subtotal + shipping + tax;

    document.getElementById('cart-subtotal').textContent = `₹${subtotal.toLocaleString()}`;
    document.getElementById('cart-shipping').textContent = `₹${shipping.toLocaleString()}`;
    document.getElementById('cart-tax').textContent = `₹${tax.toLocaleString()}`;
    document.getElementById('cart-total').textContent = `₹${total.toLocaleString()}`;
}

// Add event listeners to cart elements
function addCartEventListeners() {
    // Quantity decrease buttons
    document.querySelectorAll('.decrease').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            updateCartQuantity(productId, -1);
        });
    });

    // Quantity increase buttons
    document.querySelectorAll('.increase').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            updateCartQuantity(productId, 1);
        });
    });

    // Quantity input changes
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', function() {
            const productId = this.getAttribute('data-id');
            const newQuantity = parseInt(this.value);
            updateCartQuantity(productId, 0, newQuantity);
        });
    });

    // Remove item buttons
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            removeFromCart(productId);
        });
    });

    // Update cart button
    document.getElementById('update-cart')?.addEventListener('click', function(e) {
        e.preventDefault();
        displayCartItems(); // Refresh display
        alert('Cart updated successfully!');
    });

    // Clear cart button
    document.getElementById('clear-cart')?.addEventListener('click', function(e) {
        e.preventDefault();
        if (confirm('Are you sure you want to clear your cart?')) {
            localStorage.setItem('cart', JSON.stringify([]));
            displayCartItems();
            updateCartCount();
        }
    });

    // Apply coupon button
    document.getElementById('apply-coupon')?.addEventListener('click', function(e) {
        e.preventDefault();
        const couponCode = document.getElementById('coupon-code').value;
        if (couponCode === 'SAREES10') {
            alert('Coupon applied! 10% discount will be applied at checkout.');
        } else {
            alert('Invalid coupon code');
        }
    });
}

// Update quantity in cart
function updateCartQuantity(productId, change, newQuantity = null) {
    let cart = JSON.parse(localStorage.getItem('cart'));
    const item = cart.find(item => item.product === productId);
    
    if (item) {
        if (newQuantity !== null) {
            // Set specific quantity
            if (newQuantity >= 1 && newQuantity <= item.stock) {
                item.quantity = newQuantity;
            } else if (newQuantity > item.stock) {
                item.quantity = item.stock;
                alert(`Only ${item.stock} available in stock`);
            }
        } else {
            // Change quantity by amount
            const newQty = item.quantity + change;
            if (newQty >= 1 && newQty <= item.stock) {
                item.quantity = newQty;
            } else if (newQty > item.stock) {
                alert(`Only ${item.stock} available in stock`);
                return;
            } else if (newQty < 1) {
                removeFromCart(productId);
                return;
            }
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        displayCartItems();
        updateCartCount();
    }
}

// Remove item from cart
function removeFromCart(productId) {
    let cart = JSON.parse(localStorage.getItem('cart'));
    cart = cart.filter(item => item.product !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    displayCartItems();
    updateCartCount();
}

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('cart-items')) {
        displayCartItems();
    }
    updateCartCount();
});

// Make addToCart available globally
window.addToCart = addToCart;