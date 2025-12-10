// Sample order data (in a real app, this would come from an API)
let orders = [
    {
        id: 'MB1001',
        date: '2023-06-15T10:30:00Z',
        customer: {
            name: 'Priya Sharma',
            email: 'priya@example.com',
            phone: '9876543210'
        },
        shipping: {
            address: '123 MG Road, Bangalore, Karnataka 560001',
            city: 'Bangalore',
            state: 'Karnataka',
            pincode: '560001',
            country: 'India'
        },
        items: [
            {
                id: '1',
                name: 'Pure Silk Kanjivaram Saree',
                price: 4999,
                quantity: 1,
                image: 'images/saree1.jpg'
            },
            {
                id: '3',
                name: 'Banarasi Silk Saree',
                price: 5999,
                quantity: 2,
                image: 'images/saree3.jpg'
            }
        ],
        subtotal: 16997,
        shipping: 0,
        tax: 849.85,
        total: 17846.85,
        payment: {
            method: 'card',
            status: 'paid',
            transactionId: 'txn_123456789'
        },
        status: 'processing',
        notes: 'Customer requested gift wrapping',
        tracking: null
    },
    // More sample orders...
];

// Display orders in the table
function displayOrders(filter = 'all', searchTerm = '') {
    const ordersList = document.getElementById('orders-list');
    const totalOrders = document.getElementById('total-orders');
    const totalSales = document.getElementById('total-sales');
    const pendingOrders = document.getElementById('pending-orders');
    const processingOrders = document.getElementById('processing-orders');
    const shippedOrders = document.getElementById('shipped-orders');
    
    // Filter orders
    let filteredOrders = [...orders];
    
    if (filter !== 'all') {
        filteredOrders = filteredOrders.filter(order => order.status === filter);
    }
    
    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filteredOrders = filteredOrders.filter(order => 
            order.id.toLowerCase().includes(term) ||
            order.customer.name.toLowerCase().includes(term) ||
            order.customer.email.toLowerCase().includes(term)
        );
    }
    
    // Update stats
    totalOrders.textContent = orders.length;
    totalSales.textContent = `₹${orders.reduce((total, order) => total + order.total, 0).toLocaleString()}`;
    pendingOrders.textContent = orders.filter(o => o.status === 'processing').length;
    processingOrders.textContent = orders.filter(o => o.status === 'processing').length;
    shippedOrders.textContent = orders.filter(o => o.status === 'shipped').length;
    
    // Display orders
    if (filteredOrders.length === 0) {
        ordersList.innerHTML = '<tr><td colspan="7" class="text-center">No orders found</td></tr>';
        return;
    }
    
    ordersList.innerHTML = '';
    filteredOrders.forEach(order => {
        ordersList.innerHTML += `
            <tr>
                <td>${order.id}</td>
                <td>${new Date(order.date).toLocaleDateString()}</td>
                <td>${order.customer.name}</td>
                <td>₹${order.total.toLocaleString()}</td>
                <td><span class="status-badge status-${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span></td>
                <td>${order.payment.status.charAt(0).toUpperCase() + order.payment.status.slice(1)}</td>
                <td class="order-actions">
                    <button class="btn btn-sm view-order" data-id="${order.id}">View</button>
                    <button class="btn btn-sm update-status" data-id="${order.id}">Update</button>
                </td>
            </tr>
        `;
    });
    
    // Add event listeners to view buttons
    document.querySelectorAll('.view-order').forEach(btn => {
        btn.addEventListener('click', () => {
            const orderId = btn.getAttribute('data-id');
            showOrderDetails(orderId);
        });
    });
    
    // Add event listeners to update buttons
    document.querySelectorAll('.update-status').forEach(btn => {
        btn.addEventListener('click', () => {
            const orderId = btn.getAttribute('data-id');
            showStatusModal(orderId);
        });
    });
}

// Show order details in modal
function showOrderDetails(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    const modal = document.getElementById('order-modal');
    const orderDate = new Date(order.date);
    
    // Populate modal with order details
    document.getElementById('modal-order-id').textContent = order.id;
    document.getElementById('order-date').textContent = orderDate.toLocaleString();
    document.getElementById('order-status').textContent = order.status.charAt(0).toUpperCase() + order.status.slice(1);
    document.getElementById('order-status').className = `status-badge status-${order.status}`;
    document.getElementById('payment-method').textContent = order.payment.method === 'card' ? 'Credit/Debit Card' : 'Cash on Delivery';
    document.getElementById('payment-status').textContent = order.payment.status.charAt(0).toUpperCase() + order.payment.status.slice(1);
    document.getElementById('customer-name').textContent = order.customer.name;
    document.getElementById('customer-email').textContent = order.customer.email;
    document.getElementById('customer-phone').textContent = order.customer.phone;
    
    // Format shipping address
    const shippingAddress = `
        ${order.shipping.address}<br>
        ${order.shipping.city}, ${order.shipping.state}<br>
        ${order.shipping.pincode}, ${order.shipping.country}
    `;
    document.getElementById('shipping-address').innerHTML = shippingAddress;
    
    // Populate order items
    const itemsList = document.getElementById('order-items-list');
    itemsList.innerHTML = '';
    order.items.forEach(item => {
        itemsList.innerHTML += `
            <tr>
                <td class="item-product">
                    <img src="${item.image}" alt="${item.name}">
                    <div>
                        <h5>${item.name}</h5>
                        <p>SKU: MB${item.id}</p>
                    </div>
                </td>
                <td>₹${item.price.toLocaleString()}</td>
                <td>${item.quantity}</td>
                <td>₹${(item.price * item.quantity).toLocaleString()}</td>
            </tr>
        `;
    });
    
    // Update totals
    document.getElementById('order-subtotal').textContent = `₹${order.subtotal.toLocaleString()}`;
    document.getElementById('order-shipping').textContent = `₹${order.shipping.toLocaleString()}`;
    document.getElementById('order-tax').textContent = `₹${order.tax.toLocaleString()}`;
    document.getElementById('order-total').textContent = `₹${order.total.toLocaleString()}`;
    
    // Update order notes
    const notesContent = document.getElementById('order-notes-content');
    if (order.notes) {
        notesContent.innerHTML = `<p>${order.notes}</p>`;
    } else {
        notesContent.innerHTML = '<p>No notes available for this order.</p>';
    }
    
    // Set up update status button
    document.getElementById('update-status-btn').setAttribute('data-id', order.id);
    
    // Show modal
    modal.classList.add('active');
}

// Show status update modal
function showStatusModal(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    const modal = document.getElementById('status-modal');
    
    // Populate modal with current status
    document.getElementById('order-id').value = order.id;
    document.getElementById('status-select').value = order.status;
    document.getElementById('tracking-number').value = order.tracking || '';
    document.getElementById('status-notes').value = '';
    
    // Show tracking field if status is shipped
    const trackingContainer = document.getElementById('tracking-container');
    if (order.status === 'shipped') {
        trackingContainer.style.display = 'block';
    } else {
        trackingContainer.style.display = 'none';
    }
    
    // Show modal
    modal.classList.add('active');
}

// Update order status
function updateOrderStatus(orderId, status, tracking, notes) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    // Update order
    order.status = status;
    if (status === 'shipped') {
        order.tracking = tracking;
    }
    
    if (notes) {
        order.notes = notes;
    }
    
    // In a real app, this would be an API call to update the order on the server
    console.log(`Order ${orderId} status updated to ${status}`);
    
    // Refresh the display
    const currentFilter = document.getElementById('order-filter').value;
    const searchTerm = document.getElementById('order-search').value;
    displayOrders(currentFilter, searchTerm);
    
    // Close modal
    document.getElementById('status-modal').classList.remove('active');
    
    // Show success message
    alert(`Order status updated to ${status.charAt(0).toUpperCase() + status.slice(1)}`);
}

// Initialize order management page
document.addEventListener('DOMContentLoaded', () => {
    // Load and display orders
    displayOrders();
    
    // Filter orders
    document.getElementById('order-filter').addEventListener('change', (e) => {
        const filter = e.target.value;
        const searchTerm = document.getElementById('order-search').value;
        displayOrders(filter, searchTerm);
    });
    
    // Search orders
    document.getElementById('search-order-btn').addEventListener('click', () => {
        const searchTerm = document.getElementById('order-search').value;
        const filter = document.getElementById('order-filter').value;
        displayOrders(filter, searchTerm);
    });
    
    document.getElementById('order-search').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('search-order-btn').click();
        }
    });
    
    // Status select change
    document.getElementById('status-select').addEventListener('change', (e) => {
        const trackingContainer = document.getElementById('tracking-container');
        if (e.target.value === 'shipped') {
            trackingContainer.style.display = 'block';
        } else {
            trackingContainer.style.display = 'none';
        }
    });
    
    // Update status form submission
    document.getElementById('update-status-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const orderId = document.getElementById('order-id').value;
        const status = document.getElementById('status-select').value;
        const tracking = document.getElementById('tracking-number').value;
        const notes = document.getElementById('status-notes').value;
        
        if (status === 'shipped' && !tracking) {
            alert('Please enter a tracking number for shipped orders');
            return;
        }
        
        updateOrderStatus(orderId, status, tracking, notes);
    });
    
    // Update status button in order details modal
    document.getElementById('update-status-btn').addEventListener('click', () => {
        const orderId = document.getElementById('update-status-btn').getAttribute('data-id');
        document.getElementById('order-modal').classList.remove('active');
        showStatusModal(orderId);
    });
    
    // Print order button
    document.getElementById('print-order').addEventListener('click', () => {
        window.print();
    });
    
    // Close modals
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.modal').forEach(modal => {
                modal.classList.remove('active');
            });
        });
    });
    
    // Close modals when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
    
    // Logout button
    document.getElementById('logout').addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('seller-token');
        window.location.href = 'login.html';
    });
});