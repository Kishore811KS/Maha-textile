document.addEventListener('DOMContentLoaded', () => {
    displaySellerProducts();
});

function displaySellerProducts() {
    const products = getProducts();
    const sellerId = JSON.parse(localStorage.getItem('user')).id; // Get logged in seller ID
    const sellerProducts = products.filter(p => p.sellerId === sellerId);
    const productsList = document.getElementById('products-list');

    if (sellerProducts.length === 0) {
        productsList.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    <p>You haven't added any sarees yet.</p>
                    <a href="seller-add-product.html" class="btn btn-primary">Add Your First Saree</a>
                </td>
            </tr>
        `;
        return;
    }

    productsList.innerHTML = sellerProducts.map(product => `
        <tr>
            <td><img src="${product.images[0]}" alt="${product.name}" class="product-thumb"></td>
            <td>${product.name}</td>
            <td>₹${product.price.toLocaleString()}</td>
            <td>${product.stock}</td>
            <td>
                <span class="status-badge ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}">
                    ${product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                </span>
            </td>
            <td>
                <a href="seller-edit-product.html?id=${product.id}" class="btn btn-sm">Edit</a>
                <button class="btn btn-sm btn-danger delete-product" data-id="${product.id}">Delete</button>
            </td>
        </tr>
    `).join('');

    // Add event listeners to delete buttons
    document.querySelectorAll('.delete-product').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = e.target.getAttribute('data-id');
            if (confirm('Are you sure you want to delete this saree?')) {
                deleteProduct(productId);
            }
        });
    });
}

function deleteProduct(productId) {
    const products = getProducts();
    const updatedProducts = products.filter(p => p.id !== productId);
    saveProducts(updatedProducts);
    displaySellerProducts();
}