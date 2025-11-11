// Global variables
let allStaff = [];
let filteredStaff = [];

// Load staff on page load
document.addEventListener('DOMContentLoaded', () => {
    loadStaff();
});

// Load all staff
async function loadStaff() {
    try {
        const response = await fetch('get_staff.php');
        const data = await response.json();
        
        if (data.success) {
            allStaff = data.staff;
            filteredStaff = allStaff;
            renderStaff(filteredStaff);
            updateStats();
        } else {
            showError(data.message || 'Failed to load staff');
        }
    } catch (error) {
        console.error('Error loading staff:', error);
        showError('Failed to load staff');
    }
}

// Render staff table
function renderStaff(staff) {
    const tbody = document.getElementById('staffTableBody');
    
    if (staff.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">No staff members found</td></tr>';
        return;
    }
    
    tbody.innerHTML = staff.map(member => {
        const fullName = `${member.first_name} ${member.last_name}`;
        const joinDate = new Date(member.join_date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        return `
            <tr>
                <td>${fullName}</td>
                <td>${member.email}</td>
                <td><span class="role-badge ${member.role}">${member.role.toUpperCase()}</span></td>
                <td>${member.contact || 'N/A'}</td>
                <td>${joinDate}</td>
                <td><span class="status-badge ${member.status}">${formatStatus(member.status)}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-edit" onclick="editStaff(${member.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-remove" onclick="confirmRemove(${member.id}, '${fullName}')">
                            <i class="fas fa-trash"></i> Remove
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Format status for display
function formatStatus(status) {
    return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
}

// Update statistics
function updateStats() {
    const total = allStaff.length;
    const active = allStaff.filter(s => s.status === 'active').length;
    const onLeave = allStaff.filter(s => s.status === 'on_leave').length;
    const admins = allStaff.filter(s => s.role === 'admin').length;
    
    document.getElementById('totalStaff').textContent = total;
    document.getElementById('activeStaff').textContent = active;
    document.getElementById('leaveStaff').textContent = onLeave;
    document.getElementById('adminCount').textContent = admins;
}

// Search staff
function searchStaff() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const roleFilter = document.getElementById('roleFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    
    filteredStaff = allStaff.filter(member => {
        const fullName = `${member.first_name} ${member.last_name}`.toLowerCase();
        const email = member.email.toLowerCase();
        const role = member.role.toLowerCase();
        
        const matchesSearch = fullName.includes(searchTerm) || 
                            email.includes(searchTerm) || 
                            role.includes(searchTerm);
        
        const matchesRole = roleFilter === 'all' || member.role === roleFilter;
        const matchesStatus = statusFilter === 'all' || member.status === statusFilter;
        
        return matchesSearch && matchesRole && matchesStatus;
    });
    
    renderStaff(filteredStaff);
}

// Reset filters
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('roleFilter').value = 'all';
    document.getElementById('statusFilter').value = 'all';
    filteredStaff = allStaff;
    renderStaff(filteredStaff);
}

// Open add modal
function openAddModal() {
    document.getElementById('staffId').value = '';
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-user-plus"></i> Add New Staff';
    document.getElementById('staffForm').reset();
    document.getElementById('password').required = true;
    document.getElementById('passwordHint').style.display = 'none';
    document.getElementById('staffModal').classList.add('active');
}

// Edit staff
function editStaff(id) {
    const member = allStaff.find(s => s.id === id);
    if (!member) return;
    
    document.getElementById('staffId').value = member.id;
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-user-edit"></i> Edit Staff';
    document.getElementById('firstName').value = member.first_name;
    document.getElementById('lastName').value = member.last_name;
    document.getElementById('email').value = member.email;
    document.getElementById('contact').value = member.contact || '';
    document.getElementById('role').value = member.role;
    document.getElementById('joinDate').value = member.join_date;
    document.getElementById('status').value = member.status;
    document.getElementById('password').value = '';
    document.getElementById('password').required = false;
    document.getElementById('passwordHint').style.display = 'block';
    
    document.getElementById('staffModal').classList.add('active');
}

// Close modal
function closeModal() {
    document.getElementById('staffModal').classList.remove('active');
    document.getElementById('staffForm').reset();
}

// Handle form submit
async function handleSubmit(event) {
    event.preventDefault();
    
    const staffId = document.getElementById('staffId').value;
    const formData = {
        id: staffId || null,
        first_name: document.getElementById('firstName').value,
        last_name: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        contact: document.getElementById('contact').value,
        password: document.getElementById('password').value,
        role: document.getElementById('role').value,
        join_date: document.getElementById('joinDate').value,
        status: document.getElementById('status').value
    };
    
    const endpoint = staffId ? 'update_staff.php' : 'add_staff.php';
    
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
            showNotification(staffId ? 'Staff updated successfully!' : 'Staff added successfully!');
            closeModal();
            await loadStaff();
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
    if (confirm(`⚠️ WARNING!\n\nAre you sure you want to remove ${name}?\n\nThis action cannot be undone.`)) {
        removeStaff(id);
    }
}

// Remove staff
async function removeStaff(id) {
    try {
        const response = await fetch('delete_staff.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Staff removed successfully!');
            await loadStaff();
        } else {
            showNotification(data.message || 'Failed to remove staff', true);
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
    const tbody = document.getElementById('staffTableBody');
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
