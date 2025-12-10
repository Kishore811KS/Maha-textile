// Load cart items and calculate totals
function loadCartItems() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const orderItems = document.getElementById('order-items');
    
    if (cart.length === 0) {
        orderItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <h2>Your cart is empty</h2>
                <a href="products.html" class="btn btn-primary">Continue Shopping</a>
            </div>
        `;
        document.getElementById('place-order-btn').disabled = true;
        return;
    }
    
    let subtotal = 0;
    orderItems.innerHTML = '';
    
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price.toLocaleString()}</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn decrease" data-id="${item.product}">-</button>
                    <input type="text" class="quantity-input" value="${item.quantity}" readonly>
                    <button class="quantity-btn increase" data-id="${item.product}">+</button>
                    <span class="remove-item" data-id="${item.product}"><i class="fas fa-trash"></i></span>
                </div>
            </div>
        `;
        orderItems.appendChild(cartItem);
    });
    
    // Calculate totals
    const shipping = subtotal > 1000 ? 0 : 50;
    const tax = subtotal * 0.05;
    const total = subtotal + shipping + tax;
    
    // Update totals display
    document.getElementById('subtotal').textContent = `₹${subtotal.toLocaleString()}`;
    document.getElementById('shipping').textContent = `₹${shipping.toLocaleString()}`;
    document.getElementById('tax').textContent = `₹${tax.toLocaleString()}`;
    document.getElementById('total').textContent = `₹${total.toLocaleString()}`;
    
    // Update cart count in header
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = cartCount;
    
    // Add event listeners to quantity buttons
    document.querySelectorAll('.decrease').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            updateCartItemQuantity(productId, -1);
        });
    });
    
    document.querySelectorAll('.increase').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            updateCartItemQuantity(productId, 1);
        });
    });
    
    // Add event listeners to remove buttons
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            removeFromCart(productId);
        });
    });
}

// Update cart item quantity
function updateCartItemQuantity(productId, change) {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemIndex = cart.findIndex(item => item.product === productId);
    
    if (itemIndex !== -1) {
        const newQuantity = cart[itemIndex].quantity + change;
        
        if (newQuantity < 1) {
            removeFromCart(productId);
            return;
        }
        
        // Check stock availability (in a real app, you'd check against actual stock)
        if (newQuantity > cart[itemIndex].stock) {
            alert(`Only ${cart[itemIndex].stock} available in stock`);
            return;
        }
        
        cart[itemIndex].quantity = newQuantity;
        localStorage.setItem('cart', JSON.stringify(cart));
        loadCartItems();
    }
}

// Remove item from cart
function removeFromCart(productId) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.product !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCartItems();
}

// Place order
function placeOrder() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        alert('Your cart is empty');
        return;
    }
    
    // Get shipping information
    const shippingInfo = {
        name: document.getElementById('full-name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value,
        city: document.getElementById('city').value,
        state: document.getElementById('state').value,
        pincode: document.getElementById('pincode').value,
        country: document.getElementById('country').value
    };
    
    // Validate shipping information
    if (!shippingInfo.name || !shippingInfo.email || !shippingInfo.phone || 
        !shippingInfo.address || !shippingInfo.city || !shippingInfo.state || 
        !shippingInfo.pincode) {
        alert('Please fill all required shipping information');
        return;
    }
    
    // Get payment method
    const paymentMethod = document.querySelector('input[name="payment"]:checked').id;
    
    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 1000 ? 0 : 50;
    const tax = subtotal * 0.05;
    const total = subtotal + shipping + tax;
    
    // Create order
    const order = {
        id: 'MB' + Date.now(),
        date: new Date().toISOString(),
        customer: shippingInfo,
        items: cart.map(item => ({
            productId: item.product,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image
        })),
        payment: {
            method: paymentMethod,
            status: paymentMethod === 'cod' ? 'pending' : 'paid'
        },
        subtotal: subtotal,
        shipping: shipping,
        tax: tax,
        total: total,
        status: 'processing'
    };
    
    // Save order to localStorage (in a real app, you'd send to a server)
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Clear cart
    localStorage.removeItem('cart');
    
    // Redirect to order confirmation page
    window.location.href = `order-confirmation.html?id=${order.id}`;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadCartItems();
    
    // Place order button
    document.getElementById('place-order-btn').addEventListener('click', placeOrder);
});