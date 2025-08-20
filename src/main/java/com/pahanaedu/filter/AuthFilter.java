package com.pahanaedu.filter;

import com.pahanaedu.model.User;
import com.pahanaedu.service.AuthService;

import javax.servlet.*;
import javax.servlet.annotation.WebFilter;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;

/**
 * Authentication filter to protect secured pages
 */
@WebFilter(urlPatterns = {"*.jsp", "/api/*"})
public class AuthFilter implements Filter {
    
    private AuthService authService;
    
    // Pages that don't require authentication
    private static final List<String> PUBLIC_PAGES = Arrays.asList(
        "/login.jsp",
        "/register.jsp",
        "/index.jsp"
    );
    
    // Pages that require admin role
    private static final List<String> ADMIN_ONLY_PAGES = Arrays.asList(
        "/items.jsp",
        "/staff-management.jsp"
    );

    @Override
    public void init(FilterConfig filterConfig) throws ServletException {
        authService = new AuthService();
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;
        
        String requestURI = httpRequest.getRequestURI();
        String contextPath = httpRequest.getContextPath();
        
        // Remove context path from URI
        if (requestURI.startsWith(contextPath)) {
            requestURI = requestURI.substring(contextPath.length());
        }
        
        // Skip filter for public pages and static resources
        if (isPublicResource(requestURI)) {
            chain.doFilter(request, response);
            return;
        }
        
        // Check authentication
        User user = authService.getAuthenticatedUser(httpRequest);
        
        if (user == null) {
            // Not authenticated - redirect to login
            if (isAjaxRequest(httpRequest)) {
                httpResponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                httpResponse.getWriter().write("{\"error\": \"Authentication required\", \"redirectUrl\": \"/login.jsp\"}");
            } else {
                httpResponse.sendRedirect(contextPath + "/login.jsp");
            }
            return;
        }
        
        // Check authorization for admin-only pages
        if (isAdminOnlyPage(requestURI) && !user.isAdmin()) {
            // Access denied - redirect to dashboard
            if (isAjaxRequest(httpRequest)) {
                httpResponse.setStatus(HttpServletResponse.SC_FORBIDDEN);
                httpResponse.getWriter().write("{\"error\": \"Access denied\", \"message\": \"Admin access required\"}");
            } else {
                httpResponse.sendRedirect(contextPath + "/dashboard.jsp?error=access_denied");
            }
            return;
        }
        
        // Set user in request attribute for JSP access
        httpRequest.setAttribute("currentUser", user);
        
        // Continue with the request
        chain.doFilter(request, response);
    }

    /**
     * Check if the resource is public (doesn't require authentication)
     */
    private boolean isPublicResource(String requestURI) {
        // Public pages
        if (PUBLIC_PAGES.contains(requestURI)) {
            return true;
        }
        
        // Static resources
        if (requestURI.startsWith("/css/") || 
            requestURI.startsWith("/js/") || 
            requestURI.startsWith("/images/") ||
            requestURI.startsWith("/auth")) {
            return true;
        }
        
        // Root redirect
        if (requestURI.equals("/") || requestURI.equals("")) {
            return true;
        }
        
        return false;
    }
    
    /**
     * Check if the page requires admin role
     */
    private boolean isAdminOnlyPage(String requestURI) {
        return ADMIN_ONLY_PAGES.contains(requestURI);
    }
    
    /**
     * Check if the request is an AJAX request
     */
    private boolean isAjaxRequest(HttpServletRequest request) {
        String xRequestedWith = request.getHeader("X-Requested-With");
        String contentType = request.getContentType();
        return "XMLHttpRequest".equals(xRequestedWith) || 
               (contentType != null && contentType.contains("application/json"));
    }

    @Override
    public void destroy() {
        // Cleanup if needed
    }
}
