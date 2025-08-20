// Global authentication and utility functions
let notifications;

// Initialize notifications if not already initialized
if (typeof window.notifications === 'undefined') {
    notifications = new NotificationManager();
} else {
    notifications = window.notifications;
}

function login(username, password) {
    if (!username || !password) {
        notifications.showError('Please enter both username and password');
        return;
    }

    notifications.showLoading('Authenticating...');
    
    const params = new URLSearchParams();
    params.append('action', 'login');
    params.append('username', username);
    params.append('password', password);

    return fetch('auth', {
        method: 'POST',
        body: params,
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
    })
    .then(response => response.json())
    .then(data => {
        notifications.hideLoading();
        if (data.success) {
            notifications.showSuccess('Login successful');
            setTimeout(() => {
                window.location.href = data.redirectUrl || 'dashboard.jsp';
            }, 1000);
        } else {
            notifications.showError(data.message || 'Login failed');
        }
    })
    .catch(error => {
        notifications.hideLoading();
        console.error('Login error:', error);
        notifications.showError('Login failed. Please try again.');
    });
}

function logout() {
    notifications.showLoading('Logging out...');
    
    fetch('auth?action=logout', {
        method: 'GET'
    })
    .then(response => response.json())
    .then(data => {
        notifications.hideLoading();
        if (data.success) {
            notifications.showSuccess('Logged out successfully');
            setTimeout(() => {
                window.location.href = data.redirectUrl || 'login.jsp';
            }, 1000);
        } else {
            notifications.showError('Logout failed');
        }
    })
    .catch(error => {
        notifications.hideLoading();
        console.error('Logout error:', error);
        // Force redirect even if logout request fails
        window.location.href = 'login.jsp';
    });
}

function showProfile() {
    notifications.showInfo('Profile management coming soon!');
}

// Check for access denied parameter
document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('error') === 'access_denied') {
        notifications.showError('Access denied. Admin privileges required.');
    }
});
