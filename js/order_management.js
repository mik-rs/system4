// Global variables
let allOrders = [];
let currentFilter = 'all';

// Load all orders on page load
document.addEventListener('DOMContentLoaded', () => {
    loadOrders();
    
    // Filter change event
    document.getElementById('statusFilter').addEventListener('change', (e) => {
        currentFilter = e.target.value;
        filterAndRenderOrders();
    });
});

// Load orders from server
async function loadOrders() {
    try {
        const response = await fetch('get_all_orders.php');
        const data = await response.json();
        
        if (data.success) {
            allOrders = data.orders;
            console.log('Loaded orders:', allOrders); // Debug
            filterAndRenderOrders();
        } else {
            showError(data.message || 'Failed to load orders');
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        showError('Failed to load orders');
    }
}

// Filter and render orders
function filterAndRenderOrders() {
    let filteredOrders = allOrders;
    
    console.log('Current filter:', currentFilter); // Debug
    console.log('Total orders:', allOrders.length); // Debug
    
    if (currentFilter !== 'all') {
        filteredOrders = allOrders.filter(order => order.status === currentFilter);
        console.log('Filtered orders:', filteredOrders.length); // Debug
    }
    
    renderOrders(filteredOrders);
}

// Render orders in table
function renderOrders(orders) {
    const tbody = document.getElementById('ordersTableBody');
    
    if (orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 40px; color: rgba(255,255,255,0.5);">
                    No orders found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = orders.map(order => {
        // Safely format date
        const date = new Date(order.created_at);
        const formattedDate = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        const formattedTime = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        
        // Get items summary safely
        const items = order.items || [];
        const itemsSummary = items.length > 0 
            ? items.map(item => `${item.product_name || 'Item'} (x${item.quantity || 0})`).join(', ')
            : 'No items';
        
        // Get customer info with fallbacks
        const firstName = order.first_name || '';
        const lastName = order.last_name || '';
        const customerName = `${firstName} ${lastName}`.trim() || 'N/A';
        const customerEmail = order.user_email || 'N/A';
        const customerPhone = order.phone || 'N/A';
        const customerAddress = order.address || 'N/A';
        
        // Get action buttons based on status
        const actionButtons = getActionButtons(order);
        
        return `
            <tr>
                <td class="order-id">${order.order_number || 'N/A'}</td>
                <td class="customer-info">
                    <div class="customer-name">${customerName}</div>
                    <div class="customer-email">${customerEmail}</div>
                    <div class="customer-phone">${customerPhone}</div>
                </td>
                <td class="address-cell">
                    <div class="customer-address">${customerAddress}</div>
                </td>
                <td class="order-items-cell">
                    <div class="items-summary" title="${itemsSummary}">
                        ${itemsSummary}
                    </div>
                </td>
                <td class="amount">₱${parseFloat(order.total_amount || 0).toFixed(2)}</td>
                <td class="datetime">
                    <div>${formattedDate}</div>
                    <div>${formattedTime}</div>
                </td>
                <td>
                    <span class="status-badge ${order.status || 'pending'}">${order.status || 'pending'}</span>
                </td>
                <td class="actions">
                    ${actionButtons}
                </td>
            </tr>
        `;
    }).join('');
}

// Get action buttons based on order status
function getActionButtons(order) {
    const orderId = order.id;
    const status = order.status;
    
    let buttons = '';
    
    switch(status) {
        case 'pending':
            // Can approve (process) or reject
            buttons = `
                <button class="action-btn approve-btn" onclick="updateOrderStatus(${orderId}, 'processing', '${order.order_number}')" title="Approve Order">
                    <i class="fas fa-check"></i> Approve
                </button>
                <button class="action-btn reject-btn" onclick="updateOrderStatus(${orderId}, 'rejected', '${order.order_number}')" title="Reject Order">
                    <i class="fas fa-times"></i> Reject
                </button>
            `;
            break;
            
        case 'processing':
            // Can mark as shipped or reject
            buttons = `
                <button class="action-btn ship-btn" onclick="updateOrderStatus(${orderId}, 'shipped', '${order.order_number}')" title="Mark as Shipped">
                    <i class="fas fa-shipping-fast"></i> Ship
                </button>
                <button class="action-btn reject-btn" onclick="updateOrderStatus(${orderId}, 'rejected', '${order.order_number}')" title="Reject Order">
                    <i class="fas fa-ban"></i> Reject
                </button>
            `;
            break;
            
        case 'shipped':
            // Can mark as delivered/complete
            buttons = `
                <button class="action-btn deliver-btn" onclick="updateOrderStatus(${orderId}, 'delivered', '${order.order_number}')" title="Mark as Complete/Delivered">
                    <i class="fas fa-check-circle"></i> Complete
                </button>
            `;
            break;
            
        case 'delivered':
        case 'cancelled':
        case 'rejected':
            // No actions available
            buttons = '<span style="color: rgba(255,255,255,0.3);">No actions</span>';
            break;
    }
    
    return buttons;
}

// Update order status
async function updateOrderStatus(orderId, newStatus, orderNumber) {
    // Confirmation messages
    const confirmMessages = {
        'processing': 'Are you sure you want to approve this order?',
        'shipped': 'Mark this order as shipped?',
        'delivered': 'Mark this order as complete/delivered?',
        'cancelled': 'Are you sure you want to cancel this order? This action cannot be undone.',
        'rejected': 'Are you sure you want to reject this order? This action cannot be undone.'
    };
    
    if (!confirm(confirmMessages[newStatus])) {
        return;
    }
    
    try {
        const response = await fetch('update_order_status.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                order_id: orderId,
                status: newStatus
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification(data.message, false);
            // Reload orders
            await loadOrders();
        } else {
            showNotification(data.message || 'Failed to update order status', true);
        }
    } catch (error) {
        console.error('Error updating order:', error);
        showNotification('Error updating order status', true);
    }
}

// Show notification
function showNotification(message, isError = false) {
    const notification = document.createElement('div');
    const bgColor = isError 
        ? 'linear-gradient(135deg, #ff4d4d 0%, #cc0000 100%)'
        : 'linear-gradient(135deg, #4caf50 0%, #45a049 100%)';
    const shadowColor = isError 
        ? 'rgba(255, 77, 77, 0.4)'
        : 'rgba(76, 175, 80, 0.4)';
        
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
        max-width: 400px;
    `;
    notification.textContent = message;
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Show error
function showError(message) {
    const tbody = document.getElementById('ordersTableBody');
    tbody.innerHTML = `
        <tr>
            <td colspan="8" style="text-align: center; padding: 40px; color: #ff4d4d;">
                <i class="fas fa-exclamation-circle" style="font-size: 48px; margin-bottom: 16px;"></i>
                <div>${message}</div>
            </td>
        </tr>
    `;
}
