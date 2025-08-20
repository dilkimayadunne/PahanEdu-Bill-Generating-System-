package com.pahanaedu.controller;
import com.pahanaedu.model.User;
import com.pahanaedu.service.AuthService;
import com.pahanaedu.service.AuthService.AuthResult;
import com.google.gson.Gson;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/**
 * Servlet for user authentication
 */
@WebServlet("/auth")
public class AuthServlet extends HttpServlet {
    
    private AuthService authService;
    private Gson gson;

    @Override
    public void init() throws ServletException {
        authService = new AuthService();
        gson = new Gson();
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        
        String action = request.getParameter("action");
        
        if ("login".equals(action)) {
            handleLogin(request, response);
        } else if ("logout".equals(action)) {
            handleLogout(request, response);
        } else {
            sendErrorResponse(response, "Invalid action");
        }
    }

    /**
     * Handle user login
     */
    private void handleLogin(HttpServletRequest request, HttpServletResponse response)
            throws IOException {
        
        String username = request.getParameter("username");
        String password = request.getParameter("password");
        
        // Validate input
        if (username == null || username.trim().isEmpty() ||
            password == null || password.trim().isEmpty()) {
            sendErrorResponse(response, "Username and password are required");
            return;
        }

        // Authenticate user
        AuthResult authResult = authService.authenticate(username.trim(), password);
        
        if (authResult.isSuccess()) {
            // Create session
            String sessionToken = authService.createSession(request, authResult.getUser());
            
            if (sessionToken != null) {
                Map<String, Object> responseData = new HashMap<>();
                responseData.put("success", true);
                responseData.put("message", "Login successful");
                responseData.put("user", createUserResponse(authResult.getUser()));
                responseData.put("redirectUrl", getRedirectUrl(request, authResult.getUser()));
                
                response.getWriter().write(gson.toJson(responseData));
            } else {
                sendErrorResponse(response, "Failed to create session");
            }
        } else {
            sendErrorResponse(response, authResult.getMessage());
        }
    }

    /**
     * Handle user logout
     */
    private void handleLogout(HttpServletRequest request, HttpServletResponse response)
            throws IOException {
        
        authService.logout(request);
        
        Map<String, Object> responseData = new HashMap<>();
        responseData.put("success", true);
        responseData.put("message", "Logout successful");
        responseData.put("redirectUrl", request.getContextPath() + "/login.jsp");
        
        response.getWriter().write(gson.toJson(responseData));
    }

    /**
     * Create user response object (without sensitive data)
     */
    private Map<String, Object> createUserResponse(User user) {
        Map<String, Object> userResponse = new HashMap<>();
        userResponse.put("id", user.getId());
        userResponse.put("username", user.getUsername());
        userResponse.put("fullName", user.getFullName());
        userResponse.put("email", user.getEmail());
        userResponse.put("role", user.getRole().getValue());
        userResponse.put("isAdmin", user.isAdmin());
        userResponse.put("isStaff", user.isStaff());
        return userResponse;
    }

    /**
     * Get redirect URL based on user role
     */
    private String getRedirectUrl(HttpServletRequest request, User user) {
        return request.getContextPath() + "/dashboard.jsp";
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

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        
        String action = request.getParameter("action");
        
        if ("status".equals(action)) {
            // Check authentication status
            response.setContentType("application/json");
            response.setCharacterEncoding("UTF-8");
            
            User user = authService.getAuthenticatedUser(request);
            Map<String, Object> statusResponse = new HashMap<>();
            
            if (user != null) {
                statusResponse.put("authenticated", true);
                statusResponse.put("user", createUserResponse(user));
            } else {
                statusResponse.put("authenticated", false);
            }
            
            response.getWriter().write(gson.toJson(statusResponse));
            
        } else if ("logout".equals(action)) {
            // Handle GET logout (for direct URL access)
            authService.logout(request);
            response.sendRedirect(request.getContextPath() + "/login.jsp");
        } else {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Invalid action");
        }
    }
}
