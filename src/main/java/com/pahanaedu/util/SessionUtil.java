package com.pahanaedu.util;

import com.pahanaedu.model.User;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;

/**
 * Utility class for session management
 */
public class SessionUtil {
    
    private static final String USER_SESSION_KEY = "authenticated_user";
    private static final String SESSION_TOKEN_KEY = "session_token";

    /**
     * Get user from session
     */
    public static User getUserFromSession(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null) {
            return null;
        }
        return (User) session.getAttribute(USER_SESSION_KEY);
    }

    /**
     * Set user in session
     */
    public static void setUserInSession(HttpServletRequest request, User user) {
        HttpSession session = request.getSession(true);
        session.setAttribute(USER_SESSION_KEY, user);
    }

    /**
     * Get session token
     */
    public static String getSessionToken(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null) {
            return null;
        }
        return (String) session.getAttribute(SESSION_TOKEN_KEY);
    }

    /**
     * Set session token
     */
    public static void setSessionToken(HttpServletRequest request, String token) {
        HttpSession session = request.getSession(true);
        session.setAttribute(SESSION_TOKEN_KEY, token);
    }

    /**
     * Clear session
     */
    public static void clearSession(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }

    /**
     * Check if user is logged in
     */
    public static boolean isLoggedIn(HttpServletRequest request) {
        return getUserFromSession(request) != null;
    }

    /**
     * Check if user has admin role
     */
    public static boolean isAdmin(HttpServletRequest request) {
        User user = getUserFromSession(request);
        return user != null && user.isAdmin();
    }

    /**
     * Check if user has staff role
     */
    public static boolean isStaff(HttpServletRequest request) {
        User user = getUserFromSession(request);
        return user != null && user.isStaff();
    }
}
