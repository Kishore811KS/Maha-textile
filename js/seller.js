// Display seller dashboard
function displaySellerDashboard() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'seller') {
        window.location.href = 'login.html?redirect=seller-dashboard.html';
        return;
    }
    
    // Display seller stats
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const products = JSON.parse(localStorage.getItem('products')) || [];
    
    document.getElementById('total-sales').textContent = orders.reduce((total, order) => total + order.total, 0).toLocaleString();
    document.getElementById('total-orders').textContent = orders.length;
    document.getElementById('total-products').textContent = products.length;
    
    // Display recent orders
    const recentOrders = orders.slice(0, 5);
    const ordersTable = document.getElementById('seller-orders');
    
    if (recentOrders.length === 0) {
        ordersTable.innerHTML = '<tr><td colspan="5" class="text-center">No orders yet</td></tr>';
    } else {
        ordersTable.innerHTML = '';
        recentOrders.forEach(order => {
            ordersTable.innerHTML += `
                <tr>
                    <td>${order.orderId}</td>
                    <td>${new Date(order.date).toLocaleDateString()}</td>
                    <td>${order.customer.name}</td>
                    <td>₹${order.total.toLocaleString()}</td>
                    <td><span class="order-status ${order.status}">${order.status}</span></td>
                    <td><a href="order-details.html?id=${order.orderId}" class="view-order">View</a></td>
                </tr>
            `;
        });
    }
    
    // Display seller products
    const sellerProducts = products.filter(p => p.sellerId === user.id);
    const productsTable = document.getElementById('seller-products');
    
    if (sellerProducts.length === 0) {
        productsTable.innerHTML = '<tr><td colspan="5" class="text-center">No products added yet</td></tr>';
    } else {
        productsTable.innerHTML = '';
        sellerProducts.forEach(product => {
            productsTable.innerHTML += `
                <tr>
                    <td>
                        <div class="product-image-small">
                            <img src="${product.images[0]}" alt="${product.name}">
                        </div>
                    </td>
                    <td>${product.name}</td>
                    <td>₹${product.price.toLocaleString()}</td>
                    <td>${product.stock}</td>
                    <td>
                        <a href="edit-product.html?id=${product.id}" class="btn btn-sm">Edit</a>
                        <button class="btn btn-sm btn-danger delete-product" data-id="${product.id}">Delete</button>
                    </td>
                </tr>
            `;
        });
        
        // Add event listeners to delete buttons
        document.querySelectorAll('.delete-product').forEach(btn => {
            btn.addEventListener('click', () => {
                const productId = btn.getAttribute('data-id');
                if (confirm('Are you sure you want to delete this product?')) {
                    deleteProduct(productId);
                }
            });
        });
    }
}

// Add new product
function addProduct() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'seller') {
        alert('You must be logged in as a seller to add products');
        return;
    }
    
    const name = document.getElementById('product-name').value;
    const price = parseFloat(document.getElementById('product-price').value);
    const category = document.getElementById('product-category').value;
    const stock = parseInt(document.getElementById('product-stock').value);
    const description = document.getElementById('product-description').value;
    
    // Validate form
    if (!name || !price || !category || !stock || !description) {
        alert('Please fill all required fields');
        return;
    }
    
    // Get images (in a real app, this would involve file upload)
    const images = ['images/saree1.jpg', 'images/saree2.jpg']; // Placeholder
    
    // Create new product
    const newProduct = {
        id: Date.now().toString(),
        name,
        price,
        originalPrice: price * 1.5, // Add 50% as original price
        category,
        stock,
        description,
        images,
        sellerId: user.id,
        sellerName: user.name,
        createdAt: new Date().toISOString()
    };
    
    // Save product (in a real app, this would be saved to a server)
    const products = JSON.parse(localStorage.getItem('products')) || [];
    products.push(newProduct);
    localStorage.setItem('products', JSON.stringify(products));
    
    // Redirect to seller dashboard
    window.location.href = 'seller-dashboard.html';
}

// Delete product
function deleteProduct(productId) {
    let products = JSON.parse(localStorage.getItem('products')) || [];
    products = products.filter(p => p.id !== productId);
    localStorage.setItem('products', JSON.stringify(products));
    displaySellerDashboard();
}

// Initialize seller dashboard
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('seller-dashboard')) {
        displaySellerDashboard();
    }
    
    if (document.getElementById('add-product-form')) {
        document.getElementById('add-product-form').addEventListener('submit', (e) => {
            e.preventDefault();
            addProduct();
        });
    }
});