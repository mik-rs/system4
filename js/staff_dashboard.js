// Load dashboard data on page load
document.addEventListener('DOMContentLoaded', () => {
    loadDashboardStats();
    loadRecentOrders();
    
    // Refresh every 30 seconds
    setInterval(() => {
        loadDashboardStats();
        loadRecentOrders();
    }, 30000);
});

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const response = await fetch('get_dashboard_stats.php');
        const data = await response.json();
        
        if (data.success) {
            const stats = data.stats;
            
            // Update Today Sales
            document.getElementById('todaySales').textContent = `₱${formatNumber(stats.today_sales)}`;
            
            // Update Sales Change
            const salesChange = document.getElementById('salesChange');
            const salesPercent = stats.sales_change;
            if (salesPercent >= 0) {
                salesChange.className = 'stat-change positive';
                salesChange.innerHTML = `<i class="fas fa-arrow-up"></i> +${salesPercent}%`;
            } else {
                salesChange.className = 'stat-change negative';
                salesChange.innerHTML = `<i class="fas fa-arrow-down"></i> ${salesPercent}%`;
            }
            
            // Update Pending Orders
            document.getElementById('pendingOrders').textContent = stats.pending_orders;
            
            // Update Pending Info
            const pendingChange = stats.pending_change;
            let pendingText = 'today';
            if (pendingChange > 0) {
                pendingText = `+${Math.abs(Math.round(pendingChange))} from yesterday`;
            } else if (pendingChange < 0) {
                pendingText = `-${Math.abs(Math.round(pendingChange))} from yesterday`;
            }
            document.getElementById('pendingInfo').textContent = pendingText;
            
            // Update Total Orders
            document.getElementById('totalOrders').textContent = formatNumber(stats.total_orders);
            
            // Update Active Customers
            document.getElementById('activeCustomers').textContent = stats.active_customers;
            
        } else {
            console.error('Failed to load dashboard stats:', data.message);
        }
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

// Load recent orders
async function loadRecentOrders() {
    try {
        const response = await fetch('get_recent_orders.php');
        const data = await response.json();
        
        if (data.success) {
            console.log('Recent orders loaded:', data.orders); // Debug log
            renderRecentOrders(data.orders);
        } else {
            console.error('Failed to load recent orders:', data.message);
            document.getElementById('recentOrdersList').innerHTML = '<div class="no-orders">Failed to load orders</div>';
        }
    } catch (error) {
        console.error('Error loading recent orders:', error);
        document.getElementById('recentOrdersList').innerHTML = '<div class="no-orders">Error loading orders</div>';
    }
}

// Render recent orders
function renderRecentOrders(orders) {
    const container = document.getElementById('recentOrdersList');
    
    if (orders.length === 0) {
        container.innerHTML = '<div class="no-orders">No orders yet</div>';
        return;
    }
    
    const avatarColors = ['blue-avatar', 'teal-avatar', 'purple-avatar', 'orange-avatar', 'green-avatar'];
    
    const html = orders.map((order, index) => {
        // Use index to cycle through colors consistently
        const avatarColor = avatarColors[index % avatarColors.length];
        
        const timeAgo = getTimeAgo(order.created_at);
        const firstName = order.first_name || '';
        const lastName = order.last_name || '';
        const customerName = `${firstName} ${lastName}`.trim() || 'Customer';
        const itemCount = parseInt(order.item_count) || 0;
        const itemText = itemCount === 1 ? 'item' : 'items';
        
        console.log(`Order ${index}: ${avatarColor}`); // Debug each order
        
        return `
            <div class="order-item" style="display: flex; align-items: center; gap: 15px;">
                <div class="order-avatar ${avatarColor}" style="width: 45px; height: 45px; min-width: 45px; display: flex; align-items: center; justify-content: center; border-radius: 10px; flex-shrink: 0;">
                    <i class="fas fa-user" style="color: white; font-size: 18px;"></i>
                </div>
                <div class="order-info" style="flex: 1;">
                    <h4>${customerName}</h4>
                    <p>${order.order_number || 'N/A'} • ${itemCount} ${itemText}</p>
                </div>
                <div class="order-time">${timeAgo}</div>
                <span class="order-status ${order.status || 'pending'}">${order.status || 'pending'}</span>
            </div>
        `;
    }).join('');
    
    console.log('Generated HTML:', html); // Debug full HTML
    container.innerHTML = html;
}

// Format number with commas
function formatNumber(num) {
    return parseFloat(num).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Get time ago string
function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    const intervals = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60
    };
    
    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
        const interval = Math.floor(seconds / secondsInUnit);
        if (interval >= 1) {
            return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
        }
    }
    
    return 'just now';
}
