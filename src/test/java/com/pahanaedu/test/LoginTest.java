package com.pahanaedu.test;

import org.junit.jupiter.api.*;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import io.github.bonigarcia.wdm.WebDriverManager;

/**
 * Simple Login Test for Pahana Education System
 * This class tests the basic login functionality
 */
public class LoginTest {
    
    // Declare the WebDriver
    private WebDriver driver;
    
    // Base URL of your application
    private String baseUrl = "http://localhost:8080/pahana-education/";
    
    @BeforeAll
    public static void setupClass() {
        // Setup ChromeDriver using WebDriverManager
        // This will automatically download and setup the correct Chrome driver
        WebDriverManager.chromedriver().setup();
    }
    
    @BeforeEach
    public void setup() {
        // Create a new Chrome browser instance before each test
        driver = new ChromeDriver();
        
        // Make the browser full screen
        driver.manage().window().maximize();
    }
    
    @Test
    public void testSuccessfulLogin() {
        try {
            // 1. Navigate to the login page
            driver.get(baseUrl + "login.jsp");
            
            // 2. Find the username input field and enter the username
            WebElement usernameField = driver.findElement(By.id("username"));
            usernameField.sendKeys("admin");
            
            // 3. Find the password input field and enter the password
            WebElement passwordField = driver.findElement(By.id("password"));
            passwordField.sendKeys("admin123");
            
            // 4. Find and click the login button
            WebElement loginButton = driver.findElement(By.className("btn-login"));
            loginButton.click();
            
            // 5. Wait for 2 seconds to allow the page to load
            Thread.sleep(2000);
            
            // 6. Check if we are redirected to the dashboard
            String currentUrl = driver.getCurrentUrl();
            Assertions.assertTrue(currentUrl.contains("dashboard.jsp"), 
                "Should be redirected to dashboard after successful login");
            
        } catch (Exception e) {
            // If any error occurs, print it and fail the test
            e.printStackTrace();
            Assertions.fail("Login test failed: " + e.getMessage());
        }
    }
    
    @Test
    public void testFailedLogin() {
        try {
            // 1. Navigate to the login page
            driver.get(baseUrl + "login.jsp");
            
            // 2. Enter wrong username and password
            driver.findElement(By.id("username")).sendKeys("wronguser");
            driver.findElement(By.id("password")).sendKeys("wrongpass");
            
            // 3. Click login button
            driver.findElement(By.className("btn-login")).click();
            
            // 4. Wait for error message to appear
            Thread.sleep(2000);
            
            // 5. Check if we're still on the login page
            String currentUrl = driver.getCurrentUrl();
            Assertions.assertTrue(currentUrl.contains("login.jsp"), 
                "Should stay on login page after failed login");
            
        } catch (Exception e) {
            e.printStackTrace();
            Assertions.fail("Failed login test failed: " + e.getMessage());
        }
    }
    
    @AfterEach
    public void teardown() {
        // Close the browser after each test
        if (driver != null) {
            driver.quit();
        }
    }
}
