// Customers JavaScript
let customers = [];

document.addEventListener('DOMContentLoaded', function() {
    loadCustomers();
});
async function loadCustomers() {
    try {
        const response = await fetch('customers');
        customers = await response.json();
        displayCustomers();
    } catch (error) {
        console.error('Error loading customers:', error);
        notifications.showError('Failed to load customers. Please refresh the page.');
    }
}

function displayCustomers() {
    const tbody = document.getElementById('customersTable');
    tbody.innerHTML = '';
    
    customers.forEach(customer => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${customer.id}</td>
            <td>${customer.name}</td>
            <td>${customer.email}</td>
            <td>${customer.phone}</td>
            <td>${customer.address}</td>
            <td>
                <button class="btn btn-sm btn-warning me-1" onclick="editCustomer(${customer.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteCustomer(${customer.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function saveCustomer() {
    const form = document.getElementById('customerForm');
    const formData = new FormData(form);
    
    try {
        notifications.showLoading('Saving customer...');
        
        const response = await fetch('customers', {
            method: 'POST',
            body: formData
        });
        
        notifications.hideLoading();
        
        if (response.ok) {
            const newCustomer = await response.json();
            customers.push(newCustomer);
            displayCustomers();
            form.reset();
            bootstrap.Modal.getInstance(document.getElementById('customerModal')).hide();
            notifications.showSuccess(`Customer "${newCustomer.name}" has been added successfully!`);
        } else {
            const errorData = await response.json();
            notifications.showError(errorData.error || 'Failed to save customer');
        }
    } catch (error) {
        notifications.hideLoading();
        console.error('Error saving customer:', error);
        notifications.showError('Network error occurred while saving customer');
    }
}

function editCustomer(id) {
    const customer = customers.find(c => c.id === id);
    if (customer) {
        document.getElementById('editCustomerId').value = customer.id;
        document.getElementById('editCustomerName').value = customer.name;
        document.getElementById('editCustomerEmail').value = customer.email;
        document.getElementById('editCustomerPhone').value = customer.phone;
        document.getElementById('editCustomerAddress').value = customer.address;
        
        const modal = new bootstrap.Modal(document.getElementById('editCustomerModal'));
        modal.show();
    }
}

async function updateCustomer() {
    const form = document.getElementById('editCustomerForm');
    const formData = new FormData(form);
    const customerName = document.getElementById('editCustomerName').value;
    
    try {
        notifications.showLoading('Updating customer...');
        
        const response = await fetch('customers', {
            method: 'PUT',
            body: formData
        });
        
        notifications.hideLoading();
        
        if (response.ok) {
            const updatedCustomer = await response.json();
            const index = customers.findIndex(c => c.id === updatedCustomer.id);
            if (index !== -1) {
                customers[index] = updatedCustomer;
            }
            displayCustomers();
            bootstrap.Modal.getInstance(document.getElementById('editCustomerModal')).hide();
            notifications.showSuccess(`Customer "${customerName}" has been updated successfully!`);
        } else {
            const errorData = await response.json();
            notifications.showError(errorData.error || 'Failed to update customer');
        }
    } catch (error) {
        notifications.hideLoading();
        console.error('Error updating customer:', error);
        notifications.showError('Network error occurred while updating customer');
    }
}

async function deleteCustomer(id) {
    const customer = customers.find(c => c.id === id);
    const customerName = customer ? customer.name : 'this customer';
    
    const confirmed = await notifications.showConfirmation(
        'Delete Customer',
        `Are you sure you want to delete ${customerName}? This action cannot be undone.`,
        'Yes, Delete',
        'Cancel'
    );
    
    if (confirmed) {
        try {
            notifications.showLoading('Deleting customer...');
            
            const response = await fetch(`customers?id=${id}`, {
                method: 'DELETE'
            });
            
            notifications.hideLoading();
            
            if (response.ok) {
                customers = customers.filter(c => c.id !== id);
                displayCustomers();
                notifications.showSuccess(`${customerName} has been deleted successfully!`);
            } else {
                const errorData = await response.json();
                
                // Handle foreign key constraint error specifically
                if (errorData.error && errorData.error.includes('foreign key constraint')) {
                    notifications.showAlert(
                        'Cannot Delete Customer',
                        `${customerName} cannot be deleted because they have existing bills. Please delete all bills for this customer first, or keep the customer for record purposes.`,
                        'warning'
                    );
                } else {
                    notifications.showError(errorData.error || 'Failed to delete customer');
                }
            }
        } catch (error) {
            notifications.hideLoading();
            console.error('Error deleting customer:', error);
            notifications.showError('Network error occurred while deleting customer');
        }
    }
}
