// Items JavaScript
let items = [];

document.addEventListener('DOMContentLoaded', function() {
    loadItems();
});

// Item functions
async function loadItems() {
    try {
        const response = await fetch('items');
        items = await response.json();
        displayItems();
    } catch (error) {
        console.error('Error loading items:', error);
        notifications.showError('Failed to load items. Please refresh the page.');
    }
}

function displayItems() {
    const tbody = document.getElementById('itemsTable');
    tbody.innerHTML = '';
    
    items.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.id}</td>
            <td>${item.name}</td>
            <td>${item.description}</td>
            <td>LKR ${parseFloat(item.price).toFixed(2)}</td>
            <td>${item.quantity}</td>
            <td>
                <button class="btn btn-sm btn-warning me-1" onclick="editItem(${item.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteItem(${item.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function saveItem() {
    const form = document.getElementById('itemForm');
    const formData = new FormData(form);
    const itemName = document.getElementById('itemName').value;
    
    try {
        notifications.showLoading('Saving item...');
        
        const response = await fetch('items', {
            method: 'POST',
            body: formData
        });
        
        notifications.hideLoading();
        
        if (response.ok) {
            const newItem = await response.json();
            items.push(newItem);
            displayItems();
            form.reset();
            bootstrap.Modal.getInstance(document.getElementById('itemModal')).hide();
            notifications.showSuccess(`Item "${itemName}" has been added successfully!`);
        } else {
            const errorData = await response.json();
            notifications.showError(errorData.error || 'Failed to save item');
        }
    } catch (error) {
        notifications.hideLoading();
        console.error('Error saving item:', error);
        notifications.showError('Network error occurred while saving item');
    }
}

function editItem(id) {
    const item = items.find(i => i.id === id);
    if (item) {
        document.getElementById('editItemId').value = item.id;
        document.getElementById('editItemName').value = item.name;
        document.getElementById('editItemDescription').value = item.description;
        document.getElementById('editItemPrice').value = item.price;
        document.getElementById('editItemQuantity').value = item.quantity;
        
        const modal = new bootstrap.Modal(document.getElementById('editItemModal'));
        modal.show();
    }
}

async function updateItem() {
    const form = document.getElementById('editItemForm');
    const formData = new FormData(form);
    const itemName = document.getElementById('editItemName').value;
    
    try {
        notifications.showLoading('Updating item...');
        
        const response = await fetch('items', {
            method: 'PUT',
            body: formData
        });
        
        notifications.hideLoading();
        
        if (response.ok) {
            const updatedItem = await response.json();
            const index = items.findIndex(i => i.id === updatedItem.id);
            if (index !== -1) {
                items[index] = updatedItem;
            }
            displayItems();
            bootstrap.Modal.getInstance(document.getElementById('editItemModal')).hide();
            notifications.showSuccess(`Item "${itemName}" has been updated successfully!`);
        } else {
            const errorData = await response.json();
            notifications.showError(errorData.error || 'Failed to update item');
        }
    } catch (error) {
        notifications.hideLoading();
        console.error('Error updating item:', error);
        notifications.showError('Network error occurred while updating item');
    }
}

async function deleteItem(id) {
    const item = items.find(i => i.id === id);
    const itemName = item ? item.name : 'this item';
    
    const confirmed = await notifications.showConfirmation(
        'Delete Item',
        `Are you sure you want to delete "${itemName}"? This action cannot be undone.`,
        'Yes, Delete',
        'Cancel'
    );
    
    if (confirmed) {
        try {
            notifications.showLoading('Deleting item...');
            
            const response = await fetch(`items?id=${id}`, {
                method: 'DELETE'
            });
            
            notifications.hideLoading();
            
            if (response.ok) {
                items = items.filter(i => i.id !== id);
                displayItems();
                notifications.showSuccess(`"${itemName}" has been deleted successfully!`);
            } else {
                const errorData = await response.json();
                
                // Handle foreign key constraint error specifically
                if (errorData.error && errorData.error.includes('foreign key constraint')) {
                    notifications.showAlert(
                        'Cannot Delete Item',
                        `"${itemName}" cannot be deleted because it is used in existing bills. Please remove it from all bills first, or keep the item for record purposes.`,
                        'warning'
                    );
                } else {
                    notifications.showError(errorData.error || 'Failed to delete item');
                }
            }
        } catch (error) {
            notifications.hideLoading();
            console.error('Error deleting item:', error);
            notifications.showError('Network error occurred while deleting item');
        }
    }
}
