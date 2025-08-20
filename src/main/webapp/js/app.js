// Global variables
let customers = [];
let items = [];
let bills = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadDashboard();
    loadCustomers();
    loadItems();
    loadBills();
});

// Navigation functions
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Show selected section
    document.getElementById(sectionName).style.display = 'block';
    
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[href="#${sectionName}"]`).classList.add('active');
}

// Dashboard functions
async function loadDashboard() {
    try {
        const [customersResponse, itemsResponse, billsResponse] = await Promise.all([
            fetch('customers'),
            fetch('items'),
            fetch('bills')
        ]);
        
        const customersData = await customersResponse.json();
        const itemsData = await itemsResponse.json();
        const billsData = await billsResponse.json();
        
        document.getElementById('totalCustomers').textContent = customersData.length;
        document.getElementById('totalItems').textContent = itemsData.length;
        document.getElementById('totalBills').textContent = billsData.length;
        
        // Update dashboard stats
        updateDashboardStats(billsData);
        
        // Display recent bills
        displayRecentBills(billsData.slice(0, 5)); // Show last 5 bills
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

function updateDashboardStats(billsData) {
    if (billsData.length === 0) {
        document.getElementById('totalRevenue').textContent = 'LKR 0';
        document.getElementById('avgBillAmount').textContent = 'LKR 0';
        document.getElementById('todayBills').textContent = '0';
        return;
    }
    
    // Calculate total revenue
    const totalRevenue = billsData.reduce((sum, bill) => sum + parseFloat(bill.totalAmount), 0);
    document.getElementById('totalRevenue').textContent = 'LKR ' + totalRevenue.toFixed(2);
    
    // Calculate average bill amount
    const avgBill = totalRevenue / billsData.length;
    document.getElementById('avgBillAmount').textContent = 'LKR ' + avgBill.toFixed(2);
    
    // Count today's bills
    const today = new Date().toDateString();
    const todayBills = billsData.filter(bill => {
        const billDate = new Date(bill.createdDate).toDateString();
        return billDate === today;
    }).length;
    document.getElementById('todayBills').textContent = todayBills.toString();
}

function displayRecentBills(recentBills) {
    const container = document.getElementById('recentBills');
    
    if (recentBills.length === 0) {
        container.innerHTML = '<div class="text-center text-muted">No bills created yet</div>';
        return;
    }
    
    const billsHtml = recentBills.map(bill => {
        const date = new Date(bill.createdDate).toLocaleDateString();
        return `
            <div class="recent-bill-item d-flex justify-content-between align-items-center">
                <div>
                    <div class="bill-customer">${bill.customerName}</div>
                    <div class="bill-date">${date}</div>
                </div>
                <div class="bill-amount">LKR ${parseFloat(bill.totalAmount).toFixed(2)}</div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = billsHtml;
}

// Customer functions
async function loadCustomers() {
    try {
        const response = await fetch('customers');
        customers = await response.json();
        displayCustomers();
        populateCustomerSelect();
    } catch (error) {
        console.error('Error loading customers:', error);
        showAlert('Failed to load customers', 'danger');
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
        const response = await fetch('customers', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const newCustomer = await response.json();
            customers.push(newCustomer);
            displayCustomers();
            populateCustomerSelect();
            form.reset();
            bootstrap.Modal.getInstance(document.getElementById('customerModal')).hide();
            showAlert('Customer added successfully!', 'success');
            loadDashboard();
        } else {
            throw new Error('Failed to save customer');
        }
    } catch (error) {
        console.error('Error saving customer:', error);
        showAlert('Failed to save customer', 'danger');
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
    
    try {
        const response = await fetch('customers', {
            method: 'PUT',
            body: formData
        });
        
        if (response.ok) {
            const updatedCustomer = await response.json();
            const index = customers.findIndex(c => c.id === updatedCustomer.id);
            if (index !== -1) {
                customers[index] = updatedCustomer;
            }
            displayCustomers();
            populateCustomerSelect();
            bootstrap.Modal.getInstance(document.getElementById('editCustomerModal')).hide();
            showAlert('Customer updated successfully!', 'success');
            loadDashboard();
        } else {
            throw new Error('Failed to update customer');
        }
    } catch (error) {
        console.error('Error updating customer:', error);
        showAlert('Failed to update customer', 'danger');
    }
}

async function deleteCustomer(id) {
    if (confirm('Are you sure you want to delete this customer?')) {
        try {
            const response = await fetch(`customers?id=${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                customers = customers.filter(c => c.id !== id);
                displayCustomers();
                populateCustomerSelect();
                showAlert('Customer deleted successfully!', 'success');
                loadDashboard();
            } else {
                throw new Error('Failed to delete customer');
            }
        } catch (error) {
            console.error('Error deleting customer:', error);
            showAlert('Failed to delete customer', 'danger');
        }
    }
}

// Item functions
async function loadItems() {
    try {
        const response = await fetch('items');
        items = await response.json();
        displayItems();
    } catch (error) {
        console.error('Error loading items:', error);
        showAlert('Failed to load items', 'danger');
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
    
    try {
        const response = await fetch('items', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const newItem = await response.json();
            items.push(newItem);
            displayItems();
            form.reset();
            bootstrap.Modal.getInstance(document.getElementById('itemModal')).hide();
            showAlert('Item added successfully!', 'success');
            loadDashboard();
        } else {
            throw new Error('Failed to save item');
        }
    } catch (error) {
        console.error('Error saving item:', error);
        showAlert('Failed to save item', 'danger');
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
    
    try {
        const response = await fetch('items', {
            method: 'PUT',
            body: formData
        });
        
        if (response.ok) {
            const updatedItem = await response.json();
            const index = items.findIndex(i => i.id === updatedItem.id);
            if (index !== -1) {
                items[index] = updatedItem;
            }
            displayItems();
            bootstrap.Modal.getInstance(document.getElementById('editItemModal')).hide();
            showAlert('Item updated successfully!', 'success');
            loadDashboard();
        } else {
            throw new Error('Failed to update item');
        }
    } catch (error) {
        console.error('Error updating item:', error);
        showAlert('Failed to update item', 'danger');
    }
}

async function deleteItem(id) {
    if (confirm('Are you sure you want to delete this item?')) {
        try {
            const response = await fetch(`items?id=${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                items = items.filter(i => i.id !== id);
                displayItems();
                showAlert('Item deleted successfully!', 'success');
                loadDashboard();
            } else {
                throw new Error('Failed to delete item');
            }
        } catch (error) {
            console.error('Error deleting item:', error);
            showAlert('Failed to delete item', 'danger');
        }
    }
}

// Bill functions
async function loadBills() {
    try {
        const response = await fetch('bills');
        bills = await response.json();
        displayBills();
    } catch (error) {
        console.error('Error loading bills:', error);
        showAlert('Failed to load bills', 'danger');
    }
}

function displayBills() {
    const tbody = document.getElementById('billsTable');
    tbody.innerHTML = '';
    
    bills.forEach(bill => {
        const row = document.createElement('tr');
        const date = new Date(bill.createdDate).toLocaleDateString();
        row.innerHTML = `
            <td>${bill.id}</td>
            <td>${bill.customerName}</td>
            <td>LKR ${parseFloat(bill.totalAmount).toFixed(2)}</td>
            <td>${date}</td>
            <td>
                <button class="btn btn-sm btn-info me-1" onclick="viewBillDetails(${bill.id})">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteBill(${bill.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function populateCustomerSelect() {
    const select = document.getElementById('billCustomer');
    select.innerHTML = '<option value="">Select Customer</option>';
    
    customers.forEach(customer => {
        const option = document.createElement('option');
        option.value = customer.id;
        option.textContent = customer.name;
        option.dataset.name = customer.name;
        select.appendChild(option);
    });
}

function addBillItem() {
    const billItems = document.getElementById('billItems');
    const itemRow = document.createElement('div');
    itemRow.className = 'bill-item-row';
    
    itemRow.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <select class="form-select item-select" onchange="updateItemPrice(this)" required>
                    <option value="">Select Item</option>
                    ${items.map(item => 
                        `<option value="${item.id}" data-price="${item.price}">${item.name} - LKR ${parseFloat(item.price).toFixed(2)}</option>`
                    ).join('')}
                </select>
            </div>
            <div class="col-md-3">
                <input type="number" class="form-control quantity-input" placeholder="Quantity" min="1" onchange="calculateRowTotal(this)" required>
            </div>
            <div class="col-md-2">
                <span class="form-control-plaintext row-total">LKR 0.00</span>
            </div>
            <div class="col-md-1">
                <button type="button" class="btn btn-sm btn-danger" onclick="removeBillItem(this)">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `;
    
    billItems.appendChild(itemRow);
}

function updateItemPrice(select) {
    const row = select.closest('.bill-item-row');
    const quantityInput = row.querySelector('.quantity-input');
    calculateRowTotal(quantityInput);
}

function calculateRowTotal(quantityInput) {
    const row = quantityInput.closest('.bill-item-row');
    const select = row.querySelector('.item-select');
    const rowTotal = row.querySelector('.row-total');
    
    const price = parseFloat(select.selectedOptions[0]?.dataset.price || 0);
    const quantity = parseInt(quantityInput.value || 0);
    const total = price * quantity;
    
    rowTotal.textContent = `LKR ${total.toFixed(2)}`;
    calculateBillTotal();
}

function removeBillItem(button) {
    button.closest('.bill-item-row').remove();
    calculateBillTotal();
}

function calculateBillTotal() {
    const rowTotals = document.querySelectorAll('.row-total');
    let total = 0;
    
    rowTotals.forEach(rowTotal => {
        const amount = parseFloat(rowTotal.textContent.replace('LKR ', ''));
        total += amount;
    });
    
    document.getElementById('billTotal').textContent = total.toFixed(2);
}

async function saveBill() {
    const customerSelect = document.getElementById('billCustomer');
    const billItems = document.querySelectorAll('.bill-item-row');
    
    if (!customerSelect.value) {
        showAlert('Please select a customer', 'warning');
        return;
    }
    
    if (billItems.length === 0) {
        showAlert('Please add at least one item', 'warning');
        return;
    }
    
    // Collect bill items
    const items = [];
    let isValid = true;
    
    billItems.forEach(row => {
        const select = row.querySelector('.item-select');
        const quantityInput = row.querySelector('.quantity-input');
        
        if (!select.value || !quantityInput.value) {
            isValid = false;
            return;
        }
        
        items.push({
            itemId: select.value,
            itemName: select.selectedOptions[0].text.split(' - $')[0],
            quantity: parseInt(quantityInput.value),
            price: parseFloat(select.selectedOptions[0].dataset.price),
            total: parseFloat(select.selectedOptions[0].dataset.price) * parseInt(quantityInput.value)
        });
    });
    
    if (!isValid) {
        showAlert('Please fill all item details', 'warning');
        return;
    }
    
    const totalAmount = items.reduce((sum, item) => sum + item.total, 0);
    
    const formData = new FormData();
    formData.append('customerId', customerSelect.value);
    formData.append('customerName', customerSelect.selectedOptions[0].dataset.name);
    formData.append('totalAmount', totalAmount.toFixed(2));
    formData.append('items', JSON.stringify(items));
    
    try {
        const response = await fetch('bills', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const newBill = await response.json();
            bills.unshift(newBill);
            displayBills();
            document.getElementById('billForm').reset();
            document.getElementById('billItems').innerHTML = '';
            document.getElementById('billTotal').textContent = '0.00';
            bootstrap.Modal.getInstance(document.getElementById('billModal')).hide();
            showAlert('Bill created successfully!', 'success');
            loadDashboard();
        } else {
            throw new Error('Failed to save bill');
        }
    } catch (error) {
        console.error('Error saving bill:', error);
        showAlert('Failed to save bill', 'danger');
    }
}

function viewBillDetails(billId) {
    const bill = bills.find(b => b.id === billId);
    if (bill) {
        const items = JSON.parse(bill.items);
                let itemsHtml = items.map(item => 
            `<tr>
                <td>${item.itemName}</td>
                <td>${item.quantity}</td>
                <td>LKR ${item.price.toFixed(2)}</td>
                <td>LKR ${item.total.toFixed(2)}</td>
            </tr>`
        ).join('');
        
        const modalHtml = `
            <div class="modal fade" id="billDetailsModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Bill Details - #${bill.id}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row mb-3">
                                <div class="col-md-6">
                                    <strong>Customer:</strong> ${bill.customerName}
                                </div>
                                <div class="col-md-6">
                                    <strong>Date:</strong> ${new Date(bill.createdDate).toLocaleDateString()}
                                </div>
                            </div>
                            <table class="table">
                                <thead>
                                    <tr>
                                        <th>Item</th>
                                        <th>Quantity</th>
                                        <th>Price</th>
                                        <th>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${itemsHtml}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <th colspan="3">Total Amount:</th>
                                        <th>LKR ${parseFloat(bill.totalAmount).toFixed(2)}</th>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Remove existing modal if any
        const existingModal = document.getElementById('billDetailsModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Add new modal
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        const modal = new bootstrap.Modal(document.getElementById('billDetailsModal'));
        modal.show();
        
        // Clean up when modal is hidden
        document.getElementById('billDetailsModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }
}

// Utility functions
function showAlert(message, type) {
    const alertHtml = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    // Remove existing alerts
    document.querySelectorAll('.alert').forEach(alert => alert.remove());
    
    // Add new alert
    document.querySelector('.container').insertAdjacentHTML('afterbegin', alertHtml);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        document.querySelectorAll('.alert').forEach(alert => alert.remove());
    }, 5000);
}

// Initialize bill modal when opened
document.getElementById('billModal').addEventListener('show.bs.modal', function() {
    // Clear previous items
    document.getElementById('billItems').innerHTML = '';
    document.getElementById('billTotal').textContent = '0.00';
    
    // Add first item row
    addBillItem();
});

async function deleteBill(id) {
    if (confirm('Are you sure you want to delete this bill?')) {
        try {
            const response = await fetch(`bills?id=${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                bills = bills.filter(b => b.id !== id);
                displayBills();
                showAlert('Bill deleted successfully!', 'success');
                loadDashboard();
            } else {
                throw new Error('Failed to delete bill');
            }
        } catch (error) {
            console.error('Error deleting bill:', error);
            showAlert('Failed to delete bill', 'danger');
        }
    }
}
