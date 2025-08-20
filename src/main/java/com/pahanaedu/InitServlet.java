package com.pahanaedu;

import com.pahanaedu.util.DatabaseUtil;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.InputStream;
import java.sql.Connection;
import java.sql.Statement;
import java.util.Scanner;

public class InitServlet extends HttpServlet {
    
    @Override
    public void init() throws ServletException {
        // Initialize database on startup
        initializeDatabase();
    }
    
    private void initializeDatabase() {
        try (Connection conn = DatabaseUtil.getConnection()) {
            // Read and execute schema.sql
            InputStream schemaStream = getClass().getClassLoader().getResourceAsStream("schema.sql");
            if (schemaStream != null) {
                Scanner scanner = new Scanner(schemaStream);
                scanner.useDelimiter(";");
                
                Statement stmt = conn.createStatement();
                while (scanner.hasNext()) {
                    String sql = scanner.next().trim();
                    if (!sql.isEmpty()) {
                        stmt.execute(sql);
                    }
                }
                scanner.close();

            }
        } catch (Exception e) {
            System.err.println("Failed to initialize database: " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.getWriter().write("{\"status\":\"Database initialized\"}");
    }
}
