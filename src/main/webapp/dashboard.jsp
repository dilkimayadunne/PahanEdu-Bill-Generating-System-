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
    <title>Dashboard - Pahana Education</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
    <link href="css/style.css" rel="stylesheet">
</head>
<body>
    <%@ include file="jsp/navigation.jsp" %>

    <!-- Dashboard Content -->
    <div class="container mt-4">
        <div class="row">
            <div class="col-12">
                <h2 class="mb-4">Dashboard</h2>
            </div>
        </div>
        
        <!-- Statistics Cards -->
        <div class="row g-4">
            <div class="col-md-4">
                <div class="card text-white bg-primary">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <div>
                                <h5 class="card-title">Total Customers</h5>
                                <h3 id="totalCustomers">0</h3>
                            </div>
                            <div class="align-self-center">
                                <i class="fas fa-users fa-2x"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card text-white bg-success">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <div>
                                <h5 class="card-title">Total Items</h5>
                                <h3 id="totalItems">0</h3>
                            </div>
                            <div class="align-self-center">
                                <i class="fas fa-box fa-2x"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card text-white bg-info">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <div>
                                <h5 class="card-title">Total Bills</h5>
                                <h3 id="totalBills">0</h3>
                            </div>
                            <div class="align-self-center">
                                <i class="fas fa-file-invoice fa-2x"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Quick Actions Section -->
        <div class="row mt-5">
            <div class="col-12">
                <h4 class="mb-3">Quick Actions</h4>
            </div>
        </div>
        <div class="row g-4">
            <div class="col-md-4">
                <div class="card h-100 action-card" onclick="window.location.href='customers.jsp'" style="cursor: pointer;">
                    <div class="card-body text-center">
                        <i class="fas fa-users fa-3x text-primary mb-3"></i>
                        <h5 class="card-title">Manage Customers</h5>
                        <p class="card-text">Add new customers, view customer details, and manage customer information.</p>
                        <div class="mt-auto">
                            <span class="btn btn-outline-primary">Go to Customers</span>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card h-100 action-card" onclick="window.location.href='items.jsp'" style="cursor: pointer;">
                    <div class="card-body text-center">
                        <i class="fas fa-box fa-3x text-success mb-3"></i>
                        <h5 class="card-title">Manage Items</h5>
                        <p class="card-text">Add educational courses, manage inventory, and update pricing information.</p>
                        <div class="mt-auto">
                            <span class="btn btn-outline-success">Go to Items</span>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="card h-100 action-card" onclick="window.location.href='bills.jsp'" style="cursor: pointer;">
                    <div class="card-body text-center">
                        <i class="fas fa-file-invoice fa-3x text-info mb-3"></i>
                        <h5 class="card-title">Create Bills</h5>
                        <p class="card-text">Generate new bills, view billing history, and manage payment records.</p>
                        <div class="mt-auto">
                            <span class="btn btn-outline-info">Go to Bills</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Recent Activity Section -->
        <div class="row mt-5">
            <div class="col-12">
                <h4 class="mb-3">Recent Activity</h4>
            </div>
        </div>
        <div class="row g-4">
            <div class="col-md-6">
                <div class="card">
                    <div class="card-header">
                        <h6 class="mb-0"><i class="fas fa-clock me-2"></i>Recent Bills</h6>
                    </div>
                    <div class="card-body">
                        <div id="recentBills">
                            <div class="text-center text-muted">
                                <i class="fas fa-spinner fa-spin"></i> Loading recent bills...
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card">
                    <div class="card-header">
                        <h6 class="mb-0"><i class="fas fa-star me-2"></i>Quick Stats</h6>
                    </div>
                    <div class="card-body">
                        <div class="row text-center">
                            <div class="col-4">
                                <div class="border-end">
                                    <h5 class="text-primary mb-0" id="totalRevenue">LKR 0</h5>
                                    <small class="text-muted">Total Revenue</small>
                                </div>
                            </div>
                            <div class="col-4">
                                <div class="border-end">
                                    <h5 class="text-success mb-0" id="avgBillAmount">LKR 0</h5>
                                    <small class="text-muted">Avg Bill</small>
                                </div>
                            </div>
                            <div class="col-4">
                                <h5 class="text-info mb-0" id="todayBills">0</h5>
                                <small class="text-muted">Today's Bills</small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Scripts -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
    <script src="js/notifications.js"></script>
    <script src="js/auth.js"></script>
    <script src="js/dashboard.js"></script>
</body>
</html>
