package com.pahanaedu;

import com.pahanaedu.util.DatabaseUtil;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonSerializer;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.math.BigDecimal;
import java.sql.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

public class BillServlet extends HttpServlet {
    private Gson gson;
    
    @Override
    public void init() throws ServletException {
        // Create Gson with LocalDateTime serializer
        gson = new GsonBuilder()
            .registerTypeAdapter(LocalDateTime.class, 
                (JsonSerializer<LocalDateTime>) (src, typeOfSrc, context) -> 
                    context.serialize(src.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)))
            .create();
    }
    
    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        List<Bill> bills = new ArrayList<>();
        
        try (Connection conn = DatabaseUtil.getConnection()) {
            String sql = "SELECT * FROM bills ORDER BY created_date DESC";
            PreparedStatement stmt = conn.prepareStatement(sql);
            ResultSet rs = stmt.executeQuery();
            
            while (rs.next()) {
                Bill bill = new Bill();
                bill.setId(rs.getInt("id"));
                bill.setCustomerId(rs.getInt("customer_id"));
                bill.setCustomerName(rs.getString("customer_name"));
                bill.setTotalAmount(rs.getBigDecimal("total_amount"));
                bill.setCreatedDate(rs.getTimestamp("created_date").toLocalDateTime());
                bill.setItems(rs.getString("items"));
                bills.add(bill);
            }
        } catch (SQLException e) {
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write("{\"error\":\"Database error\"}");
            return;
        }
        
        response.getWriter().write(gson.toJson(bills));
    }
    
    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        // Add CORS headers
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type");
        
        String customerIdStr = null, customerName = null, totalAmountStr = null, items = null;
        String contentType = request.getContentType();
        if (contentType != null && contentType.startsWith("multipart/form-data")) {
            try {
                javax.servlet.http.Part customerIdPart = request.getPart("customerId");
                javax.servlet.http.Part customerNamePart = request.getPart("customerName");
                javax.servlet.http.Part totalAmountPart = request.getPart("totalAmount");
                javax.servlet.http.Part itemsPart = request.getPart("items");
                
                if (customerIdPart != null) {
                    java.io.InputStream is = customerIdPart.getInputStream();
                    customerIdStr = new String(is.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
                }
                if (customerNamePart != null) {
                    java.io.InputStream is = customerNamePart.getInputStream();
                    customerName = new String(is.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
                }
                if (totalAmountPart != null) {
                    java.io.InputStream is = totalAmountPart.getInputStream();
                    totalAmountStr = new String(is.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
                }
                if (itemsPart != null) {
                    java.io.InputStream is = itemsPart.getInputStream();
                    items = new String(is.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
                }
            } catch (Exception ex) {
                System.err.println("Multipart parsing error: " + ex.getMessage());
                ex.printStackTrace();
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                response.getWriter().write("{\"error\":\"Invalid form data: " + ex.getMessage() + "\"}");
                return;
            }
        } else {
            customerIdStr = request.getParameter("customerId");
            customerName = request.getParameter("customerName");
            totalAmountStr = request.getParameter("totalAmount");
            items = request.getParameter("items");
        }
        
        if (customerIdStr == null || customerName == null || totalAmountStr == null || items == null) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("{\"error\":\"Missing required fields\"}");
            return;
        }
        
        try {
            int customerId = Integer.parseInt(customerIdStr);
            BigDecimal totalAmount = new BigDecimal(totalAmountStr);
            
            try (Connection conn = DatabaseUtil.getConnection()) {
                String sql = "INSERT INTO bills (customer_id, customer_name, total_amount, items, created_date) VALUES (?, ?, ?, ?, ?)";
                PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
                stmt.setInt(1, customerId);
                stmt.setString(2, customerName);
                stmt.setBigDecimal(3, totalAmount);
                stmt.setString(4, items);
                stmt.setTimestamp(5, Timestamp.valueOf(LocalDateTime.now()));
                
                int rowsAffected = stmt.executeUpdate();
                if (rowsAffected > 0) {
                    ResultSet rs = stmt.getGeneratedKeys();
                    if (rs.next()) {
                        Bill bill = new Bill(customerId, customerName, totalAmount, items);
                        bill.setId(rs.getInt(1));
                        response.getWriter().write(gson.toJson(bill));

                    } else {
                        response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                        response.getWriter().write("{\"error\":\"Failed to get generated ID\"}");
                    }
                } else {
                    response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
                    response.getWriter().write("{\"error\":\"No rows affected\"}");
                }
            }
        } catch (NumberFormatException e) {
            System.err.println("Number format error: " + e.getMessage());
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("{\"error\":\"Invalid number format\"}");
        } catch (SQLException e) {
            System.err.println("Database error: " + e.getMessage());
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write("{\"error\":\"Database error: " + e.getMessage() + "\"}");
        }
    }
    
    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        // Add CORS headers
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type");
        
        String idStr = request.getParameter("id");
        

        
        if (idStr == null) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("{\"error\":\"Bill ID is required\"}");
            return;
        }
        
        try {
            int id = Integer.parseInt(idStr);
            
            try (Connection conn = DatabaseUtil.getConnection()) {
                String sql = "DELETE FROM bills WHERE id = ?";
                PreparedStatement stmt = conn.prepareStatement(sql);
                stmt.setInt(1, id);
                
                int rowsAffected = stmt.executeUpdate();
                if (rowsAffected > 0) {
                    response.getWriter().write("{\"message\":\"Bill deleted successfully\"}");

                } else {
                    response.setStatus(HttpServletResponse.SC_NOT_FOUND);
                    response.getWriter().write("{\"error\":\"Bill not found\"}");
                }
            }
        } catch (NumberFormatException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.getWriter().write("{\"error\":\"Invalid bill ID\"}");
        } catch (SQLException e) {
            System.err.println("Database error: " + e.getMessage());
            e.printStackTrace();
            response.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            response.getWriter().write("{\"error\":\"Database error: " + e.getMessage() + "\"}");
        }
    }
}
