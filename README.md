# Pahana Education - Billing Platform

A clean and simple educational billing system built with Java servlets, JSP, and MySQL.

## Features

- **Customer Management**: Add, view, and manage customer information
- **Item Management**: Manage educational items, courses, and services
- **Billing System**: Create and manage bills with detailed item tracking
- **Dashboard**: Overview of customers, items, and bills
- **Responsive Design**: Modern Bootstrap-based UI that works on all devices

## Technology Stack

- **Backend**: Java 11, Servlets, JDBC
- **Frontend**: JSP, Bootstrap 5.3.2, JavaScript
- **Database**: MySQL 8.0
- **Build Tool**: Maven 3.6+
- **Server**: Apache Tomcat 8.5+

## Prerequisites

Before running this application, make sure you have:

1. **Java 11** or higher installed
2. **Apache Maven 3.6+** installed
3. **MySQL 8.0+** running on localhost
4. **Apache Tomcat 8.5+** server

## Setup Instructions

### 1. Database Setup

1. Start your MySQL server
2. The application will automatically create the database and tables on first run
3. Default database configuration:
   - URL: `jdbc:mysql://localhost:3306/pahana_education`
   - Username: `root`
   - Password: (empty)

### 2. Build the Application

```bash
mvn clean package
```

### 3. Deploy to Tomcat

1. Copy the generated WAR file to your Tomcat webapps directory:
   ```bash
   cp target/pahana-education.war /path/to/tomcat/webapps/
   ```

2. Start Tomcat server

3. Access the application at: `http://localhost:8080/pahana-education`

## Project Structure

```
src/
├── main/
│   ├── java/com/pahanaedu/
│   │   ├── DatabaseUtil.java      # Database connection utility
│   │   ├── Customer.java          # Customer model
│   │   ├── Item.java              # Item model
│   │   ├── Bill.java              # Bill model
│   │   ├── CustomerServlet.java   # Customer API endpoints
│   │   ├── ItemServlet.java       # Item API endpoints
│   │   ├── BillServlet.java       # Bill API endpoints
│   │   └── InitServlet.java       # Database initialization
│   ├── resources/
│   │   ├── database.properties    # Database configuration
│   │   └── schema.sql             # Database schema and sample data
│   └── webapp/
│       ├── index.jsp              # Main application page
│       ├── css/style.css          # Custom styles
│       ├── js/app.js              # Application JavaScript
│       └── WEB-INF/web.xml        # Servlet configuration
```

## API Endpoints

### Customers
- `GET /customers` - Get all customers
- `POST /customers` - Create new customer

### Items
- `GET /items` - Get all items
- `POST /items` - Create new item

### Bills
- `GET /bills` - Get all bills
- `POST /bills` - Create new bill

## Database Schema

### customers
- `id` (INT, PRIMARY KEY)
- `name` (VARCHAR(100))
- `email` (VARCHAR(100), UNIQUE)
- `phone` (VARCHAR(20))
- `address` (TEXT)
- `created_date` (TIMESTAMP)

### items
- `id` (INT, PRIMARY KEY)
- `name` (VARCHAR(100))
- `description` (TEXT)
- `price` (DECIMAL(10,2))
- `quantity` (INT)
- `created_date` (TIMESTAMP)

### bills
- `id` (INT, PRIMARY KEY)
- `customer_id` (INT, FOREIGN KEY)
- `customer_name` (VARCHAR(100))
- `total_amount` (DECIMAL(10,2))
- `items` (TEXT) - JSON string of bill items
- `created_date` (TIMESTAMP)

## Configuration

### Database Configuration
Edit `src/main/resources/database.properties` to change database settings:

```properties
db.url=jdbc:mysql://localhost:3306/pahana_education?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
db.username=root
db.password=
db.driver=com.mysql.cj.jdbc.Driver
```

## Sample Data

The application includes sample data:

**Customers:**
- John Smith
- Jane Doe
- Bob Johnson

**Items:**
- Basic Course Package ($299.99)
- Advanced Course Package ($499.99)
- Study Materials ($89.99)
- Online Tutoring Session ($49.99)
- Certificate Program ($799.99)

## Development

### Running in Development Mode

1. Start MySQL server
2. Run `mvn clean compile` to compile the project
3. Deploy to Tomcat development server
4. Access at `http://localhost:8080/pahana-education`

### Building for Production

1. Update database configuration in `database.properties`
2. Run `mvn clean package`
3. Deploy the WAR file to production Tomcat server

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure MySQL is running
   - Check database credentials in `database.properties`
   - Verify MySQL connector JAR is in classpath

2. **404 Error on Servlets**
   - Check servlet mappings in `web.xml`
   - Ensure application is properly deployed

3. **Build Errors**
   - Verify Java 11+ is installed
   - Check Maven configuration
   - Ensure all dependencies are available

## License

This project is for educational purposes only.

## Support

For support and questions, please contact the development team.





mvn test -Dtest=CustomerTest
mvn test -Dtest=BillTest
mvn test -Dtest=ItemTest
mvn test -Dtest=LoginTest




