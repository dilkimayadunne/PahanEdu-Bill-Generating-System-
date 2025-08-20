package com.pahanaedu.test;

import org.junit.jupiter.api.*;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.Alert;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import io.github.bonigarcia.wdm.WebDriverManager;
import java.time.Duration;

public class ItemTest {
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
    public void testAddItem() {
        try {
            String testName = "Test Item";
            navigateToItems();
            addNewItem(testName);
            verifyItemExists(testName);
        } catch (Exception e) {
            e.printStackTrace();
            Assertions.fail("Add item test failed: " + e.getMessage());
        }
    }

    @Test
    public void testEditItem() {
        try {
            String originalName = "Test Item";
            String editedName = "Edited Item";
            
            navigateToItems();
            
            // Make sure we have an item to edit
            if (!itemExists(originalName)) {
                addNewItem(originalName);
            }
            
            editItem(originalName, editedName);
            verifyItemExists(editedName);
        } catch (Exception e) {
            e.printStackTrace();
            Assertions.fail("Edit item test failed: " + e.getMessage());
        }
    }

    private void navigateToItems() {
        driver.get(baseUrl + "items.jsp");
        wait.until(ExpectedConditions.presenceOfElementLocated(By.id("itemsTable")));
    }

    private boolean itemExists(String name) {
        try {
            wait.until(ExpectedConditions.presenceOfElementLocated(By.id("itemsTable")));
            return !driver.findElements(By.xpath("//table[@id='itemsTable']//td[text()='" + name + "']")).isEmpty();
        } catch (Exception e) {
            return false;
        }
    }

    private void addNewItem(String name) throws InterruptedException {
        // Wait for any SweetAlert to disappear
        try {
            wait.until(ExpectedConditions.invisibilityOfElementLocated(By.className("swal2-container")));
        } catch (Exception ignored) {}

        WebElement addButton = wait.until(ExpectedConditions.elementToBeClickable(
            By.cssSelector("button[data-bs-target='#itemModal']")));
        ((JavascriptExecutor) driver).executeScript("arguments[0].click();", addButton);

        WebElement modal = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("itemModal")));
        Thread.sleep(500);

        fillItemForm(modal, name);
        saveAndCloseModal(modal);
    }

    private void fillItemForm(WebElement modal, String name) {
        modal.findElement(By.id("itemName")).sendKeys(name);
        modal.findElement(By.id("itemDescription")).sendKeys("Test Description");
        modal.findElement(By.id("itemPrice")).sendKeys("100");
        modal.findElement(By.id("itemQuantity")).sendKeys("10");
    }

    private void editItem(String originalName, String newName) throws InterruptedException {
        // Ensure the table is fully loaded
        WebElement table = wait.until(ExpectedConditions.presenceOfElementLocated(By.id("itemsTable")));
        
        // Find and click edit button using JavaScript
        WebElement row = table.findElement(By.xpath(".//td[text()='" + originalName + "']/.."));
        WebElement editButton = row.findElement(By.cssSelector("button.btn-warning"));
        ((JavascriptExecutor) driver).executeScript("arguments[0].click();", editButton);

        WebElement modal = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("editItemModal")));
        Thread.sleep(500);

        // Clear and fill form
        WebElement nameField = modal.findElement(By.id("editItemName"));
        nameField.clear();
        nameField.sendKeys(newName);

        // Save changes
        WebElement saveButton = modal.findElement(By.cssSelector("button[onclick='updateItem()']"));
        ((JavascriptExecutor) driver).executeScript("arguments[0].click();", saveButton);

        // Wait for SweetAlert to appear and disappear
        try {
            wait.until(ExpectedConditions.presenceOfElementLocated(By.className("swal2-container")));
            wait.until(ExpectedConditions.invisibilityOfElementLocated(By.className("swal2-container")));
        } catch (Exception ignored) {}

        // Wait for modal to close
        wait.until(ExpectedConditions.invisibilityOfElementLocated(By.id("editItemModal")));

        Thread.sleep(1000);
        driver.navigate().refresh();
        wait.until(ExpectedConditions.presenceOfElementLocated(By.id("itemsTable")));
    }

    private void saveAndCloseModal(WebElement modal) throws InterruptedException {
        WebElement saveButton = modal.findElement(By.cssSelector("button[onclick='saveItem()']"));
        ((JavascriptExecutor) driver).executeScript("arguments[0].click();", saveButton);

        // Wait for SweetAlert to appear and disappear
        try {
            wait.until(ExpectedConditions.presenceOfElementLocated(By.className("swal2-container")));
            wait.until(ExpectedConditions.invisibilityOfElementLocated(By.className("swal2-container")));
        } catch (Exception ignored) {}

        // Wait for modal to close
        wait.until(ExpectedConditions.invisibilityOfElementLocated(By.id("itemModal")));

        // Give time for the table to update
        Thread.sleep(1000);
        driver.navigate().refresh();
        wait.until(ExpectedConditions.presenceOfElementLocated(By.id("itemsTable")));
    }

    private void verifyItemExists(String name) throws InterruptedException {
        wait.until(ExpectedConditions.presenceOfElementLocated(By.id("itemsTable")));
        boolean found = false;

        for (int i = 0; i < 3; i++) {
            try {
                WebElement table = wait.until(ExpectedConditions.presenceOfElementLocated(By.id("itemsTable")));
                found = !table.findElements(By.xpath(".//td[text()='" + name + "']")).isEmpty();
                if (found) break;

                Thread.sleep(1000);
                driver.navigate().refresh();
            } catch (Exception e) {
                Thread.sleep(1000);
                driver.navigate().refresh();
            }
        }

        Assertions.assertTrue(found, "Item with name '" + name + "' should appear in the table");
    }

    @AfterEach
    public void cleanup() {
        if (driver != null) {
            driver.quit();
        }
    }
}
