// Customer Dashboard JavaScript

// Navigation
document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Remove active class from all menu items
        document.querySelectorAll('.menu-item').forEach(mi => mi.classList.remove('active'));
        
        // Add active class to clicked item
        this.classList.add('active');
        
        // Get section to show
        const section = this.getAttribute('data-section');
        
        // Update URL hash (without scrolling)
        history.pushState(null, null, `#${section}`);
        
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
        
        // Show selected section
        document.getElementById(`${section}-section`).classList.add('active');
        
        // Load orders if orders section
        if (section === 'orders') {
            loadOrders();
        }
    });
});

// Profile form submission
document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value
    };
    
    // Validate all fields are filled
    if (!formData.firstName || !formData.lastName || !formData.phone || !formData.address) {
        showNotification('Please fill in all fields', true);
        return;
    }
    
    try {
        const response = await fetch('save_profile.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Profile updated successfully!', false);
        } else {
            showNotification(data.message || 'Failed to update profile', true);
        }
    } catch (error) {
        console.error('Error saving profile:', error);
        showNotification('An error occurred while saving profile', true);
    }
});

// Load profile data from database
async function loadProfile() {
    try {
        const response = await fetch('get_profile.php');
        const data = await response.json();
        
        if (data.success && data.profile) {
            document.getElementById('firstName').value = data.profile.first_name || '';
            document.getElementById('lastName').value = data.profile.last_name || '';
            document.getElementById('phone').value = data.profile.phone || '';
            document.getElementById('address').value = data.profile.address || '';
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Global variable to store all orders
let allOrders = [];
let currentFilter = 'order';

// Load Orders
async function loadOrders() {
    const container = document.getElementById('ordersContainer');
    container.innerHTML = '<div class="loading">Loading orders...</div>';
    
    try {
        const response = await fetch('get_orders.php');
        const data = await response.json();
        
        if (data.success && data.orders.length > 0) {
            allOrders = data.orders;
            filterAndRenderOrders(currentFilter);
        } else {
            container.innerHTML = `
                <div class="empty-orders">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 3H5L5.4 5M7 13H17L21 5H5.4M7 13L5.4 5M7 13L4.70711 15.2929C4.07714 15.9229 4.52331 17 5.41421 17H17M17 17C15.8954 17 15 17.8954 15 19C15 20.1046 15.8954 21 17 21C18.1046 21 19 20.1046 19 19C19 17.8954 18.1046 17 17 17ZM9 19C9 20.1046 8.10457 21 7 21C5.89543 21 5 20.1046 5 19C5 17.8954 5.89543 17 7 17C8.10457 17 9 17.8954 9 19Z" stroke="#27b1ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <h3>No Orders Yet</h3>
                    <p>You haven't placed any orders. Start shopping now!</p>
                    <a href="products.php">Browse Products</a>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        container.innerHTML = `
            <div class="empty-orders">
                <h3>Error Loading Orders</h3>
                <p>Unable to load your orders. Please try again later.</p>
            </div>
        `;
    }
}

// Filter and render orders based on status
function filterAndRenderOrders(filter) {
    currentFilter = filter;
    let filteredOrders = [];
    
    console.log('Filtering by:', filter); // Debug
    console.log('All orders:', allOrders); // Debug
    
    switch(filter) {
        case 'order':
            // Show pending and processing orders
            filteredOrders = allOrders.filter(order => 
                order.status === 'pending' || order.status === 'processing'
            );
            break;
        case 'shipped':
            // Show shipped orders
            filteredOrders = allOrders.filter(order => order.status === 'shipped');
            break;
        case 'complete':
            // Show delivered orders
            filteredOrders = allOrders.filter(order => order.status === 'delivered');
            break;
        case 'cancelled':
            // Show cancelled orders (by customer)
            filteredOrders = allOrders.filter(order => order.status === 'cancelled');
            break;
        case 'rejected':
            // Show rejected orders (by staff/admin)
            filteredOrders = allOrders.filter(order => order.status === 'rejected');
            break;
    }
    
    console.log('Filtered orders:', filteredOrders); // Debug
    
    if (filteredOrders.length > 0) {
        renderOrders(filteredOrders);
    } else {
        const container = document.getElementById('ordersContainer');
        container.innerHTML = `
            <div class="empty-orders">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 3H5L5.4 5M7 13H17L21 5H5.4M7 13L5.4 5M7 13L4.70711 15.2929C4.07714 15.9229 4.52331 17 5.41421 17H17M17 17C15.8954 17 15 17.8954 15 19C15 20.1046 15.8954 21 17 21C18.1046 21 19 20.1046 19 19C19 17.8954 18.1046 17 17 17ZM9 19C9 20.1046 8.10457 21 7 21C5.89543 21 5 20.1046 5 19C5 17.8954 5.89543 17 7 17C8.10457 17 9 17.8954 9 19Z" stroke="#27b1ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <h3>No ${filter === 'order' ? 'Pending' : filter === 'shipped' ? 'Shipped' : filter === 'cancelled' ? 'Cancelled' : filter === 'rejected' ? 'Rejected' : 'Completed'} Orders</h3>
                <p>You don't have any orders in this section.</p>
            </div>
        `;
    }
}

function renderOrders(orders) {
    const container = document.getElementById('ordersContainer');
    let html = '';
    
    orders.forEach(order => {
        const date = new Date(order.created_at);
        const formattedDate = date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
        
        // Check if order can be cancelled (only pending and processing orders)
        const canCancel = ['pending', 'processing'].includes(order.status);
        
        html += `
            <div class="order-card">
                <div class="order-header">
                    <div class="order-number">${order.order_number}</div>
                    <div class="order-status ${order.status}">${order.status}</div>
                </div>
                <div class="order-items">
                    ${order.items.map(item => `
                        <div class="order-item">
                            <div class="order-item-name">${item.product_name}</div>
                            <div class="order-item-quantity">x${item.quantity}</div>
                            <div class="order-item-price">₱${parseFloat(item.subtotal).toFixed(2)}</div>
                        </div>
                    `).join('')}
                </div>
                <div class="order-footer">
                    <div class="order-date">${formattedDate}</div>
                    <div class="order-footer-right">
                        <div class="order-total">Total: ₱${parseFloat(order.total_amount).toFixed(2)}</div>
                        ${canCancel ? `
                            <button class="btn-cancel-order" data-order-id="${order.id}" data-order-number="${order.order_number}">
                                Cancel Order
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    
    // Add event listeners to cancel buttons
    document.querySelectorAll('.btn-cancel-order').forEach(button => {
        button.addEventListener('click', handleCancelOrder);
    });
}

// Handle order cancellation
async function handleCancelOrder(event) {
    const button = event.target;
    const orderId = button.getAttribute('data-order-id');
    const orderNumber = button.getAttribute('data-order-number');
    
    if (!confirm(`Are you sure you want to cancel order ${orderNumber}?`)) {
        return;
    }
    
    // Disable button and show loading state
    button.disabled = true;
    button.textContent = 'Cancelling...';
    
    try {
        const response = await fetch('cancel_order.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ order_id: orderId })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Order cancelled successfully!');
            // Reload orders to update the UI
            await loadOrders();
        } else {
            showNotification(data.message || 'Failed to cancel order', true);
            button.disabled = false;
            button.textContent = 'Cancel Order';
        }
    } catch (error) {
        console.error('Error cancelling order:', error);
        showNotification('An error occurred while cancelling the order', true);
        button.disabled = false;
        button.textContent = 'Cancel Order';
    }
}

function showNotification(message, isError = false) {
    const notification = document.createElement('div');
    const bgColor = isError 
        ? 'linear-gradient(135deg, #ff4d4d 0%, #cc0000 100%)'
        : 'linear-gradient(135deg, #27b1ff 0%, #1a9de6 100%)';
    const shadowColor = isError 
        ? 'rgba(255, 77, 77, 0.4)'
        : 'rgba(39, 177, 255, 0.4)';
        
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${bgColor};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 8px 16px ${shadowColor};
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        font-weight: 600;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
    loadOrders(); // Load orders on page load
    
    // Check URL hash to determine which section to show
    const hash = window.location.hash.substring(1); // Remove the '#'
    if (hash && (hash === 'profile' || hash === 'orders')) {
        // Remove active class from all menu items and sections
        document.querySelectorAll('.menu-item').forEach(mi => mi.classList.remove('active'));
        document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
        
        // Activate the correct menu item and section
        const menuItem = document.querySelector(`.menu-item[data-section="${hash}"]`);
        const section = document.getElementById(`${hash}-section`);
        
        if (menuItem && section) {
            menuItem.classList.add('active');
            section.classList.add('active');
        }
    }
    
    // Order tab functionality
    const orderTabs = document.querySelectorAll('.order-tab');
    orderTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs
            orderTabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            tab.classList.add('active');
            
            // Filter and render orders based on selected tab
            const status = tab.getAttribute('data-status');
            filterAndRenderOrders(status);
        });
    });
});
