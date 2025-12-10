// In seller-dashboard.js or add-product.js
document.getElementById('add-product-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const newProduct = {
        id: Date.now().toString(),
        name: document.getElementById('product-name').value,
        price: parseFloat(document.getElementById('product-price').value),
        category: document.getElementById('product-category').value,
        description: document.getElementById('product-description').value,
        images: ['images/default-saree.jpg'], // Default image or handle uploads
        stock: parseInt(document.getElementById('product-stock').value),
        addedDate: new Date().toISOString()
    };

    // Get existing products or initialize array
    let products = JSON.parse(localStorage.getItem('products')) || [];
    
    // Add new product
    products.push(newProduct);
    
    // Save back to storage
    localStorage.setItem('products', JSON.stringify(products));
    
    alert('Product added successfully!');
    window.location.href = 'seller-products.html';
});