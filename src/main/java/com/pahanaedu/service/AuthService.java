package com.pahanaedu.service;

import com.pahanaedu.model.User;
import com.pahanaedu.dao.UserDAO;
import com.pahanaedu.util.PasswordUtil;
import com.pahanaedu.util.SessionUtil;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.security.SecureRandom;
import java.sql.Timestamp;
import java.util.Base64;
import java.util.Optional;

/**
 * Authentication service for user login/logout and session management
 */
public class AuthService {
    private static final String SESSION_USER_KEY = "authenticated_user";
    private static final String SESSION_TOKEN_KEY = "session_token";
    private static final int SESSION_TIMEOUT_HOURS = 8; // 8 hours session timeout

    private final UserDAO userDAO;

    public AuthService() {
        this.userDAO = new UserDAO();
    }

    /**
     * Authenticate user with username and password
     */
    public AuthResult authenticate(String username, String password) {
        try {
            Optional<User> userOpt = userDAO.findByUsername(username);
            
            if (!userOpt.isPresent()) {
                return new AuthResult(false, "Invalid username or password", null);
            }

            User user = userOpt.get();

            if (!user.isActive()) {
                return new AuthResult(false, "Account is disabled", null);
            }

            if (!PasswordUtil.verifyPassword(password, user.getPassword())) {
                return new AuthResult(false, "Invalid username or password", null);
            }

            // Update last login
            userDAO.updateLastLogin(user.getId());
            user.setLastLogin(new Timestamp(System.currentTimeMillis()));

            return new AuthResult(true, "Login successful", user);

        } catch (Exception e) {
            e.printStackTrace();
            return new AuthResult(false, "Authentication failed: " + e.getMessage(), null);
        }
    }

    /**
     * Create session for authenticated user
     */
    public String createSession(HttpServletRequest request, User user) {
        try {
            HttpSession session = request.getSession(true);
            
            // Generate session token
            String sessionToken = generateSessionToken();
            
            // Store user in session
            session.setAttribute(SESSION_USER_KEY, user);
            session.setAttribute(SESSION_TOKEN_KEY, sessionToken);
            session.setMaxInactiveInterval(SESSION_TIMEOUT_HOURS * 3600); // Convert to seconds

            // Store session in database
            userDAO.createUserSession(user.getId(), sessionToken, SESSION_TIMEOUT_HOURS);

            return sessionToken;

        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    /**
     * Get authenticated user from session
     */
    public User getAuthenticatedUser(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null) {
            return null;
        }

        User user = (User) session.getAttribute(SESSION_USER_KEY);
        String sessionToken = (String) session.getAttribute(SESSION_TOKEN_KEY);

        if (user == null || sessionToken == null) {
            return null;
        }

        // Verify session token in database
        try {
            if (!userDAO.isSessionValid(user.getId(), sessionToken)) {
                logout(request);
                return null;
            }
        } catch (Exception e) {
            e.printStackTrace();
            logout(request);
            return null;
        }

        return user;
    }

    /**
     * Check if user is authenticated
     */
    public boolean isAuthenticated(HttpServletRequest request) {
        return getAuthenticatedUser(request) != null;
    }

    /**
     * Check if user has admin role
     */
    public boolean isAdmin(HttpServletRequest request) {
        User user = getAuthenticatedUser(request);
        return user != null && user.isAdmin();
    }

    /**
     * Check if user has staff role
     */
    public boolean isStaff(HttpServletRequest request) {
        User user = getAuthenticatedUser(request);
        return user != null && user.isStaff();
    }

    /**
     * Logout user and invalidate session
     */
    public void logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            try {
                User user = (User) session.getAttribute(SESSION_USER_KEY);
                String sessionToken = (String) session.getAttribute(SESSION_TOKEN_KEY);

                if (user != null && sessionToken != null) {
                    // Invalidate session in database
                    userDAO.invalidateUserSession(user.getId(), sessionToken);
                }
            } catch (Exception e) {
                e.printStackTrace();
            }

            session.invalidate();
        }
    }

    /**
     * Require authentication - redirect to login if not authenticated
     */
    public boolean requireAuth(HttpServletRequest request, HttpServletResponse response) {
        if (!isAuthenticated(request)) {
            try {
                response.sendRedirect(request.getContextPath() + "/login.jsp");
                return false;
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
        return true;
    }

    /**
     * Require admin role - redirect to dashboard if not admin
     */
    public boolean requireAdmin(HttpServletRequest request, HttpServletResponse response) {
        if (!requireAuth(request, response)) {
            return false;
        }

        if (!isAdmin(request)) {
            try {
                response.sendRedirect(request.getContextPath() + "/dashboard.jsp?error=access_denied");
                return false;
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
        return true;
    }

    /**
     * Generate secure session token
     */
    private String generateSessionToken() {
        SecureRandom random = new SecureRandom();
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    /**
     * Authentication result class
     */
    public static class AuthResult {
        private final boolean success;
        private final String message;
        private final User user;

        public AuthResult(boolean success, String message, User user) {
            this.success = success;
            this.message = message;
            this.user = user;
        }

        public boolean isSuccess() {
            return success;
        }

        public String getMessage() {
            return message;
        }

        public User getUser() {
            return user;
        }
    }
}
