package com.pahanaedu.test;

import org.junit.jupiter.api.*;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import io.github.bonigarcia.wdm.WebDriverManager;
import java.time.Duration;

public class CustomerTest {
    private WebDriver driver;
    private String baseUrl = "http://localhost:8080/pahana-education/";
    private WebDriverWait wait;

    @BeforeAll
    public static void setupClass() {
        WebDriverManager.chromedriver().setup();
    }

    @BeforeEach
    public void setup() {
        driver = new ChromeDriver();
        driver.manage().window().maximize();
        wait = new WebDriverWait(driver, Duration.ofSeconds(10));
        
        // Login before each test
        login();
    }

    private void login() {
        driver.get(baseUrl + "login.jsp");
        driver.findElement(By.id("username")).sendKeys("admin");
        driver.findElement(By.id("password")).sendKeys("admin123");
        driver.findElement(By.className("btn-login")).click();
        wait.until(ExpectedConditions.urlContains("dashboard.jsp"));
    }

    @Test
    public void testAddCustomer() {
        try {
            String testEmail = "test3@example.com";
            driver.get(baseUrl + "customers.jsp");
            wait.until(ExpectedConditions.presenceOfElementLocated(By.id("customersTable")));
            
            deleteCustomerIfExists(testEmail);
            addNewCustomer(testEmail);
            verifyCustomerExists(testEmail);
        } catch (Exception e) {
            e.printStackTrace();
            Assertions.fail("Add customer test failed: " + e.getMessage());
        }
    }

    private void deleteCustomerIfExists(String email) throws InterruptedException {
        try {
            WebElement existingCustomer = driver.findElement(
                By.xpath("//table[@id='customersTable']//td[text()='" + email + "']/..//button[contains(@class, 'delete-btn')]"));
            existingCustomer.click();
            wait.until(ExpectedConditions.alertIsPresent()).accept();
            Thread.sleep(1000);
            driver.navigate().refresh();
            wait.until(ExpectedConditions.presenceOfElementLocated(By.id("customersTable")));
        } catch (Exception ignored) {}
    }

    private void addNewCustomer(String email) throws InterruptedException {
        wait.until(ExpectedConditions.elementToBeClickable(
            By.cssSelector("button[data-bs-target='#customerModal']"))).click();

        WebElement modal = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("customerModal")));
        Thread.sleep(500);

        fillCustomerForm(modal, email);
        saveAndCloseModal(modal);
    }

    private void fillCustomerForm(WebElement modal, String email) {
        modal.findElement(By.id("customerName")).sendKeys("Test Customer");
        modal.findElement(By.id("customerPhone")).sendKeys("1234567890");
        modal.findElement(By.id("customerEmail")).sendKeys(email);
        modal.findElement(By.id("customerAddress")).sendKeys("Test Address");
    }

    private void saveAndCloseModal(WebElement modal) throws InterruptedException {
        modal.findElement(By.cssSelector("button[onclick='saveCustomer()']")).click();

        try {
            wait.until(ExpectedConditions.invisibilityOfElementLocated(By.id("customerModal")));
        } catch (Exception e) {
            modal.findElement(By.cssSelector("button.btn-close")).click();
            wait.until(ExpectedConditions.invisibilityOfElementLocated(By.id("customerModal")));
        }

        Thread.sleep(1000);
        driver.navigate().refresh();
    }

    private void verifyCustomerExists(String email) throws InterruptedException {
        wait.until(ExpectedConditions.presenceOfElementLocated(By.id("customersTable")));
        boolean found = false;

        for (int i = 0; i < 3; i++) {
            try {
                WebElement table = wait.until(ExpectedConditions.presenceOfElementLocated(By.id("customersTable")));
                found = table.findElements(By.tagName("td")).stream()
                    .anyMatch(cell -> cell.getText().equals(email));
                if (found) break;

                Thread.sleep(1000);
                driver.navigate().refresh();
            } catch (Exception ignored) {
                Thread.sleep(1000);
                driver.navigate().refresh();
            }
        }

        Assertions.assertTrue(found, "Customer with email " + email + " should appear in the table");
    }

    @AfterEach
    public void cleanup() {
        if (driver != null) {
            driver.quit();
        }
    }
}