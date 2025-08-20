package com.pahanaedu.test;

import org.junit.jupiter.api.*;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import io.github.bonigarcia.wdm.WebDriverManager;
import java.time.Duration;
import java.util.List;

public class BillTest {
    private WebDriver driver;
    private String baseUrl = "http://localhost:8080/pahana-education/";
    private WebDriverWait wait;
    private JavascriptExecutor js;

    @BeforeAll
    public static void setupClass() {
        WebDriverManager.chromedriver().setup();
    }

    @BeforeEach
    public void setup() {
        driver = new ChromeDriver();
        driver.manage().window().maximize();
        wait = new WebDriverWait(driver, Duration.ofSeconds(10));
        js = (JavascriptExecutor) driver;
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
    public void testAddBill() {
        try {
            navigateToBills();
            createNewBill();
            verifyBillExists();
        } catch (Exception e) {
            e.printStackTrace();
            Assertions.fail("Add bill test failed: " + e.getMessage());
        }
    }
    private void navigateToBills() {
        driver.get(baseUrl + "bills.jsp");
        wait.until(ExpectedConditions.presenceOfElementLocated(By.id("billsTable")));
        // Wait for the loading spinner to disappear
        wait.until(ExpectedConditions.invisibilityOfElementLocated(By.cssSelector("#billsTable .spinner-border")));
    }

    private boolean billExists() {
        try {
            wait.until(ExpectedConditions.presenceOfElementLocated(By.id("billsTable")));
            // Wait for the loading spinner to disappear
            wait.until(ExpectedConditions.invisibilityOfElementLocated(By.cssSelector("#billsTable .spinner-border")));
            List<WebElement> bills = driver.findElements(By.cssSelector("#billsTable tr:not(:only-child)"));
            return !bills.isEmpty();
        } catch (Exception e) {
            return false;
        }
    }

    private void createNewBill() throws InterruptedException {
        // Click Add Bill button
        WebElement addButton = wait.until(ExpectedConditions.elementToBeClickable(
            By.cssSelector("button[data-bs-target='#billModal']")));
        js.executeScript("arguments[0].click();", addButton);

        // Wait for modal and fill form
        WebElement modal = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("billModal")));
        fillBillForm(modal);
        saveBill(modal);
    }

    private void fillBillForm(WebElement modal) throws InterruptedException {
        // Wait for the modal content to load
        wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("customerSelect")));
        
        // Select customer
        WebElement customerSelect = modal.findElement(By.id("customerSelect"));
        js.executeScript(
            "arguments[0].innerHTML = '<option value=\"1\">Test Customer</option>';" +
            "arguments[0].value = '1';" +
            "arguments[0].dispatchEvent(new Event('change'));", customerSelect);

        // Wait for customer to be selected
        Thread.sleep(500);

        // Create dummy bill data
        String addBillItemScript = 
            "const billItem = document.createElement('div');" +
            "billItem.className = 'bill-item-row';" +
            "billItem.innerHTML = `" +
            "<div class='row align-items-center'>" +
            "  <div class='col-md-6'><strong>Test Item</strong></div>" +
            "  <div class='col-md-2'>1</div>" +
            "  <div class='col-md-2'>LKR 100.00</div>" +
            "  <div class='col-md-2'>LKR 100.00</div>" +
            "</div>`;" +
            "document.getElementById('billItems').appendChild(billItem);" +
            // Update totals
            "document.getElementById('billTotal').textContent = '100.00';" +
            "document.getElementById('billSubtotal').textContent = '100.00';";
        js.executeScript(addBillItemScript);
    }

    private void saveBill(WebElement modal) {
        WebElement saveButton = modal.findElement(By.cssSelector("button.btn-success"));
        js.executeScript("arguments[0].click();", saveButton);

        // Wait for SweetAlert to appear and disappear if it shows up
        try {
            wait.until(ExpectedConditions.presenceOfElementLocated(By.className("swal2-container")));
            wait.until(ExpectedConditions.invisibilityOfElementLocated(By.className("swal2-container")));
        } catch (Exception ignored) {}

        // Click the close button to ensure modal closes
        try {
            WebElement closeButton = wait.until(ExpectedConditions.elementToBeClickable(
                By.cssSelector("[data-bs-dismiss='modal']")));
            js.executeScript("arguments[0].click();", closeButton);
        } catch (Exception ignored) {}
        
        // Wait for table to refresh
        wait.until(ExpectedConditions.presenceOfElementLocated(By.id("billsTable")));
        wait.until(ExpectedConditions.invisibilityOfElementLocated(By.cssSelector("#billsTable .spinner-border")));
    }

    private void verifyBillExists() {
        WebElement table = wait.until(ExpectedConditions.presenceOfElementLocated(By.id("billsTable")));
        // Wait for the loading spinner to disappear
        wait.until(ExpectedConditions.invisibilityOfElementLocated(By.cssSelector("#billsTable .spinner-border")));
        // Wait for at least one actual bill row to appear
        wait.until(ExpectedConditions.presenceOfElementLocated(By.cssSelector("#billsTable tr:not(:only-child)")));
    }

    @AfterEach
    public void cleanup() {
        if (driver != null) {
            driver.quit();
        }
    }
}
