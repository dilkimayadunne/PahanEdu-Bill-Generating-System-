<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${param.title} - Pahana Education</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
    <link href="css/style.css" rel="stylesheet">
</head>
<body>
    <!-- Navigation -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
        <div class="container">
            <a class="navbar-brand" href="dashboard.jsp">
                <i class="fas fa-graduation-cap me-2"></i>
                Pahana Education
            </a>
            <div class="navbar-nav ms-auto">
                <a class="nav-link ${param.page == 'dashboard' ? 'active' : ''}" href="dashboard.jsp">
                    <i class="fas fa-tachometer-alt me-1"></i>Dashboard
                </a>
                <a class="nav-link ${param.page == 'customers' ? 'active' : ''}" href="customers.jsp">
                    <i class="fas fa-users me-1"></i>Customers
                </a>
                <a class="nav-link ${param.page == 'items' ? 'active' : ''}" href="items.jsp">
                    <i class="fas fa-box me-1"></i>Items
                </a>
                <a class="nav-link ${param.page == 'bills' ? 'active' : ''}" href="bills.jsp">
                    <i class="fas fa-file-invoice me-1"></i>Bills
                </a>
            </div>
        </div>
    </nav>

    <!-- Main Content -->
    <div class="container mt-4">
        <!-- Page content will be inserted here -->
        ${param.content}
    </div>

    <!-- Scripts -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
    <script src="js/app.js"></script>
</body>
</html>
