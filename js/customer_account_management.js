// Global variables
let allCustomers = [];
let filteredCustomers = [];

// Load customers on page load
document.addEventListener('DOMContentLoaded', () => {
    loadCustomers();
});

// Load all customers
async function loadCustomers() {
    try {
        const response = await fetch('get_customers.php');
        const data = await response.json();
        
        if (data.success) {
            allCustomers = data.customers;
            filteredCustomers = allCustomers;
            renderCustomers(filteredCustomers);
            updateStats(data.stats);
        } else {
            showError(data.message || 'Failed to load customers');
        }
    } catch (error) {
        console.error('Error loading customers:', error);
        showError('Failed to load customers');
    }
}

// Render customers table
function renderCustomers(customers) {
    const tbody = document.getElementById('customerTableBody');
    
    if (customers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">No customers found</td></tr>';
        return;
    }
    
    tbody.innerHTML = customers.map(customer => {
        const fullName = `${customer.first_name || 'N/A'} ${customer.last_name || ''}`.trim();
        const joinedDate = new Date(customer.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        return `
            <tr>
                <td>${fullName}</td>
                <td>${customer.email}</td>
                <td>${customer.contact || 'N/A'}</td>
                <td>${customer.address || 'N/A'}</td>
                <td>${joinedDate}</td>
                <td><span class="order-count">${customer.order_count || 0} orders</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-edit" onclick="editCustomer(${customer.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-remove" onclick="confirmRemove(${customer.id}, '${fullName}')">
                            <i class="fas fa-trash"></i> Remove
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Update statistics
function updateStats(stats) {
    document.getElementById('totalCustomers').textContent = stats.total || 0;
    document.getElementById('activeCustomers').textContent = stats.active || 0;
    document.getElementById('customersWithOrders').textContent = stats.with_orders || 0;
    document.getElementById('newCustomers').textContent = stats.new_this_month || 0;
}

// Search customers
function searchCustomers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    filteredCustomers = allCustomers.filter(customer => {
        const fullName = `${customer.first_name || ''} ${customer.last_name || ''}`.toLowerCase();
        const email = (customer.email || '').toLowerCase();
        const contact = (customer.contact || '').toLowerCase();
        
        return fullName.includes(searchTerm) || 
               email.includes(searchTerm) || 
               contact.includes(searchTerm);
    });
    
    renderCustomers(filteredCustomers);
}

// Reset filters
function resetFilters() {
    document.getElementById('searchInput').value = '';
    filteredCustomers = allCustomers;
    renderCustomers(filteredCustomers);
}

// Open add modal
function openAddModal() {
    document.getElementById('customerId').value = '';
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-user-plus"></i> Add New Customer';
    document.getElementById('customerForm').reset();
    document.getElementById('password').required = true;
    document.getElementById('passwordHint').style.display = 'none';
    document.getElementById('customerModal').classList.add('active');
}

// Edit customer
function editCustomer(id) {
    const customer = allCustomers.find(c => c.id === id);
    if (!customer) return;
    
    document.getElementById('customerId').value = customer.id;
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-user-edit"></i> Edit Customer';
    document.getElementById('firstName').value = customer.first_name || '';
    document.getElementById('lastName').value = customer.last_name || '';
    document.getElementById('email').value = customer.email;
    document.getElementById('contact').value = customer.contact || '';
    document.getElementById('address').value = customer.address || '';
    document.getElementById('password').value = '';
    document.getElementById('password').required = false;
    document.getElementById('passwordHint').style.display = 'block';
    
    document.getElementById('customerModal').classList.add('active');
}

// Close modal
function closeModal() {
    document.getElementById('customerModal').classList.remove('active');
    document.getElementById('customerForm').reset();
}

// Handle form submit
async function handleSubmit(event) {
    event.preventDefault();
    
    const customerId = document.getElementById('customerId').value;
    const formData = {
        id: customerId || null,
        first_name: document.getElementById('firstName').value,
        last_name: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        contact: document.getElementById('contact').value,
        address: document.getElementById('address').value,
        password: document.getElementById('password').value
    };
    
    const endpoint = customerId ? 'update_customer.php' : 'add_customer.php';
    
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification(customerId ? 'Customer updated successfully!' : 'Customer added successfully!');
            closeModal();
            await loadCustomers();
        } else {
            showNotification(data.message || 'Operation failed', true);
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('An error occurred', true);
    }
    
    return false;
}

// Confirm remove
function confirmRemove(id, name) {
    if (confirm(`⚠️ WARNING!\n\nAre you sure you want to remove ${name}?\n\nThis will also delete all their orders and order history.\n\nThis action cannot be undone.`)) {
        removeCustomer(id);
    }
}

// Remove customer
async function removeCustomer(id) {
    try {
        const response = await fetch('delete_customer.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Customer removed successfully!');
            await loadCustomers();
        } else {
            showNotification(data.message || 'Failed to remove customer', true);
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('An error occurred', true);
    }
}

// Show notification
function showNotification(message, isError = false) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: ${isError ? 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)' : 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)'};
        color: white;
        border-radius: 12px;
        box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        font-weight: 600;
        animation: slideInRight 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Show error
function showError(message) {
    const tbody = document.getElementById('customerTableBody');
    tbody.innerHTML = `
        <tr>
            <td colspan="7" class="loading-cell" style="color: #f44336;">
                <i class="fas fa-exclamation-circle" style="font-size: 48px; margin-bottom: 16px;"></i>
                <div>${message}</div>
            </td>
        </tr>
    `;
}

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
