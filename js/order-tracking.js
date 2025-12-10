document.addEventListener('DOMContentLoaded', function() {
    // Check if there's an order ID in the URL
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('order_id');
    const email = urlParams.get('email');
    
    if (orderId && email) {
        document.getElementById('order-id').value = orderId;
        document.getElementById('tracking-email').value = email;
        trackOrder();
    }
    
    // Form submission
    document.getElementById('tracking-form').addEventListener('submit', function(e) {
        e.preventDefault();
        trackOrder();
    });
    
    // Print order button
    document.getElementById('print-order')?.addEventListener('click', function() {
        window.print();
    });
    
    // Contact support button
    document.getElementById('contact-support')?.addEventListener('click', function() {
        window.location.href = 'contact.html';
    });
});

function trackOrder() {
    const orderId = document.getElementById('order-id').value.trim();
    const email = document.getElementById('tracking-email').value.trim();
    
    if (!orderId || !email) {
        alert('Please enter both order ID and email address');
        return;
    }
    
    // In a real application, this would be an API call to your backend
    // For demo purposes, we're using localStorage
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const order = orders.find(o => o.orderId === orderId && o.customer.email === email);
    
    if (order) {
        displayOrderDetails(order);
    } else {
        document.getElementById('order-details').style.display = 'none';
        document.getElementById('no-order-found').style.display = 'block';
    }
}

function displayOrderDetails(order) {
    // Show order details section
    document.getElementById('order-details').style.display = 'block';
    document.getElementById('no-order-found').style.display = 'none';
    
    // Update order header
    document.getElementById('order-number').textContent = order.orderId;
    document.getElementById('order-date').textContent = new Date(order.date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
    
    // Update status badge
    const statusBadge = document.getElementById('status-badge');
    statusBadge.textContent = order.status.charAt(0).toUpperCase() + order.status.slice(1);
    statusBadge.className = 'status-badge status-' + order.status.toLowerCase();
    
    // Update tracking progress
    updateTrackingProgress(order.status);
    
    // Update order items
    const itemsContainer = document.getElementById('order-items');
    itemsContainer.innerHTML = '';
    
    order.items.forEach(item => {
        itemsContainer.innerHTML += `
            <div class="order-item">
                <div class="order-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="order-item-info">
                    <h4>${item.name}</h4>
                    <p>SKU: MB-${item.productId}</p>
                    <p>Quantity: ${item.quantity}</p>
                </div>
                <div class="order-item-price">₹${(item.price * item.quantity).toLocaleString()}</div>
            </div>
        `;
    });
    
    // Update order totals
    document.getElementById('order-subtotal').textContent = `₹${order.subtotal.toLocaleString()}`;
    document.getElementById('order-shipping').textContent = `₹${order.shipping.toLocaleString()}`;
    document.getElementById('order-tax').textContent = `₹${order.tax.toLocaleString()}`;
    document.getElementById('order-total').textContent = `₹${order.total.toLocaleString()}`;
    
    // Update shipping info
    const shippingDetails = document.getElementById('shipping-details');
    shippingDetails.innerHTML = `
        <p><strong>Name:</strong> ${order.customer.name}</p>
        <p><strong>Address:</strong> ${order.customer.address}, ${order.customer.city}, ${order.customer.state} - ${order.customer.pincode}</p>
        <p><strong>Phone:</strong> ${order.customer.phone}</p>
        <p><strong>Email:</strong> ${order.customer.email}</p>
        <p><strong>Payment Method:</strong> ${order.payment.method.toUpperCase()}</p>
    `;
    
    // Update delivery estimate
    const deliveryDate = new Date(order.date);
    deliveryDate.setDate(deliveryDate.getDate() + 5); // Add 5 days for delivery estimate
    
    document.getElementById('delivery-estimate').textContent = deliveryDate.toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

function updateTrackingProgress(status) {
    // Reset all steps
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active', 'completed');
    });
    
    // Set progress based on status
    let progressWidth = '0%';
    
    switch (status.toLowerCase()) {
        case 'processing':
            document.getElementById('step-ordered').classList.add('completed');
            document.getElementById('step-processed').classList.add('active');
            progressWidth = '33%';
            break;
            
        case 'shipped':
            document.getElementById('step-ordered').classList.add('completed');
            document.getElementById('step-processed').classList.add('completed');
            document.getElementById('step-shipped').classList.add('active');
            progressWidth = '66%';
            break;
            
        case 'delivered':
            document.getElementById('step-ordered').classList.add('completed');
            document.getElementById('step-processed').classList.add('completed');
            document.getElementById('step-shipped').classList.add('completed');
            document.getElementById('step-delivered').classList.add('active', 'completed');
            progressWidth = '100%';
            break;
            
        default: // ordered
            document.getElementById('step-ordered').classList.add('active');
            progressWidth = '0%';
    }
    
    document.getElementById('tracking-progress').style.width = progressWidth;
}