// Sample sales data (in a real app, this would come from an API)
function generateSampleSalesData(sellerId) {
    const today = new Date();
    const orders = [];
    
    // Generate orders for the last 90 days
    for (let i = 0; i < 90; i++) {
        const date = new Date();
        date.setDate(today.getDate() - (90 - i));
        
        // Random number of orders per day (0-5)
        const ordersCount = Math.floor(Math.random() * 6);
        
        for (let j = 0; j < ordersCount; j++) {
            const amount = 1000 + Math.floor(Math.random() * 9000); // ₹1000-₹10000
            const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            
            orders.push({
                id: `MB${date.getTime()}${j}`,
                date: date.toISOString(),
                customer: `Customer ${Math.floor(Math.random() * 100) + 1}`,
                amount: amount,
                status: status,
                sellerId: sellerId,
                items: [
                    {
                        productId: '1',
                        name: 'Silk Saree',
                        quantity: 1,
                        price: amount
                    }
                ]
            });
        }
    }
    
    return orders;
}

// Get sales data from localStorage or generate sample data
function getSalesData() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) return [];
    
    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    
    // If no orders, generate sample data for the seller
    if (orders.length === 0 || !orders.some(o => o.sellerId === user.id)) {
        orders = generateSampleSalesData(user.id);
        localStorage.setItem('orders', JSON.stringify(orders));
    }
    
    // Filter orders for current seller
    return orders.filter(o => o.sellerId === user.id);
}

// Calculate sales statistics
function calculateSalesStats(orders) {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const thisMonth = now.getMonth() + 1;
    const thisYear = now.getFullYear();
    
    // Today's sales
    const todaySales = orders
        .filter(o => o.date.split('T')[0] === today)
        .reduce((sum, o) => sum + o.amount, 0);
    
    // Yesterday's sales
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    const yesterdaySales = orders
        .filter(o => o.date.split('T')[0] === yesterdayStr)
        .reduce((sum, o) => sum + o.amount, 0);
    
    // This month's sales
    const thisMonthSales = orders
        .filter(o => {
            const d = new Date(o.date);
            return d.getMonth() + 1 === thisMonth && d.getFullYear() === thisYear;
        })
        .reduce((sum, o) => sum + o.amount, 0);
    
    // Last month's sales
    const lastMonth = thisMonth === 1 ? 12 : thisMonth - 1;
    const lastMonthYear = thisMonth === 1 ? thisYear - 1 : thisYear;
    const lastMonthSales = orders
        .filter(o => {
            const d = new Date(o.date);
            return d.getMonth() + 1 === lastMonth && d.getFullYear() === lastMonthYear;
        })
        .reduce((sum, o) => sum + o.amount, 0);
    
    // Total orders count
    const totalOrders = orders.length;
    
    // Average order value
    const avgOrderValue = orders.length > 0 
        ? Math.round(orders.reduce((sum, o) => sum + o.amount, 0) / orders.length)
        : 0;
    
    return {
        todaySales,
        yesterdaySales,
        thisMonthSales,
        lastMonthSales,
        totalOrders,
        avgOrderValue
    };
}

// Update sales stats cards
function updateSalesStats(stats) {
    // Today's sales
    document.getElementById('today-sales').textContent = stats.todaySales.toLocaleString();
    const todayChange = stats.yesterdaySales > 0 
        ? ((stats.todaySales - stats.yesterdaySales) / stats.yesterdaySales * 100)
        : 0;
    const todayChangeElement = document.getElementById('today-change');
    todayChangeElement.textContent = `${todayChange >= 0 ? '+' : ''}${Math.round(todayChange)}% from yesterday`;
    todayChangeElement.classList.toggle('negative', todayChange < 0);
    
    // This month's sales
    document.getElementById('month-sales').textContent = stats.thisMonthSales.toLocaleString();
    const monthChange = stats.lastMonthSales > 0 
        ? ((stats.thisMonthSales - stats.lastMonthSales) / stats.lastMonthSales * 100)
        : 0;
    const monthChangeElement = document.getElementById('month-change');
    monthChangeElement.textContent = `${monthChange >= 0 ? '+' : ''}${Math.round(monthChange)}% from last month`;
    monthChangeElement.classList.toggle('negative', monthChange < 0);
    
    // Total orders
    document.getElementById('total-orders').textContent = stats.totalOrders.toLocaleString();
    
    // Average order value
    document.getElementById('avg-order').textContent = Math.round(stats.avgOrderValue).toLocaleString();
}

// Initialize sales chart
function initSalesChart(orders) {
    const ctx = document.getElementById('salesChart').getContext('2d');
    
    // Group orders by day for the last 30 days
    const dailySales = {};
    const now = new Date();
    
    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(now.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        dailySales[dateStr] = 0;
    }
    
    orders.forEach(order => {
        const dateStr = order.date.split('T')[0];
        if (dailySales.hasOwnProperty(dateStr)) {
            dailySales[dateStr] += order.amount;
        }
    });
    
    const chartData = {
        labels: Object.keys(dailySales).map(date => {
            const d = new Date(date);
            return `${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`;
        }),
        datasets: [{
            label: 'Daily Sales (₹)',
            data: Object.values(dailySales),
            backgroundColor: 'rgba(158, 33, 70, 0.2)',
            borderColor: 'rgba(158, 33, 70, 1)',
            borderWidth: 2,
            tension: 0.4,
            fill: true
        }]
    };
    
    return new Chart(ctx, {
        type: 'line',
        data: chartData,
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `₹${context.raw.toLocaleString()}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

// Update chart based on time period
function updateChart(period) {
    // In a real app, this would fetch new data from the server
    console.log(`Updating chart for period: ${period}`);
    // For this demo, we're just using the same data
}

// Load recent orders
function loadRecentOrders(orders) {
    const recentOrders = orders.slice(-5).reverse(); // Get last 5 orders, newest first
    const ordersList = document.getElementById('recent-orders');
    
    ordersList.innerHTML = recentOrders.map(order => {
        const date = new Date(order.date);
        const formattedDate = `${date.getDate()} ${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
        
        let statusClass = '';
        let statusText = '';
        
        switch(order.status) {
            case 'pending':
                statusClass = 'status-pending';
                statusText = 'Pending';
                break;
            case 'processing':
                statusClass = 'status-processing';
                statusText = 'Processing';
                break;
            case 'shipped':
                statusClass = 'status-shipped';
                statusText = 'Shipped';
                break;
            case 'delivered':
                statusClass = 'status-delivered';
                statusText = 'Delivered';
                break;
            case 'cancelled':
                statusClass = 'status-cancelled';
                statusText = 'Cancelled';
                break;
        }
        
        return `
            <tr>
                <td>${order.id}</td>
                <td>${formattedDate}</td>
                <td>${order.customer}</td>
                <td>₹${order.amount.toLocaleString()}</td>
                <td><span class="order-status ${statusClass}">${statusText}</span></td>
                <td><a href="seller-order-details.html?id=${order.id}" class="view-order">View</a></td>
            </tr>
        `;
    }).join('');
}

// Main function to load all sales data
function loadSalesData() {
    const orders = getSalesData();
    const stats = calculateSalesStats(orders);
    
    updateSalesStats(stats);
    initSalesChart(orders);
    loadRecentOrders(orders);
}