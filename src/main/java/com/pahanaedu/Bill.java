package com.pahanaedu;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Bill {
    private int id;
    private int customerId;
    private String customerName;
    private BigDecimal totalAmount;
    private LocalDateTime createdDate;
    private String items; // JSON string of items
    
    public Bill() {}
    
    public Bill(int customerId, String customerName, BigDecimal totalAmount, String items) {
        this.customerId = customerId;
        this.customerName = customerName;
        this.totalAmount = totalAmount;
        this.items = items;
        this.createdDate = LocalDateTime.now();
    }
    
    // Getters and Setters
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    
    public int getCustomerId() { return customerId; }
    public void setCustomerId(int customerId) { this.customerId = customerId; }
    
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    
    public LocalDateTime getCreatedDate() { return createdDate; }
    public void setCreatedDate(LocalDateTime createdDate) { this.createdDate = createdDate; }
    
    public String getItems() { return items; }
    public void setItems(String items) { this.items = items; }
}
