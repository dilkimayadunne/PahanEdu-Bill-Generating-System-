package com.pahanaedu.controller;

import com.pahanaedu.model.User;
import com.pahanaedu.dao.UserDAO;
import com.pahanaedu.util.PasswordUtil;
import com.pahanaedu.service.AuthService;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.BufferedReader;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Servlet for user management operations (Admin only)
 */
@WebServlet("/users")
public class UserServlet extends HttpServlet {
    
    private UserDAO userDAO;
    private AuthService authService;
    private Gson gson;

    @Override
    public void init() throws ServletException {
        userDAO = new UserDAO();
        authService = new AuthService();
        gson = new Gson();
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        // Check admin authorization
        if (!authService.isAdmin(request)) {
            sendErrorResponse(response, "Access denied. Admin privileges required.");
            return;
        }
        
        try {
            List<User> users = userDAO.getAllUsers();
            response.getWriter().write(gson.toJson(users));
        } catch (Exception e) {
            e.printStackTrace();
            sendErrorResponse(response, "Failed to load users: " + e.getMessage());
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        // Check admin authorization
        if (!authService.isAdmin(request)) {
            sendErrorResponse(response, "Access denied. Admin privileges required.");
            return;
        }
        
        try {
            // Read JSON data
            StringBuilder sb = new StringBuilder();
            BufferedReader reader = request.getReader();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            
            Map<String, Object> userData = gson.fromJson(sb.toString(), 
                new TypeToken<Map<String, Object>>(){}.getType());
            
            // Validate required fields
            String fullName = (String) userData.get("fullName");
            String username = (String) userData.get("username");
            String email = (String) userData.get("email");
            String role = (String) userData.get("role");
            String password = (String) userData.get("password");
            
            if (fullName == null || fullName.trim().isEmpty() ||
                username == null || username.trim().isEmpty() ||
                email == null || email.trim().isEmpty() ||
                role == null || role.trim().isEmpty() ||
                password == null || password.trim().isEmpty()) {
                sendErrorResponse(response, "All fields are required");
                return;
            }
            
            // Check if username or email already exists
            if (userDAO.usernameExists(username)) {
                sendErrorResponse(response, "Username already exists");
                return;
            }
            
            if (userDAO.emailExists(email)) {
                sendErrorResponse(response, "Email already exists");
                return;
            }
            
            // Create new user
            User newUser = new User();
            newUser.setFullName(fullName.trim());
            newUser.setUsername(username.trim());
            newUser.setEmail(email.trim());
            newUser.setRole(User.UserRole.fromString(role));
            newUser.setPassword(PasswordUtil.hashPassword(password));
            newUser.setActive(userData.get("isActive") != null ? (Boolean) userData.get("isActive") : true);
            
            boolean success = userDAO.createUser(newUser);
            
            if (success) {
                Map<String, Object> responseData = new HashMap<>();
                responseData.put("success", true);
                responseData.put("message", "User created successfully");
                response.getWriter().write(gson.toJson(responseData));
            } else {
                sendErrorResponse(response, "Failed to create user");
            }
            
        } catch (Exception e) {
            e.printStackTrace();
            sendErrorResponse(response, "Failed to create user: " + e.getMessage());
        }
    }

    @Override
    protected void doPut(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        // Check admin authorization
        if (!authService.isAdmin(request)) {
            sendErrorResponse(response, "Access denied. Admin privileges required.");
            return;
        }
        
        try {
            // Read JSON data
            StringBuilder sb = new StringBuilder();
            BufferedReader reader = request.getReader();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            
            Map<String, Object> userData = gson.fromJson(sb.toString(), 
                new TypeToken<Map<String, Object>>(){}.getType());
            
            Double userIdDouble = (Double) userData.get("id");
            if (userIdDouble == null) {
                sendErrorResponse(response, "User ID is required");
                return;
            }
            
            int userId = userIdDouble.intValue();
            
            // Get existing user
            User existingUser = userDAO.findById(userId).orElse(null);
            if (existingUser == null) {
                sendErrorResponse(response, "User not found");
                return;
            }
            
            // Update fields if provided
            if (userData.containsKey("fullName")) {
                existingUser.setFullName((String) userData.get("fullName"));
            }
            if (userData.containsKey("username")) {
                String newUsername = (String) userData.get("username");
                if (!newUsername.equals(existingUser.getUsername()) && userDAO.usernameExists(newUsername)) {
                    sendErrorResponse(response, "Username already exists");
                    return;
                }
                existingUser.setUsername(newUsername);
            }
            if (userData.containsKey("email")) {
                String newEmail = (String) userData.get("email");
                if (!newEmail.equals(existingUser.getEmail()) && userDAO.emailExists(newEmail)) {
                    sendErrorResponse(response, "Email already exists");
                    return;
                }
                existingUser.setEmail(newEmail);
            }
            if (userData.containsKey("role")) {
                existingUser.setRole(User.UserRole.fromString((String) userData.get("role")));
            }
            if (userData.containsKey("isActive")) {
                existingUser.setActive((Boolean) userData.get("isActive"));
            }
            
            // Update password if provided
            if (userData.containsKey("password") && userData.get("password") != null) {
                String newPassword = (String) userData.get("password");
                if (!newPassword.trim().isEmpty()) {
                    userDAO.updatePassword(userId, PasswordUtil.hashPassword(newPassword));
                }
            }
            
            boolean success = userDAO.updateUser(existingUser);
            
            if (success) {
                Map<String, Object> responseData = new HashMap<>();
                responseData.put("success", true);
                responseData.put("message", "User updated successfully");
                response.getWriter().write(gson.toJson(responseData));
            } else {
                sendErrorResponse(response, "Failed to update user");
            }
            
        } catch (Exception e) {
            e.printStackTrace();
            sendErrorResponse(response, "Failed to update user: " + e.getMessage());
        }
    }

    @Override
    protected void doDelete(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        // Check admin authorization
        if (!authService.isAdmin(request)) {
            sendErrorResponse(response, "Access denied. Admin privileges required.");
            return;
        }
        
        try {
            String userIdParam = request.getParameter("id");
            if (userIdParam == null) {
                sendErrorResponse(response, "User ID is required");
                return;
            }
            
            int userId = Integer.parseInt(userIdParam);
            
            // Get user to check if it's an admin
            User user = userDAO.findById(userId).orElse(null);
            if (user == null) {
                sendErrorResponse(response, "User not found");
                return;
            }
            
            if (user.isAdmin()) {
                sendErrorResponse(response, "Cannot delete administrator accounts");
                return;
            }
            
            boolean success = userDAO.deleteUser(userId);
            
            if (success) {
                Map<String, Object> responseData = new HashMap<>();
                responseData.put("success", true);
                responseData.put("message", "User deleted successfully");
                response.getWriter().write(gson.toJson(responseData));
            } else {
                sendErrorResponse(response, "Failed to delete user");
            }
            
        } catch (NumberFormatException e) {
            sendErrorResponse(response, "Invalid user ID");
        } catch (Exception e) {
            e.printStackTrace();
            sendErrorResponse(response, "Failed to delete user: " + e.getMessage());
        }
    }

    /**
     * Send error response
     */
    private void sendErrorResponse(HttpServletResponse response, String message) throws IOException {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("success", false);
        errorResponse.put("error", message);
        response.getWriter().write(gson.toJson(errorResponse));
    }
}
