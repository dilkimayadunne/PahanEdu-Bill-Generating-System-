<%@ page import="com.pahanaedu.model.User" %>
<%
    // Get currentUser from request attribute (should be set by AuthFilter)
    User navCurrentUser = (User) request.getAttribute("currentUser");
    String currentPage = request.getRequestURI();
    String contextPath = request.getContextPath();
    currentPage = currentPage.substring(currentPage.lastIndexOf('/') + 1);
%>

<!-- Navigation -->
<nav class="navbar navbar-expand-lg navbar-dark bg-primary">
    <div class="container">
        <a class="navbar-brand" href="dashboard.jsp">
            <i class="fas fa-graduation-cap me-2"></i>
            Pahana Education
        </a>
        
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" id="navbarNav">
            <div class="navbar-nav me-auto">
                <a class="nav-link <%= "dashboard.jsp".equals(currentPage) ? "active" : "" %>" href="dashboard.jsp">
                    <i class="fas fa-tachometer-alt me-1"></i>Dashboard
                </a>
                <a class="nav-link <%= "customers.jsp".equals(currentPage) ? "active" : "" %>" href="customers.jsp">
                    <i class="fas fa-users me-1"></i>Customers
                </a>
                <% if (navCurrentUser != null && navCurrentUser.canManageItems()) { %>
                <a class="nav-link <%= "items.jsp".equals(currentPage) ? "active" : "" %>" href="items.jsp">
                    <i class="fas fa-box me-1"></i>Items
                </a>
                <% } %>
                <a class="nav-link <%= "bills.jsp".equals(currentPage) ? "active" : "" %>" href="bills.jsp">
                    <i class="fas fa-file-invoice me-1"></i>Bills
                </a>
                <% if (navCurrentUser != null && navCurrentUser.canManageStaff()) { %>
                <a class="nav-link <%= "staff-management.jsp".equals(currentPage) ? "active" : "" %>" href="staff-management.jsp">
                    <i class="fas fa-user-cog me-1"></i>Staff
                </a>
                <% } %>
            </div>
            
            <div class="navbar-nav">
                <% if (navCurrentUser != null) { %>
                <div class="nav-item dropdown">
                    <a class="nav-link dropdown-toggle" href="#" id="userDropdown" role="button" data-bs-toggle="dropdown">
                        <i class="fas fa-user me-1"></i>
                        <%= navCurrentUser.getFullName() %>
                        <span class="badge bg-<%= navCurrentUser.isAdmin() ? "danger" : "info" %> ms-1">
                            <%= navCurrentUser.getRole().getValue().toUpperCase() %>
                        </span>
                    </a>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li><h6 class="dropdown-header">Account</h6></li>
                        <li><a class="dropdown-item" href="#" onclick="showProfile()">
                            <i class="fas fa-user me-2"></i>Profile
                        </a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item text-danger" href="#" onclick="logout()">
                            <i class="fas fa-sign-out-alt me-2"></i>Logout
                        </a></li>
                    </ul>
                </div>
                <% } else { %>
                <a class="nav-link" href="login.jsp">
                    <i class="fas fa-sign-in-alt me-1"></i>Login
                </a>
                <% } %>
            </div>
        </div>
    </div>
</nav>
