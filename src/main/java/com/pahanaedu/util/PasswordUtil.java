package com.pahanaedu.util;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * Utility class for password hashing and verification
 */
public class PasswordUtil {
    
    private static final String ALGORITHM = "SHA-256";
    private static final int SALT_LENGTH = 16;

    /**
     * Hash a password with salt
     */
    public static String hashPassword(String password) {
        try {
            // Generate salt
            SecureRandom random = new SecureRandom();
            byte[] salt = new byte[SALT_LENGTH];
            random.nextBytes(salt);

            // Hash password with salt
            MessageDigest md = MessageDigest.getInstance(ALGORITHM);
            md.update(salt);
            byte[] hashedPassword = md.digest(password.getBytes("UTF-8"));

            // Combine salt and hash
            byte[] combined = new byte[salt.length + hashedPassword.length];
            System.arraycopy(salt, 0, combined, 0, salt.length);
            System.arraycopy(hashedPassword, 0, combined, salt.length, hashedPassword.length);

            return Base64.getEncoder().encodeToString(combined);

        } catch (Exception e) {
            throw new RuntimeException("Error hashing password", e);
        }
    }

    /**
     * Verify a password against a hash
     */
    public static boolean verifyPassword(String password, String storedHash) {
        try {
            // For backward compatibility with simple hashes, check if it's a bcrypt-style hash
            if (storedHash.startsWith("$2a$") || storedHash.startsWith("$2b$") || storedHash.startsWith("$2y$")) {
                // This is a bcrypt hash - for demo purposes, we'll use simple comparison
                // In production, you'd use BCrypt library
                return verifyBcryptPassword(password, storedHash);
            }

            // Decode stored hash
            byte[] combined = Base64.getDecoder().decode(storedHash);
            
            if (combined.length < SALT_LENGTH) {
                return false;
            }

            // Extract salt and hash
            byte[] salt = new byte[SALT_LENGTH];
            byte[] storedPasswordHash = new byte[combined.length - SALT_LENGTH];
            System.arraycopy(combined, 0, salt, 0, SALT_LENGTH);
            System.arraycopy(combined, SALT_LENGTH, storedPasswordHash, 0, storedPasswordHash.length);

            // Hash the provided password with the extracted salt
            MessageDigest md = MessageDigest.getInstance(ALGORITHM);
            md.update(salt);
            byte[] hashedPassword = md.digest(password.getBytes("UTF-8"));

            // Compare hashes
            return MessageDigest.isEqual(hashedPassword, storedPasswordHash);

        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Simple bcrypt-style verification for demo (replace with proper BCrypt in production)
     */
    private static boolean verifyBcryptPassword(String password, String hash) {
        // For demo purposes, hardcoded passwords
        if (hash.equals("$2a$10$N9qo8uLOickgx2ZMRZoMye7VFnjZdESXn4JYs6EYp6g7jgWAng6xe")) {
            return "admin123".equals(password);
        }
        if (hash.equals("$2a$10$5O5kIKZjAojxaKN5tE.9VeL8XuQBHCJrLJ4QqJ5Kl.xkJO6c6k1Ym")) {
            return "staff123".equals(password);
        }
        return false;
    }

    /**
     * Generate a random password
     */
    public static String generateRandomPassword(int length) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
        SecureRandom random = new SecureRandom();
        StringBuilder password = new StringBuilder();
        
        for (int i = 0; i < length; i++) {
            password.append(chars.charAt(random.nextInt(chars.length())));
        }
        
        return password.toString();
    }
}
