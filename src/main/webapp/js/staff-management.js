// Staff Management JavaScript
let currentUsers = [];
let editingUserId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadUsers();
    setupEventListeners();
});

function setupEventListeners() {
    // Search functionality
    document.getElementById('searchInput').addEventListener('keyup', filterUsers);
    
    // Role filter
    document.getElementById('roleFilter').addEventListener('change', filterUsers);
    
    // Modal events
    document.getElementById('userModal').addEventListener('show.bs.modal', function(event) {
        const button = event.relatedTarget;
        if (button && button.getAttribute('data-action') === 'edit') {
            const userId = button.getAttribute('data-user-id');
            editUser(userId);
        } else {
            resetForm();
        }
    });
}

function loadUsers() {
    notifications.showLoading('Loading staff...');
    
    fetch('users', {
        method: 'GET'
    })
    .then(response => response.json())
    .then(data => {
        notifications.hideLoading();
        
        if (data.success !== false) {
            currentUsers = data;
            displayUsers(data);
            updateStatistics(data);
        } else {
            notifications.showError(data.error || 'Failed to load staff');
            displayUsers([]);
        }
    })
    .catch(error => {
        notifications.hideLoading();
        console.error('Error loading users:', error);
        notifications.showError('Failed to load staff. Please try again.');
        displayUsers([]);
    });
}

function displayUsers(users) {
    const tbody = document.getElementById('usersTableBody');
    
    if (!users || users.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted">
                    <i class="fas fa-users fa-2x mb-2"></i>
                    <p class="mb-0">No staff members found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>
                <div class="d-flex align-items-center">
                    <div class="avatar-circle me-2">
                        <i class="fas fa-user"></i>
                    </div>
                    <strong>${escapeHtml(user.fullName)}</strong>
                </div>
            </td>
            <td>${escapeHtml(user.username)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td>
                <span class="badge bg-${user.role === 'admin' ? 'danger' : 'info'}">
                    ${user.role.toUpperCase()}
                </span>
            </td>
            <td>
                <span class="badge bg-${user.isActive ? 'success' : 'secondary'}">
                    ${user.isActive ? 'Active' : 'Inactive'}
                </span>
            </td>
            <td>
                ${user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
            </td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" 
                            onclick="editUser(${user.id})"
                            title="Edit User">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-${user.isActive ? 'warning' : 'success'}" 
                            onclick="toggleUserStatus(${user.id}, ${!user.isActive})"
                            title="${user.isActive ? 'Deactivate' : 'Activate'} User">
                        <i class="fas fa-${user.isActive ? 'ban' : 'check'}"></i>
                    </button>
                    <button class="btn btn-outline-danger" 
                            onclick="deleteUser(${user.id})"
                            title="Delete User"
                            ${user.role === 'admin' ? 'disabled' : ''}>
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function updateStatistics(users) {
    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.isActive).length;
    const staffCount = users.filter(u => u.role === 'staff').length;
    const adminCount = users.filter(u => u.role === 'admin').length;
    
    document.getElementById('totalUsers').textContent = totalUsers;
    document.getElementById('activeUsers').textContent = activeUsers;
    document.getElementById('staffCount').textContent = staffCount;
    document.getElementById('adminCount').textContent = adminCount;
}

function filterUsers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const roleFilter = document.getElementById('roleFilter').value;
    
    const filteredUsers = currentUsers.filter(user => {
        const matchesSearch = !searchTerm || 
            user.fullName.toLowerCase().includes(searchTerm) ||
            user.username.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm);
        
        const matchesRole = !roleFilter || user.role === roleFilter;
        
        return matchesSearch && matchesRole;
    });
    
    displayUsers(filteredUsers);
}

function resetForm() {
    editingUserId = null;
    document.getElementById('userForm').reset();
    document.getElementById('userId').value = '';
    document.getElementById('userModalTitle').textContent = 'Add New Staff';
    document.getElementById('password').required = true;
    document.querySelector('#passwordSection .form-text').style.display = 'none';
}

function editUser(userId) {
    const user = currentUsers.find(u => u.id === userId);
    if (!user) {
        notifications.showError('User not found');
        return;
    }
    
    editingUserId = userId;
    document.getElementById('userId').value = user.id;
    document.getElementById('fullName').value = user.fullName;
    document.getElementById('username').value = user.username;
    document.getElementById('email').value = user.email;
    document.getElementById('role').value = user.role;
    document.getElementById('isActive').value = user.isActive.toString();
    document.getElementById('password').value = '';
    document.getElementById('password').required = false;
    
    document.getElementById('userModalTitle').textContent = 'Edit Staff Member';
    document.querySelector('#passwordSection .form-text').style.display = 'block';
    
    const modal = new bootstrap.Modal(document.getElementById('userModal'));
    modal.show();
}

function saveUser() {
    const form = document.getElementById('userForm');
    const formData = new FormData(form);
    
    // Validate form
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const userData = {
        id: formData.get('id') || null,
        fullName: formData.get('fullName'),
        username: formData.get('username'),
        email: formData.get('email'),
        role: formData.get('role'),
        isActive: formData.get('isActive') === 'true',
        password: formData.get('password')
    };
    
    // Remove empty password for updates
    if (editingUserId && !userData.password) {
        delete userData.password;
    }
    
    notifications.showLoading(editingUserId ? 'Updating staff...' : 'Creating staff...');
    
    const url = 'users';
    const method = editingUserId ? 'PUT' : 'POST';
    
    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
    })
    .then(response => response.json())
    .then(data => {
        notifications.hideLoading();
        
        if (data.success !== false) {
            notifications.showSuccess(
                editingUserId ? 
                `Staff member "${userData.fullName}" updated successfully!` :
                `Staff member "${userData.fullName}" created successfully!`
            );
            
            // Hide modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('userModal'));
            modal.hide();
            
            // Reload users
            loadUsers();
        } else {
            notifications.showError(data.error || 'Failed to save staff member');
        }
    })
    .catch(error => {
        notifications.hideLoading();
        console.error('Error saving user:', error);
        notifications.showError('Failed to save staff member. Please try again.');
    });
}

function toggleUserStatus(userId, newStatus) {
    const user = currentUsers.find(u => u.id === userId);
    if (!user) return;
    
    const action = newStatus ? 'activate' : 'deactivate';
    
    notifications.showConfirmation(
        `${action.charAt(0).toUpperCase() + action.slice(1)} User`,
        `Are you sure you want to ${action} ${user.fullName}?`,
        'Yes',
        'No'
    ).then(confirmed => {
        if (confirmed) {
            notifications.showLoading(`${action.charAt(0).toUpperCase() + action.slice(1)}ing user...`);
            
            fetch('users', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: userId,
                    isActive: newStatus
                })
            })
            .then(response => response.json())
            .then(data => {
                notifications.hideLoading();
                
                if (data.success !== false) {
                    notifications.showSuccess(`User ${action}d successfully!`);
                    loadUsers();
                } else {
                    notifications.showError(data.error || `Failed to ${action} user`);
                }
            })
            .catch(error => {
                notifications.hideLoading();
                console.error(`Error ${action}ing user:`, error);
                notifications.showError(`Failed to ${action} user. Please try again.`);
            });
        }
    });
}

function deleteUser(userId) {
    const user = currentUsers.find(u => u.id === userId);
    if (!user) return;
    
    if (user.role === 'admin') {
        notifications.showError('Cannot delete administrator accounts');
        return;
    }
    
    notifications.showConfirmation(
        'Delete User',
        `Are you sure you want to delete ${user.fullName}? This action cannot be undone.`,
        'Delete',
        'Cancel'
    ).then(confirmed => {
        if (confirmed) {
            notifications.showLoading('Deleting user...');
            
            fetch(`users?id=${userId}`, {
                method: 'DELETE'
            })
            .then(response => response.json())
            .then(data => {
                notifications.hideLoading();
                
                if (data.success !== false) {
                    notifications.showSuccess('User deleted successfully!');
                    loadUsers();
                } else {
                    notifications.showError(data.error || 'Failed to delete user');
                }
            })
            .catch(error => {
                notifications.hideLoading();
                console.error('Error deleting user:', error);
                notifications.showError('Failed to delete user. Please try again.');
            });
        }
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
