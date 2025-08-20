// Enhanced Bills JavaScript with inline customer creation and live preview
let bills = [];
let customers = [];
let items = [];
let billItemCounter = 0;
let currentBillId = null; // Track current bill for modal actions

document.addEventListener('DOMContentLoaded', function() {
    loadBills();
    loadCustomers();
    loadItems();
    setupEventListeners();
    updateBillPreviewDateTime();
});

function setupEventListeners() {
    // Search and filter functionality
    document.getElementById('searchInput').addEventListener('keyup', filterBills);
    document.getElementById('dateFilter').addEventListener('change', filterBills);
    
    // Modal events
    document.getElementById('billModal').addEventListener('show.bs.modal', function() {
        resetBillForm();
        updateBillPreview();
    });
}

// Data loading functions
async function loadBills() {
    try {
        notifications.showLoading('Loading bills...');
        const response = await fetch('bills');
        bills = await response.json();
        notifications.hideLoading();
        displayBills();
        updateStatistics();
    } catch (error) {
        notifications.hideLoading();
        console.error('Error loading bills:', error);
        notifications.showError('Failed to load bills. Please refresh the page.');
    }
}

async function loadCustomers() {
    try {
        const response = await fetch('customers');
        customers = await response.json();
        populateCustomerSelect();
    } catch (error) {
        console.error('Error loading customers:', error);
        notifications.showError('Failed to load customers.');
    }
}

async function loadItems() {
    try {
        const response = await fetch('items');
        items = await response.json();
    } catch (error) {
        console.error('Error loading items:', error);
        notifications.showError('Failed to load items.');
    }
}

// Display functions
function displayBills() {
    const tbody = document.getElementById('billsTable');
    
    if (!bills || bills.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    <i class="fas fa-file-invoice fa-2x mb-2"></i>
                    <p class="mb-0">No bills found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = bills.map(bill => {
        const date = new Date(bill.createdDate);
        const billItems = bill.items ? JSON.parse(bill.items) : [];
        const itemCount = billItems.length;
        
        return `
            <tr>
                <td>
                    <strong class="text-primary">#${bill.id}</strong>
                </td>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="avatar-circle me-2 bg-primary text-white">
                            <i class="fas fa-user"></i>
                        </div>
                        <div>
                            <strong>${escapeHtml(bill.customerName)}</strong>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="badge bg-secondary">${itemCount} item${itemCount !== 1 ? 's' : ''}</span>
                </td>
                <td>
                    <strong class="text-success">LKR ${parseFloat(bill.totalAmount).toFixed(2)}</strong>
                </td>
                <td>
                    <div>
                        <i class="fas fa-calendar me-1"></i>${date.toLocaleDateString()}
                    </div>
                    <small class="text-muted">
                        <i class="fas fa-clock me-1"></i>${date.toLocaleTimeString()}
                    </small>
                </td>
                <td>
                    <div class="bill-actions">
                        <button class="btn btn-sm btn-primary" onclick="viewBillDetails(${bill.id})" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-success" onclick="printBillQuick(${bill.id})" title="Print">
                            <i class="fas fa-print"></i>
                        </button>
                        <button class="btn btn-sm btn-info" onclick="downloadBillPDF(${bill.id})" title="Download PDF">
                            <i class="fas fa-download"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteBill(${bill.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function updateStatistics() {
    const totalBillsCount = bills.length;
    const today = new Date().toDateString();
    const todayBillsCount = bills.filter(bill => 
        new Date(bill.createdDate).toDateString() === today
    ).length;
    const totalRevenue = bills.reduce((sum, bill) => sum + parseFloat(bill.totalAmount), 0);
    const averageBill = totalBillsCount > 0 ? totalRevenue / totalBillsCount : 0;
    
    document.getElementById('totalBills').textContent = totalBillsCount;
    document.getElementById('todayBills').textContent = todayBillsCount;
    document.getElementById('totalRevenue').textContent = `LKR ${totalRevenue.toFixed(2)}`;
    document.getElementById('averageBill').textContent = `LKR ${averageBill.toFixed(2)}`;
}

function filterBills() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const dateFilter = document.getElementById('dateFilter').value;
    
    let filteredBills = bills.filter(bill => {
        const matchesSearch = !searchTerm || 
            bill.customerName.toLowerCase().includes(searchTerm) ||
            bill.id.toString().includes(searchTerm);
        
        let matchesDate = true;
        if (dateFilter) {
            const billDate = new Date(bill.createdDate);
            const now = new Date();
            
            switch(dateFilter) {
                case 'today':
                    matchesDate = billDate.toDateString() === now.toDateString();
                    break;
                case 'week':
                    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                    matchesDate = billDate >= weekAgo;
                    break;
                case 'month':
                    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                    matchesDate = billDate >= monthAgo;
                    break;
            }
        }
        
        return matchesSearch && matchesDate;
    });
    
    // Temporarily update bills array for display
    const originalBills = bills;
    bills = filteredBills;
    displayBills();
    bills = originalBills;
}

// Customer management functions
function populateCustomerSelect() {
    const select = document.getElementById('customerSelect');
    select.innerHTML = '<option value="">Choose existing customer...</option>';
    
    customers.forEach(customer => {
        const option = document.createElement('option');
        option.value = customer.id;
        option.textContent = `${customer.name} - ${customer.phone}`;
        option.dataset.name = customer.name;
        option.dataset.phone = customer.phone;
        option.dataset.email = customer.email || '';
        option.dataset.address = customer.address || '';
        select.appendChild(option);
    });
}

function handleCustomerSelection() {
    const select = document.getElementById('customerSelect');
    const selectedOption = select.selectedOptions[0];
    
    if (selectedOption && selectedOption.value) {
        // Hide new customer form
        document.getElementById('newCustomerForm').style.display = 'none';
        
        // Update preview
        updateBillPreview();
    }
}

function toggleNewCustomerForm() {
    const form = document.getElementById('newCustomerForm');
    const select = document.getElementById('customerSelect');
    
    if (form.style.display === 'none') {
        form.style.display = 'block';
        select.value = '';
        document.getElementById('newCustomerName').focus();
    } else {
        form.style.display = 'none';
    }
}

function cancelNewCustomer() {
    document.getElementById('newCustomerForm').style.display = 'none';
    clearNewCustomerForm();
}

function clearNewCustomerForm() {
    document.getElementById('newCustomerName').value = '';
    document.getElementById('newCustomerPhone').value = '';
    document.getElementById('newCustomerEmail').value = '';
    document.getElementById('newCustomerAddress').value = '';
}

async function quickAddCustomer() {
    const name = document.getElementById('newCustomerName').value.trim();
    const phone = document.getElementById('newCustomerPhone').value.trim();
    const email = document.getElementById('newCustomerEmail').value.trim();
    const address = document.getElementById('newCustomerAddress').value.trim();
    
    if (!name || !phone) {
        notifications.showWarning('Customer name and phone are required');
        return;
    }
    
    try {
        notifications.showLoading('Adding customer...');
        
        const formData = new FormData();
        formData.append('name', name);
        formData.append('phone', phone);
        formData.append('email', email);
        formData.append('address', address);
        
        const response = await fetch('customers', {
            method: 'POST',
            body: formData
        });
        
        notifications.hideLoading();
        
        if (response.ok) {
            const newCustomer = await response.json();
            customers.push(newCustomer);
            populateCustomerSelect();
            
            // Select the new customer
            document.getElementById('customerSelect').value = newCustomer.id;
            
            // Hide form
            document.getElementById('newCustomerForm').style.display = 'none';
            clearNewCustomerForm();
            
            notifications.showSuccess(`Customer "${name}" added successfully!`);
            updateBillPreview();
        } else {
            const errorData = await response.json();
            notifications.showError(errorData.error || 'Failed to add customer');
        }
    } catch (error) {
        notifications.hideLoading();
        console.error('Error adding customer:', error);
        notifications.showError('Failed to add customer. Please try again.');
    }
}

// Bill item management functions
function addBillItem() {
    const billItems = document.getElementById('billItems');
    const noItemsMessage = document.getElementById('noItemsMessage');
    
    billItemCounter++;
    
    const itemRow = document.createElement('div');
    itemRow.className = 'bill-item-row';
    itemRow.dataset.itemId = billItemCounter;
    
    itemRow.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-2">
            <h6 class="mb-0">Item #${billItemCounter}</h6>
            <button type="button" class="btn btn-sm btn-outline-danger" onclick="removeBillItem(this)">
                <i class="fas fa-trash"></i>
            </button>
        </div>
        <div class="row">
            <div class="col-md-6">
                <label class="form-label">Select Item</label>
                <select class="form-select item-select" onchange="updateItemPrice(this)" required>
                    <option value="">Choose item...</option>
                    ${items.map(item => 
                        `<option value="${item.id}" data-price="${item.price}">${item.name} - LKR ${parseFloat(item.price).toFixed(2)}</option>`
                    ).join('')}
                </select>
            </div>
            <div class="col-md-3">
                <label class="form-label">Quantity</label>
                <input type="number" class="form-control quantity-input" placeholder="Qty" min="1" value="1" onchange="calculateRowTotal(this)" required>
            </div>
            <div class="col-md-3">
                <label class="form-label">Total</label>
                <div class="form-control-plaintext fw-bold text-success row-total">LKR 0.00</div>
            </div>
        </div>
    `;
    
    billItems.appendChild(itemRow);
    noItemsMessage.style.display = 'none';
    
    // Focus on the item select
    itemRow.querySelector('.item-select').focus();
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
    updateBillPreview();
}

function removeBillItem(button) {
    button.closest('.bill-item-row').remove();
    
    // Show no items message if no items left
    const billItems = document.getElementById('billItems');
    const noItemsMessage = document.getElementById('noItemsMessage');
    
    if (billItems.children.length === 0) {
        noItemsMessage.style.display = 'block';
    }
    
    calculateBillTotal();
    updateBillPreview();
}

function calculateBillTotal() {
    const rowTotals = document.querySelectorAll('.row-total');
    let subtotal = 0;
    
    rowTotals.forEach(rowTotal => {
        const amount = parseFloat(rowTotal.textContent.replace('LKR ', ''));
        subtotal += amount;
    });
    
    const discountPercent = parseFloat(document.getElementById('discountPercent').value || 0);
    const taxPercent = parseFloat(document.getElementById('taxPercent').value || 0);
    
    const discountAmount = (subtotal * discountPercent) / 100;
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = (taxableAmount * taxPercent) / 100;
    const total = taxableAmount + taxAmount;
    
    document.getElementById('billSubtotal').textContent = subtotal.toFixed(2);
    document.getElementById('billTotal').textContent = total.toFixed(2);
    
    updateBillPreview();
}

// Bill preview functions
function updateBillPreviewDateTime() {
    const now = new Date();
    document.getElementById('previewBillDate').textContent = now.toLocaleDateString();
    document.getElementById('previewBillTime').textContent = now.toLocaleTimeString();
}

function updateBillPreview() {
    // Update customer info
    const customerSelect = document.getElementById('customerSelect');
    const selectedOption = customerSelect.selectedOptions[0];
    
    if (selectedOption && selectedOption.value) {
        document.getElementById('previewCustomerName').textContent = selectedOption.dataset.name;
        const details = [];
        if (selectedOption.dataset.phone) details.push(`📞 ${selectedOption.dataset.phone}`);
        if (selectedOption.dataset.email) details.push(`📧 ${selectedOption.dataset.email}`);
        if (selectedOption.dataset.address) details.push(`📍 ${selectedOption.dataset.address}`);
        document.getElementById('previewCustomerDetails').innerHTML = details.join('<br>');
    } else {
        document.getElementById('previewCustomerName').textContent = 'Customer Name';
        document.getElementById('previewCustomerDetails').textContent = 'Customer Details';
    }
    
    // Update items table
    const previewTable = document.getElementById('previewItemsTable');
    const billItems = document.querySelectorAll('.bill-item-row');
    
    if (billItems.length === 0) {
        previewTable.innerHTML = '<tr><td colspan="4" class="text-center text-muted">No items added</td></tr>';
    } else {
        previewTable.innerHTML = Array.from(billItems).map(row => {
            const select = row.querySelector('.item-select');
            const quantity = row.querySelector('.quantity-input').value || 0;
            const price = parseFloat(select.selectedOptions[0]?.dataset.price || 0);
            const total = price * quantity;
            const itemName = select.selectedOptions[0]?.text.split(' - LKR')[0] || 'Item';
            
            return `
                <tr>
                    <td>${itemName}</td>
                    <td class="text-center">${quantity}</td>
                    <td class="text-end">LKR ${price.toFixed(2)}</td>
                    <td class="text-end">LKR ${total.toFixed(2)}</td>
                </tr>
            `;
        }).join('');
    }
    
    // Update totals
    const subtotal = parseFloat(document.getElementById('billSubtotal').textContent || 0);
    const discountPercent = parseFloat(document.getElementById('discountPercent').value || 0);
    const taxPercent = parseFloat(document.getElementById('taxPercent').value || 0);
    
    const discountAmount = (subtotal * discountPercent) / 100;
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = (taxableAmount * taxPercent) / 100;
    const total = taxableAmount + taxAmount;
    
    document.getElementById('previewSubtotal').textContent = subtotal.toFixed(2);
    
    // Show/hide discount and tax rows
    const discountRow = document.getElementById('previewDiscountRow');
    const taxRow = document.getElementById('previewTaxRow');
    
    if (discountPercent > 0) {
        discountRow.style.display = 'flex';
        document.getElementById('previewDiscount').textContent = discountAmount.toFixed(2);
    } else {
        discountRow.style.display = 'none';
    }
    
    if (taxPercent > 0) {
        taxRow.style.display = 'flex';
        document.getElementById('previewTax').textContent = taxAmount.toFixed(2);
    } else {
        taxRow.style.display = 'none';
    }
    
    document.getElementById('previewTotal').textContent = total.toFixed(2);
}

function resetBillForm() {
    document.getElementById('billForm').reset();
    document.getElementById('customerSelect').value = '';
    document.getElementById('newCustomerForm').style.display = 'none';
    document.getElementById('billItems').innerHTML = '';
    document.getElementById('noItemsMessage').style.display = 'block';
    document.getElementById('discountPercent').value = 0;
    document.getElementById('taxPercent').value = 0;
    document.getElementById('billSubtotal').textContent = '0.00';
    document.getElementById('billTotal').textContent = '0.00';
    
    billItemCounter = 0;
    clearNewCustomerForm();
    updateBillPreviewDateTime();
    updateBillPreview();
}

// Bill saving function
async function saveBill() {
    const customerSelect = document.getElementById('customerSelect');
    const billItems = document.querySelectorAll('.bill-item-row');
    
    if (!customerSelect.value) {
        notifications.showWarning('Please select a customer before creating the bill');
        customerSelect.focus();
        return;
    }
    
    if (billItems.length === 0) {
        notifications.showWarning('Please add at least one item to the bill');
        return;
    }
    
    // Validate all items are properly filled
    let isValid = true;
    const items = [];
    
    billItems.forEach(row => {
        const select = row.querySelector('.item-select');
        const quantityInput = row.querySelector('.quantity-input');
        
        if (!select.value || !quantityInput.value || quantityInput.value <= 0) {
            isValid = false;
            return;
        }
        
        const selectedOption = select.selectedOptions[0];
        items.push({
            itemId: select.value,
            itemName: selectedOption.text.split(' - LKR')[0],
            quantity: parseInt(quantityInput.value),
            price: parseFloat(selectedOption.dataset.price),
            total: parseFloat(selectedOption.dataset.price) * parseInt(quantityInput.value)
        });
    });
    
    if (!isValid) {
        notifications.showWarning('Please complete all item details before creating the bill');
        return;
    }
    
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const discountPercent = parseFloat(document.getElementById('discountPercent').value || 0);
    const taxPercent = parseFloat(document.getElementById('taxPercent').value || 0);
    
    const discountAmount = (subtotal * discountPercent) / 100;
    const taxableAmount = subtotal - discountAmount;
    const taxAmount = (taxableAmount * taxPercent) / 100;
    const totalAmount = taxableAmount + taxAmount;
    
    const selectedOption = customerSelect.selectedOptions[0];
    const customerName = selectedOption.dataset.name;
    
    const formData = new FormData();
    formData.append('customerId', customerSelect.value);
    formData.append('customerName', customerName);
    formData.append('subtotal', subtotal.toFixed(2));
    formData.append('discountPercent', discountPercent);
    formData.append('discountAmount', discountAmount.toFixed(2));
    formData.append('taxPercent', taxPercent);
    formData.append('taxAmount', taxAmount.toFixed(2));
    formData.append('totalAmount', totalAmount.toFixed(2));
    formData.append('items', JSON.stringify(items));
    
    try {
        notifications.showLoading('Creating bill...');
        
        const response = await fetch('bills', {
            method: 'POST',
            body: formData
        });
        
        notifications.hideLoading();
        
        if (response.ok) {
            const newBill = await response.json();
            bills.unshift(newBill);
            displayBills();
            updateStatistics();
            
            // Hide modal
            bootstrap.Modal.getInstance(document.getElementById('billModal')).hide();
            
            notifications.showSuccess(`Bill #${newBill.id} created successfully! Total: LKR ${totalAmount.toFixed(2)}`);
            
            // Ask if user wants to print
            setTimeout(() => {
                notifications.showConfirmation(
                    'Print Bill',
                    'Would you like to print the bill now?',
                    'Yes, Print',
                    'No'
                ).then(confirmed => {
                    if (confirmed) {
                        viewBillDetails(newBill.id, true);
                    }
                });
            }, 1500);
            
        } else {
            const errorData = await response.json();
            notifications.showError(errorData.error || 'Failed to create bill');
        }
    } catch (error) {
        notifications.hideLoading();
        console.error('Error creating bill:', error);
        notifications.showError('Network error occurred while creating bill');
    }
}

// Bill viewing and printing functions
function viewBillDetails(billId, autoPrint = false) {
    const bill = bills.find(b => b.id === billId);
    if (!bill) {
        notifications.showError('Bill not found');
        return;
    }
    
    // Set current bill ID for modal actions
    currentBillId = billId;
    
    const billItems = JSON.parse(bill.items || '[]');
    const date = new Date(bill.createdDate);
    
    // Calculate discount and tax if available
    const subtotal = parseFloat(bill.subtotal || bill.totalAmount);
    const discountAmount = parseFloat(bill.discountAmount || 0);
    const taxAmount = parseFloat(bill.taxAmount || 0);
    
    const billDetailsHtml = `
        <div class="bill-preview" id="printableBill">
            <div class="bill-header">
                <h3 class="text-primary">Pahana Education</h3>
                <p class="mb-1">Educational Services & Billing</p>
                <p class="mb-0">📞 +94 11 234 5678 | 📧 info@pahanaedu.com</p>
                <hr>
            </div>
            
            <div class="bill-details mb-4">
                <div class="row">
                    <div class="col-6">
                        <strong>Bill To:</strong><br>
                        <strong>${escapeHtml(bill.customerName)}</strong><br>
                        <small class="text-muted">Customer ID: ${bill.customerId}</small>
                    </div>
                    <div class="col-6 text-end">
                        <strong>Bill #:</strong> ${bill.id}<br>
                        <strong>Date:</strong> ${date.toLocaleDateString()}<br>
                        <strong>Time:</strong> ${date.toLocaleTimeString()}<br>
                        <small class="text-muted">Status: Paid</small>
                    </div>
                </div>
            </div>
            
            <table class="table table-sm bill-items-table">
                <thead class="table-light">
                    <tr>
                        <th>Item Description</th>
                        <th class="text-center">Quantity</th>
                        <th class="text-end">Unit Price</th>
                        <th class="text-end">Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${billItems.map((item, index) => `
                        <tr>
                            <td>
                                <strong>${escapeHtml(item.itemName)}</strong><br>
                                <small class="text-muted">Item #${item.itemId}</small>
                            </td>
                            <td class="text-center">${item.quantity}</td>
                            <td class="text-end">LKR ${item.price.toFixed(2)}</td>
                            <td class="text-end">LKR ${item.total.toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            
            <div class="bill-total">
                <div class="row">
                    <div class="col-6"></div>
                    <div class="col-6">
                        <div class="d-flex justify-content-between">
                            <span>Subtotal:</span>
                            <span>LKR ${subtotal.toFixed(2)}</span>
                        </div>
                        ${discountAmount > 0 ? `
                            <div class="d-flex justify-content-between">
                                <span>Discount:</span>
                                <span class="text-danger">- LKR ${discountAmount.toFixed(2)}</span>
                            </div>
                        ` : ''}
                        ${taxAmount > 0 ? `
                            <div class="d-flex justify-content-between">
                                <span>Tax:</span>
                                <span>+ LKR ${taxAmount.toFixed(2)}</span>
                            </div>
                        ` : ''}
                        <hr>
                        <div class="d-flex justify-content-between h5">
                            <strong>Total Amount:</strong>
                            <strong class="text-primary">LKR ${parseFloat(bill.totalAmount).toFixed(2)}</strong>
                        </div>
                    </div>
                </div>
                
                <div class="text-center mt-4">
                    <p class="mb-1"><strong>Thank you for choosing Pahana Education!</strong></p>
                    <small class="text-muted">For any queries, please contact us at info@pahanaedu.com</small>
                </div>
                
                <div class="text-center mt-3">
                    <small class="text-muted">
                        This is a computer-generated bill. No signature required.<br>
                        Generated on ${new Date().toLocaleString()}
                    </small>
                </div>
            </div>
        </div>
    `;
    
    // Update modal content
    document.getElementById('billDetailsContent').innerHTML = billDetailsHtml;
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('billDetailsModal'));
    modal.show();
    
    // Auto print if requested
    if (autoPrint) {
        setTimeout(() => {
            printBill();
        }, 500);
    }
}

function printBill() {
    window.print();
}

function printBillQuick(billId) {
    viewBillDetails(billId, true);
}

// Create temporary bill element for PDF generation when modal is not available
function createTemporaryBillElement(bill) {
    const billItems = JSON.parse(bill.items || '[]');
    const date = new Date(bill.createdDate);
    
    // Calculate totals
    let subtotal = 0;
    billItems.forEach(item => {
        subtotal += item.quantity * item.price;
    });
    
    const discount = bill.discount || 0;
    const tax = bill.tax || 0;
    const discountAmount = (subtotal * discount / 100);
    const subtotalAfterDiscount = subtotal - discountAmount;
    const taxAmount = (subtotalAfterDiscount * tax / 100);
    const total = subtotalAfterDiscount + taxAmount;
    
    // Create temporary element
    const tempElement = document.createElement('div');
    tempElement.id = 'tempBillElement';
    tempElement.style.position = 'absolute';
    tempElement.style.left = '-9999px';
    tempElement.style.top = '-9999px';
    tempElement.style.width = '800px';
    tempElement.style.backgroundColor = '#ffffff';
    tempElement.style.padding = '30px';
    tempElement.style.fontFamily = 'Arial, sans-serif';
    
    tempElement.innerHTML = `
        <div class="bill-header text-center mb-4">
            <h1 class="text-primary mb-1">Pahana Education</h1>
            <h2 class="text-dark mb-3">INVOICE</h2>
            <div class="row">
                <div class="col-6 text-start">
                    <p class="mb-1"><strong>Invoice #:</strong> ${bill.id}</p>
                    <p class="mb-1"><strong>Date:</strong> ${date.toLocaleDateString()}</p>
                </div>
                <div class="col-6 text-end">
                    <p class="mb-1"><strong>Status:</strong> <span class="badge bg-success">Paid</span></p>
                </div>
            </div>
        </div>

        <div class="customer-info mb-4">
            <h5 class="text-primary">Bill To:</h5>
            <p class="mb-1"><strong>${bill.customerName}</strong></p>
            <p class="mb-1">${bill.customerAddress || 'Address not provided'}</p>
            <p class="mb-1">Phone: ${bill.customerPhone || 'Phone not provided'}</p>
        </div>

        <div class="bill-items mb-4">
            <table class="table table-bordered">
                <thead class="table-light">
                    <tr>
                        <th>Item</th>
                        <th>Quantity</th>
                        <th>Unit Price (LKR)</th>
                        <th>Total (LKR)</th>
                    </tr>
                </thead>
                <tbody>
                    ${billItems.map(item => `
                        <tr>
                            <td>${item.name}</td>
                            <td>${item.quantity}</td>
                            <td>LKR ${parseFloat(item.price).toFixed(2)}</td>
                            <td>LKR ${(item.quantity * item.price).toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>

        <div class="bill-summary">
            <div class="row">
                <div class="col-md-6"></div>
                <div class="col-md-6">
                    <table class="table table-sm">
                        <tr>
                            <td><strong>Subtotal:</strong></td>
                            <td class="text-end"><strong>LKR ${subtotal.toFixed(2)}</strong></td>
                        </tr>
                        ${discount > 0 ? `
                        <tr>
                            <td>Discount (${discount}%):</td>
                            <td class="text-end">-LKR ${discountAmount.toFixed(2)}</td>
                        </tr>` : ''}
                        ${tax > 0 ? `
                        <tr>
                            <td>Tax (${tax}%):</td>
                            <td class="text-end">LKR ${taxAmount.toFixed(2)}</td>
                        </tr>` : ''}
                        <tr class="table-primary">
                            <td><strong>Total:</strong></td>
                            <td class="text-end"><strong>LKR ${total.toFixed(2)}</strong></td>
                        </tr>
                    </table>
                </div>
            </div>
        </div>
    `;
    
    // Add to body (hidden)
    document.body.appendChild(tempElement);
    
    return tempElement;
}

async function downloadBillPDF(billId) {
    const bill = bills.find(b => b.id === billId);
    if (!bill) {
        notifications.showError('Bill not found');
        return;
    }
    
    try {
        notifications.showLoading('Generating PDF...');
        
        // Determine which element to capture based on context
        let elementToCapture = null;
        
        // Check if we're in modal context (billDetailsContent exists and is visible)
        const modalElement = document.getElementById('billDetailsContent');
        if (modalElement && modalElement.offsetParent !== null && modalElement.innerHTML.trim()) {
            elementToCapture = modalElement;
        } else {
            // Create a temporary element with the bill content for PDF generation
            elementToCapture = createTemporaryBillElement(bill);
        }
            
        if (!elementToCapture) {
            notifications.hideLoading();
            notifications.showError('Cannot find bill content to generate PDF');
            return;
        }
        
        // Ensure the element is visible and properly rendered
        const originalDisplay = elementToCapture.style.display;
        elementToCapture.style.display = 'block';
        
        // Wait a moment for rendering
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Use html2canvas with better configuration
        const canvas = await html2canvas(elementToCapture, {
            scale: 1.5,
            useCORS: true,
            allowTaint: false,
            backgroundColor: '#ffffff',
            logging: false,
            letterRendering: true,
            imageTimeout: 15000,
            removeContainer: true,
            foreignObjectRendering: false,
            width: elementToCapture.scrollWidth,
            height: elementToCapture.scrollHeight
        });
        
        // Restore original display
        elementToCapture.style.display = originalDisplay;
        
        // Validate canvas
        if (!canvas || canvas.width === 0 || canvas.height === 0) {
            throw new Error('Failed to generate canvas from element');
        }
        
        // Generate high-quality image data
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        
        // Validate image data
        if (!imgData || imgData === 'data:,' || imgData.length < 100) {
            throw new Error('Generated image data is invalid');
        }
        
        // Create PDF using jsPDF
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        // Calculate dimensions
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = pdfWidth - 20; // 10mm margin on each side
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        let heightLeft = imgHeight;
        let position = 10; // 10mm top margin
        
        // Add first page
        pdf.addImage(imgData, 'JPEG', 10, position, imgWidth, imgHeight);
        heightLeft -= (pdfHeight - 20); // Account for margins
        
        // Add additional pages if needed
        while (heightLeft > 0) {
            position = heightLeft - imgHeight + 10; // Add top margin
            pdf.addPage();
            pdf.addImage(imgData, 'JPEG', 10, position, imgWidth, imgHeight);
            heightLeft -= (pdfHeight - 20);
        }
        
        // Generate filename
        const customerName = bill.customerName.replace(/[^a-zA-Z0-9]/g, '_');
        const date = new Date().toISOString().split('T')[0];
        const fileName = `Bill_${bill.id}_${customerName}_${date}.pdf`;
        
        // Save PDF
        pdf.save(fileName);
        
        // Clean up temporary element if created
        if (elementToCapture && elementToCapture.id === 'tempBillElement') {
            document.body.removeChild(elementToCapture);
        }
        
        notifications.hideLoading();
        notifications.showSuccess('PDF downloaded successfully!');
        
    } catch (error) {
        // Clean up temporary element if created
        if (elementToCapture && elementToCapture.id === 'tempBillElement') {
            document.body.removeChild(elementToCapture);
        }
        
        notifications.hideLoading();
        console.error('Error generating PDF:', error);
        
        // Provide more specific error messages
        let errorMessage = 'Failed to generate PDF. ';
        if (error.message.includes('canvas')) {
            errorMessage += 'Unable to capture bill content.';
        } else if (error.message.includes('image')) {
            errorMessage += 'Image generation failed.';
        } else if (error.message.includes('PNG') || error.message.includes('JPEG')) {
            errorMessage += 'Image format error.';
        } else {
            errorMessage += 'Please try again.';
        }
        
        notifications.showError(errorMessage);
        
        // Fallback: try simple PDF generation
        notifications.showConfirmation(
            'PDF Generation Failed',
            'The advanced PDF generation failed. Would you like to try a simpler PDF format instead?',
            'Yes, Try Simple PDF',
            'Cancel'
        ).then(confirmed => {
            if (confirmed) {
                downloadBillPDFSimple(billId);
            }
        });
    }
}

// Alternative PDF generation using jsPDF text methods (more reliable)
async function downloadBillPDFSimple(billId) {
    const bill = bills.find(b => b.id === billId);
    if (!bill) {
        notifications.showError('Bill not found');
        return;
    }
    
    try {
        notifications.showLoading('Generating PDF...');
        
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        // Page dimensions
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 20;
        const contentWidth = pageWidth - (margin * 2);
        
        let yPosition = margin;
        
        // Header
        pdf.setFontSize(24);
        pdf.setFont(undefined, 'bold');
        pdf.setTextColor(0, 123, 255); // Bootstrap primary color
        pdf.text('Pahana Education', margin, yPosition);
        
        yPosition += 8;
        pdf.setFontSize(12);
        pdf.setFont(undefined, 'normal');
        pdf.setTextColor(100, 100, 100);
        pdf.text('Educational Services & Billing', margin, yPosition);
        
        yPosition += 5;
        pdf.text('Phone: +94 11 234 5678 | Email: info@pahanaedu.com', margin, yPosition);
        
        yPosition += 15;
        
        // Horizontal line
        pdf.setLineWidth(0.5);
        pdf.setDrawColor(0, 123, 255);
        pdf.line(margin, yPosition, pageWidth - margin, yPosition);
        
        yPosition += 15;
        
        // Bill details
        pdf.setFontSize(14);
        pdf.setFont(undefined, 'bold');
        pdf.setTextColor(0, 0, 0);
        
        const billDate = new Date(bill.createdDate);
        
        // Left side - Customer info
        pdf.text('Bill To:', margin, yPosition);
        yPosition += 7;
        pdf.setFont(undefined, 'normal');
        pdf.text(bill.customerName, margin, yPosition);
        yPosition += 5;
        pdf.setFontSize(10);
        pdf.setTextColor(100, 100, 100);
        pdf.text(`Customer ID: ${bill.customerId}`, margin, yPosition);
        
        // Right side - Bill info
        pdf.setFontSize(12);
        pdf.setTextColor(0, 0, 0);
        pdf.setFont(undefined, 'bold');
        const rightX = pageWidth - margin - 60;
        pdf.text(`Bill #: ${bill.id}`, rightX, yPosition - 12);
        pdf.text(`Date: ${billDate.toLocaleDateString()}`, rightX, yPosition - 5);
        pdf.text(`Time: ${billDate.toLocaleTimeString()}`, rightX, yPosition + 2);
        
        yPosition += 20;
        
        // Items table header
        pdf.setFontSize(12);
        pdf.setFont(undefined, 'bold');
        pdf.setFillColor(248, 249, 250); // Light gray background
        pdf.rect(margin, yPosition - 5, contentWidth, 10, 'F');
        
        pdf.text('Item Description', margin + 2, yPosition);
        pdf.text('Qty', margin + contentWidth * 0.6, yPosition);
        pdf.text('Price', margin + contentWidth * 0.75, yPosition);
        pdf.text('Total', margin + contentWidth * 0.9, yPosition);
        
        yPosition += 12;
        
        // Items
        const billItems = JSON.parse(bill.items || '[]');
        pdf.setFont(undefined, 'normal');
        
        billItems.forEach((item, index) => {
            if (yPosition > pageHeight - 40) {
                pdf.addPage();
                yPosition = margin;
            }
            
            pdf.text(item.itemName, margin + 2, yPosition);
            pdf.text(item.quantity.toString(), margin + contentWidth * 0.6, yPosition);
            pdf.text(`LKR ${item.price.toFixed(2)}`, margin + contentWidth * 0.75, yPosition);
            pdf.text(`LKR ${item.total.toFixed(2)}`, margin + contentWidth * 0.9, yPosition);
            
            yPosition += 7;
        });
        
        yPosition += 10;
        
        // Totals
        const subtotal = parseFloat(bill.subtotal || bill.totalAmount);
        const discountAmount = parseFloat(bill.discountAmount || 0);
        const taxAmount = parseFloat(bill.taxAmount || 0);
        
        pdf.setLineWidth(0.2);
        pdf.line(margin + contentWidth * 0.6, yPosition, pageWidth - margin, yPosition);
        yPosition += 8;
        
        pdf.text('Subtotal:', margin + contentWidth * 0.7, yPosition);
        pdf.text(`LKR ${subtotal.toFixed(2)}`, margin + contentWidth * 0.9, yPosition);
        yPosition += 6;
        
        if (discountAmount > 0) {
            pdf.setTextColor(220, 53, 69); // Red color for discount
            pdf.text('Discount:', margin + contentWidth * 0.7, yPosition);
            pdf.text(`-LKR ${discountAmount.toFixed(2)}`, margin + contentWidth * 0.9, yPosition);
            yPosition += 6;
            pdf.setTextColor(0, 0, 0);
        }
        
        if (taxAmount > 0) {
            pdf.text('Tax:', margin + contentWidth * 0.7, yPosition);
            pdf.text(`+LKR ${taxAmount.toFixed(2)}`, margin + contentWidth * 0.9, yPosition);
            yPosition += 6;
        }
        
        // Final total
        pdf.setLineWidth(0.5);
        pdf.line(margin + contentWidth * 0.6, yPosition, pageWidth - margin, yPosition);
        yPosition += 8;
        
        pdf.setFontSize(14);
        pdf.setFont(undefined, 'bold');
        pdf.setTextColor(0, 123, 255);
        pdf.text('Total Amount:', margin + contentWidth * 0.7, yPosition);
        pdf.text(`LKR ${parseFloat(bill.totalAmount).toFixed(2)}`, margin + contentWidth * 0.9, yPosition);
        
        yPosition += 20;
        
        // Footer
        pdf.setFontSize(10);
        pdf.setFont(undefined, 'normal');
        pdf.setTextColor(100, 100, 100);
        const footerY = pageHeight - 30;
        pdf.text('Thank you for choosing Pahana Education!', pageWidth / 2, footerY, { align: 'center' });
        pdf.text('For any queries, please contact us at info@pahanaedu.com', pageWidth / 2, footerY + 5, { align: 'center' });
        pdf.text(`Generated on ${new Date().toLocaleString()}`, pageWidth / 2, footerY + 15, { align: 'center' });
        
        // Generate filename and save
        const customerName = bill.customerName.replace(/[^a-zA-Z0-9]/g, '_');
        const date = new Date().toISOString().split('T')[0];
        const fileName = `Bill_${bill.id}_${customerName}_${date}.pdf`;
        
        pdf.save(fileName);
        
        notifications.hideLoading();
        notifications.showSuccess('PDF downloaded successfully!');
        
    } catch (error) {
        notifications.hideLoading();
        console.error('Error generating simple PDF:', error);
        notifications.showError('Failed to generate PDF. Please try printing instead.');
    }
}

async function deleteBill(id) {
    const bill = bills.find(b => b.id === id);
    const billInfo = bill ? `Bill #${bill.id} for ${bill.customerName}` : 'this bill';
    
    const confirmed = await notifications.showConfirmation(
        'Delete Bill',
        `Are you sure you want to delete ${billInfo}? This action cannot be undone.`,
        'Yes, Delete',
        'Cancel'
    );
    
    if (confirmed) {
        try {
            notifications.showLoading('Deleting bill...');
            
            const response = await fetch(`bills?id=${id}`, {
                method: 'DELETE'
            });
            
            notifications.hideLoading();
            
            if (response.ok) {
                bills = bills.filter(b => b.id !== id);
                displayBills();
                updateStatistics();
                notifications.showSuccess(`${billInfo} has been deleted successfully!`);
            } else {
                const errorData = await response.json();
                notifications.showError(errorData.error || 'Failed to delete bill');
            }
        } catch (error) {
            notifications.hideLoading();
            console.error('Error deleting bill:', error);
            notifications.showError('Network error occurred while deleting bill');
        }
    }
}

// Wrapper functions for modal PDF downloads (use current bill ID)
async function downloadBillPDFFromModal() {
    if (currentBillId) {
        // Wait a moment for modal content to be fully rendered
        await new Promise(resolve => setTimeout(resolve, 200));
        downloadBillPDF(currentBillId);
    } else {
        notifications.showError('No bill selected');
    }
}

async function downloadBillPDFSimpleFromModal() {
    if (currentBillId) {
        // Wait a moment for modal content to be fully rendered
        await new Promise(resolve => setTimeout(resolve, 200));
        downloadBillPDFSimple(currentBillId);
    } else {
        notifications.showError('No bill selected');
    }
}

// Utility functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
