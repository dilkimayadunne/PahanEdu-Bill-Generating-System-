 // Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    loadDashboard();
});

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
