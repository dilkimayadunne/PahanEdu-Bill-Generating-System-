<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ page import="com.pahanaedu.model.User" %>
<%
    User currentUser = (User) request.getAttribute("currentUser");
    if (currentUser == null) {
        response.sendRedirect("login.jsp");
        return;
    }
%>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Billing Management - Pahana Education</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
    <link href="css/style.css" rel="stylesheet">
    <style>
        .bill-preview {
            background: #fff;
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 20px;
            margin-top: 20px;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        .bill-header {
            text-align: center;
            border-bottom: 2px solid #007bff;
            padding-bottom: 15px;
            margin-bottom: 20px;
        }
        .bill-details {
            margin-bottom: 20px;
        }
        .bill-items-table {
            margin-bottom: 20px;
        }
        .bill-total {
            text-align: right;
            font-size: 1.2em;
            font-weight: bold;
            border-top: 2px solid #007bff;
            padding-top: 10px;
        }
        .customer-quick-add {
            background: #f8f9fa;
            border: 1px dashed #007bff;
            border-radius: 8px;
            padding: 15px;
            margin-top: 10px;
        }
        .bill-item-row {
            margin-bottom: 15px;
            padding: 15px;
            border: 1px solid #e9ecef;
            border-radius: 8px;
            background: #f8f9fa;
        }
        .stats-card {
            transition: transform 0.2s ease-in-out;
        }
        .stats-card:hover {
            transform: translateY(-5px);
        }
        .bill-actions {
            display: flex;
            gap: 5px;
        }
        @media print {
            .no-print { display: none !important; }
            .bill-preview { box-shadow: none; border: none; }
        }
    </style>
</head>
<body>
    <%@ include file="jsp/navigation.jsp" %>

    <!-- Bills Content -->
    <div class="container-fluid mt-4">
        <div class="container" style="max-width: 1400px;">
            <!-- Page Header -->
            <div class="row mb-4">
                <div class="col-12">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h2 class="mb-1"><i class="fas fa-file-invoice me-2"></i>Bills Management</h2>
                            <p class="text-muted mb-0">Manage customer bills and generate invoices</p>
                        </div>
                        <button class="btn btn-primary btn-lg" data-bs-toggle="modal" data-bs-target="#billModal">
                            <i class="fas fa-plus me-2"></i>Create New Bill
                        </button>
                    </div>
                </div>
            </div>
            
            <!-- Statistics Cards -->
            <div class="row g-4 mb-4">
            <div class="col-md-3">
                <div class="card stats-card text-white bg-primary">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <div>
                                <h4 class="card-title" id="totalBills">0</h4>
                                <p class="card-text">Total Bills</p>
                            </div>
                            <div class="align-self-center">
                                <i class="fas fa-file-invoice fa-2x"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stats-card text-white bg-success">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <div>
                                <h4 class="card-title" id="todayBills">0</h4>
                                <p class="card-text">Today's Bills</p>
                            </div>
                            <div class="align-self-center">
                                <i class="fas fa-calendar-day fa-2x"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stats-card text-white bg-info">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <div>
                                <h4 class="card-title" id="totalRevenue">LKR 0</h4>
                                <p class="card-text">Total Revenue</p>
                            </div>
                            <div class="align-self-center">
                                <i class="fas fa-rupee-sign fa-2x"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-3">
                <div class="card stats-card text-white bg-warning">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <div>
                                <h4 class="card-title" id="averageBill">LKR 0</h4>
                                <p class="card-text">Average Bill</p>
                            </div>
                            <div class="align-self-center">
                                <i class="fas fa-chart-line fa-2x"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Bills Table -->
        <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
                <h5 class="mb-0"><i class="fas fa-list me-2"></i>Recent Bills</h5>
                <div class="d-flex gap-2">
                    <input type="text" class="form-control form-control-sm" id="searchInput" placeholder="Search bills..." style="width: 200px;">
                    <select class="form-select form-select-sm" id="dateFilter" style="width: 150px;">
                        <option value="">All Time</option>
                        <option value="today">Today</option>
                        <option value="week">This Week</option>
                        <option value="month">This Month</option>
                    </select>
                </div>
            </div>
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead class="table-light">
                            <tr>
                                <th>Bill #</th>
                                <th>Customer</th>
                                <th>Items</th>
                                <th>Total Amount</th>
                                <th>Date & Time</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="billsTable">
                            <tr>
                                <td colspan="6" class="text-center">
                                    <div class="spinner-border text-primary" role="status">
                                        <span class="visually-hidden">Loading...</span>
                                    </div>
                                    <p class="mt-2 mb-0">Loading bills...</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- Enhanced Bill Creation Modal -->
    <div class="modal fade" id="billModal" tabindex="-1" data-bs-backdrop="static">
        <div class="modal-dialog modal-xl">
            <div class="modal-content">
                <div class="modal-header bg-primary text-white">
                    <h5 class="modal-title"><i class="fas fa-file-invoice me-2"></i>Create New Bill</h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <!-- Left Side - Bill Creation Form -->
                        <div class="col-lg-6">
                            <form id="billForm">
                                <!-- Customer Selection/Creation -->
                                <div class="card mb-3">
                                    <div class="card-header">
                                        <h6 class="mb-0"><i class="fas fa-user me-2"></i>Customer Information</h6>
                                    </div>
                                    <div class="card-body">
                                        <div class="mb-3">
                                            <label for="customerSelect" class="form-label">Select Customer</label>
                                            <div class="input-group">
                                                <select class="form-select" id="customerSelect" onchange="handleCustomerSelection()">
                                                    <option value="">Choose existing customer...</option>
                                                </select>
                                                <button type="button" class="btn btn-outline-primary" onclick="toggleNewCustomerForm()">
                                                    <i class="fas fa-plus"></i> New
                                                </button>
                                            </div>
                                        </div>
                                        
                                        <!-- Quick Add New Customer Form -->
                                        <div id="newCustomerForm" class="customer-quick-add" style="display: none;">
                                            <h6 class="text-primary mb-3"><i class="fas fa-user-plus me-2"></i>Add New Customer</h6>
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <div class="mb-3">
                                                        <label for="newCustomerName" class="form-label">Full Name *</label>
                                                        <input type="text" class="form-control" id="newCustomerName" placeholder="Enter customer name">
                                                    </div>
                                                </div>
                                                <div class="col-md-6">
                                                    <div class="mb-3">
                                                        <label for="newCustomerPhone" class="form-label">Phone *</label>
                                                        <input type="text" class="form-control" id="newCustomerPhone" placeholder="Enter phone number">
                                                    </div>
                                                </div>
                                            </div>
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <div class="mb-3">
                                                        <label for="newCustomerEmail" class="form-label">Email</label>
                                                        <input type="email" class="form-control" id="newCustomerEmail" placeholder="Enter email (optional)">
                                                    </div>
                                                </div>
                                                <div class="col-md-6">
                                                    <div class="mb-3">
                                                        <label for="newCustomerAddress" class="form-label">Address</label>
                                                        <input type="text" class="form-control" id="newCustomerAddress" placeholder="Enter address (optional)">
                                                    </div>
                                                </div>
                                            </div>
                                            <div class="d-flex gap-2">
                                                <button type="button" class="btn btn-success btn-sm" onclick="quickAddCustomer()">
                                                    <i class="fas fa-check me-1"></i>Add Customer
                                                </button>
                                                <button type="button" class="btn btn-secondary btn-sm" onclick="cancelNewCustomer()">
                                                    <i class="fas fa-times me-1"></i>Cancel
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- Bill Items -->
                                <div class="card mb-3">
                                    <div class="card-header d-flex justify-content-between align-items-center">
                                        <h6 class="mb-0"><i class="fas fa-shopping-cart me-2"></i>Bill Items</h6>
                                        <button type="button" class="btn btn-sm btn-primary" onclick="addBillItem()">
                                            <i class="fas fa-plus me-1"></i>Add Item
                                        </button>
                                    </div>
                                    <div class="card-body">
                                        <div id="billItems">
                                            <!-- Bill items will be added here -->
                                        </div>
                                        <div class="text-center mt-3" id="noItemsMessage">
                                            <p class="text-muted">
                                                <i class="fas fa-box-open fa-2x mb-2"></i><br>
                                                No items added yet. Click "Add Item" to start.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <!-- Bill Summary -->
                                <div class="card">
                                    <div class="card-header">
                                        <h6 class="mb-0"><i class="fas fa-calculator me-2"></i>Bill Summary</h6>
                                    </div>
                                    <div class="card-body">
                                        <div class="row">
                                            <div class="col-6">
                                                <div class="mb-2">
                                                    <strong>Subtotal:</strong>
                                                </div>
                                                <div class="mb-2">
                                                    <strong>Discount (%):</strong>
                                                </div>
                                                <div class="mb-2">
                                                    <strong>Tax (%):</strong>
                                                </div>
                                                <hr>
                                                <div class="h5 text-primary">
                                                    <strong>Total Amount:</strong>
                                                </div>
                                            </div>
                                            <div class="col-6 text-end">
                                                <div class="mb-2">
                                                    LKR <span id="billSubtotal">0.00</span>
                                                </div>
                                                <div class="mb-2">
                                                    <input type="number" class="form-control form-control-sm d-inline-block" 
                                                           id="discountPercent" style="width: 70px;" min="0" max="100" 
                                                           value="0" onchange="calculateBillTotal()"> %
                                                </div>
                                                <div class="mb-2">
                                                    <input type="number" class="form-control form-control-sm d-inline-block" 
                                                           id="taxPercent" style="width: 70px;" min="0" max="100" 
                                                           value="0" onchange="calculateBillTotal()"> %
                                                </div>
                                                <hr>
                                                <div class="h5 text-primary">
                                                    <strong>LKR <span id="billTotal">0.00</span></strong>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>

                        <!-- Right Side - Live Bill Preview -->
                        <div class="col-lg-6">
                            <div class="sticky-top" style="top: 20px;">
                                <h6 class="mb-3"><i class="fas fa-eye me-2"></i>Bill Preview</h6>
                                <div id="billPreview" class="bill-preview">
                                    <div class="bill-header">
                                        <h3 class="text-primary">Pahana Education</h3>
                                        <p class="mb-1">Educational Services & Billing</p>
                                        <p class="mb-0">📞 +94 11 234 5678 | 📧 info@pahanaedu.com</p>
                                    </div>
                                    
                                    <div class="bill-details">
                                        <div class="row">
                                            <div class="col-6">
                                                <strong>Bill To:</strong><br>
                                                <span id="previewCustomerName">Customer Name</span><br>
                                                <span id="previewCustomerDetails">Customer Details</span>
                                            </div>
                                            <div class="col-6 text-end">
                                                <strong>Bill #:</strong> <span id="previewBillNumber">NEW</span><br>
                                                <strong>Date:</strong> <span id="previewBillDate"></span><br>
                                                <strong>Time:</strong> <span id="previewBillTime"></span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <table class="table table-sm bill-items-table">
                                        <thead class="table-light">
                                            <tr>
                                                <th>Item</th>
                                                <th class="text-center">Qty</th>
                                                <th class="text-end">Price</th>
                                                <th class="text-end">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody id="previewItemsTable">
                                            <tr>
                                                <td colspan="4" class="text-center text-muted">No items added</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                    
                                    <div class="bill-total">
                                        <div class="row">
                                            <div class="col-6"></div>
                                            <div class="col-6">
                                                <div class="d-flex justify-content-between">
                                                    <span>Subtotal:</span>
                                                    <span>LKR <span id="previewSubtotal">0.00</span></span>
                                                </div>
                                                <div class="d-flex justify-content-between" id="previewDiscountRow" style="display: none !important;">
                                                    <span>Discount:</span>
                                                    <span>- LKR <span id="previewDiscount">0.00</span></span>
                                                </div>
                                                <div class="d-flex justify-content-between" id="previewTaxRow" style="display: none !important;">
                                                    <span>Tax:</span>
                                                    <span>+ LKR <span id="previewTax">0.00</span></span>
                                                </div>
                                                <hr>
                                                <div class="d-flex justify-content-between h5">
                                                    <strong>Total Amount:</strong>
                                                    <strong class="text-primary">LKR <span id="previewTotal">0.00</span></strong>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div class="text-center mt-3">
                                        <small class="text-muted">Thank you for choosing Pahana Education!</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                        <i class="fas fa-times me-1"></i>Cancel
                    </button>
                    <button type="button" class="btn btn-success" onclick="saveBill()">
                        <i class="fas fa-save me-1"></i>Create Bill
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Bill Details/Print Modal -->
    <div class="modal fade" id="billDetailsModal" tabindex="-1">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header no-print">
                    <h5 class="modal-title"><i class="fas fa-file-invoice me-2"></i>Bill Details</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body" id="billDetailsContent">
                    <!-- Bill details will be loaded here -->
                </div>
                <div class="modal-footer no-print">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-primary" onclick="printBill()">
                        <i class="fas fa-print me-1"></i>Print Bill
                    </button>
                    <div class="btn-group">
                        <button type="button" class="btn btn-success" onclick="downloadBillPDFFromModal()">
                            <i class="fas fa-download me-1"></i>Download PDF
                        </button>
                        <button type="button" class="btn btn-success dropdown-toggle dropdown-toggle-split" data-bs-toggle="dropdown">
                            <span class="visually-hidden">Toggle Dropdown</span>
                        </button>
                        <ul class="dropdown-menu">
                            <li><a class="dropdown-item" href="#" onclick="downloadBillPDFFromModal()">
                                <i class="fas fa-image me-2"></i>Advanced PDF (with styling)
                            </a></li>
                            <li><a class="dropdown-item" href="#" onclick="downloadBillPDFSimpleFromModal()">
                                <i class="fas fa-file-alt me-2"></i>Simple PDF (text only)
                            </a></li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </div>
    
    </div> <!-- Close max-width container -->
    </div> <!-- Close container-fluid -->

    <!-- Scripts -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
    <script src="js/notifications.js"></script>
    <script src="js/auth.js"></script>
    <script src="js/bills.js"></script>
</body>
</html>
