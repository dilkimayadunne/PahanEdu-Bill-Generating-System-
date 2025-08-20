// Shared Notification System using SweetAlert2 and Toastr
class NotificationManager {
    constructor() {
        // Load SweetAlert2 and Toastr CSS/JS if not already loaded
        this.loadLibraries();
    }

    loadLibraries() {
        // Load SweetAlert2
        if (!window.Swal) {
            const swalCSS = document.createElement('link');
            swalCSS.rel = 'stylesheet';
            swalCSS.href = 'https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css';
            document.head.appendChild(swalCSS);

            const swalJS = document.createElement('script');
            swalJS.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
            document.head.appendChild(swalJS);
        }

        // Load Toastr
        if (!window.toastr) {
            const toastrCSS = document.createElement('link');
            toastrCSS.rel = 'stylesheet';
            toastrCSS.href = 'https://cdnjs.cloudflare.com/ajax/libs/toastr.js/latest/toastr.min.css';
            document.head.appendChild(toastrCSS);

            // Add custom CSS for better positioning
            const customCSS = document.createElement('style');
            customCSS.textContent = `
                .toast-bottom-right {
                    bottom: 20px !important;
                    right: 20px !important;
                    position: fixed !important;
                    z-index: 10000 !important;
                }
                #toast-container > div {
                    border-radius: 8px !important;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
                    min-width: 300px !important;
                    max-width: 400px !important;
                    margin-bottom: 10px !important;
                }
            `;
            document.head.appendChild(customCSS);

            // Load jQuery if not present
            if (!window.jQuery) {
                const jqueryJS = document.createElement('script');
                jqueryJS.src = 'https://code.jquery.com/jquery-3.6.0.min.js';
                jqueryJS.onload = () => {
                    this.loadToastr();
                };
                document.head.appendChild(jqueryJS);
            } else {
                this.loadToastr();
            }
        }
    }

    loadToastr() {
        if (!window.toastr && window.jQuery) {
            const toastrJS = document.createElement('script');
            toastrJS.src = 'https://cdnjs.cloudflare.com/ajax/libs/toastr.js/latest/toastr.min.js';
            toastrJS.onload = () => {
                this.configureToastr();
            };
            document.head.appendChild(toastrJS);
        } else if (window.toastr) {
            this.configureToastr();
        }
    }

    configureToastr() {
        if (window.toastr) {
            toastr.options = {
                closeButton: true,
                debug: false,
                newestOnTop: true,
                progressBar: true,
                positionClass: "toast-bottom-right",
                preventDuplicates: false,
                onclick: null,
                showDuration: "300",
                hideDuration: "1000",
                timeOut: "5000",
                extendedTimeOut: "1000",
                showEasing: "swing",
                hideEasing: "linear",
                showMethod: "fadeIn",
                hideMethod: "fadeOut",
                toastClass: "custom-toast",
                iconClasses: {
                    error: 'toast-error',
                    info: 'toast-info',
                    success: 'toast-success',
                    warning: 'toast-warning'
                }
            };
        }
        }
    // Toast notifications (for quick feedback)
    showToast(message, type) {
        type = type || 'info';
        
        // Simple retry mechanism
        let retryCount = 0;
        const attemptToast = () => {
            if (window.toastr && window.jQuery) {
                switch(type) {
                    case 'success':
                        toastr.success(message);
                        break;
                    case 'error':
                    case 'danger':
                        toastr.error(message);
                        break;
                    case 'warning':
                        toastr.warning(message);
                        break;
                    case 'info':
                    default:
                        toastr.info(message);
                        break;
                }
            } else if (retryCount < 5) {
                retryCount++;
                setTimeout(attemptToast, 200 * retryCount);
            } else {
                // Fallback to basic alert
                this.showBasicAlert(message, type);
            }
        };
        
        attemptToast();
    }

    // Modal alerts (for important messages)
    showAlert(title, message, type = 'info') {
        if (window.Swal) {
            const config = {
                title: title,
                text: message,
                icon: type === 'danger' ? 'error' : type,
                confirmButtonText: 'OK',
                customClass: {
                    confirmButton: 'btn btn-primary'
                },
                buttonsStyling: false
            };

            Swal.fire(config);
        } else {
            // Fallback to basic alert
            alert(`${title}: ${message}`);
        }
    }

    // Confirmation dialogs
    async showConfirmation(title, message, confirmText = 'Yes', cancelText = 'No') {
        if (window.Swal) {
            const result = await Swal.fire({
                title: title,
                text: message,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: confirmText,
                cancelButtonText: cancelText,
                customClass: {
                    confirmButton: 'btn btn-danger me-2',
                    cancelButton: 'btn btn-secondary'
                },
                buttonsStyling: false
            });
            return result.isConfirmed;
        } else {
            // Fallback to basic confirm
            return confirm(`${title}\n${message}`);
        }
    }

    // Success notification
    showSuccess(message, title = 'Success!') {
        this.showToast(message, 'success');
    }

    // Error notification
    showError(message, title = 'Error!') {
        this.showToast(message, 'error');
    }

    // Warning notification
    showWarning(message, title = 'Warning!') {
        this.showToast(message, 'warning');
    }

    // Info notification
    showInfo(message, title = 'Info') {
        this.showToast(message, 'info');
    }

    // Fallback basic alert system
    showBasicAlert(message, type) {
        const alertHtml = `
            <div class="alert alert-${type === 'danger' ? 'danger' : type} alert-dismissible fade show" role="alert" style="position: fixed; bottom: 20px; right: 20px; z-index: 9999; min-width: 300px; max-width: 400px;">
                <strong>${type.charAt(0).toUpperCase() + type.slice(1)}!</strong> ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', alertHtml);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            const alerts = document.querySelectorAll('.alert');
            alerts.forEach(alert => {
                if (alert.textContent.includes(message)) {
                    alert.remove();
                }
            });
        }, 5000);
    }

    // Loading spinner
    showLoading(title = 'Loading...') {
        if (window.Swal) {
            Swal.fire({
                title: title,
                allowOutsideClick: false,
                allowEscapeKey: false,
                showConfirmButton: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });
        }
    }

    // Hide loading
    hideLoading() {
        if (window.Swal) {
            Swal.close();
        }
    }

    // Process response and show appropriate notification
    handleResponse(response, successMessage = 'Operation completed successfully!') {
        if (response.success !== false) {
            this.showSuccess(successMessage);
        } else {
            this.showError(response.error || 'An error occurred');
        }
    }

    // Handle API errors
    handleApiError(error, defaultMessage = 'An unexpected error occurred') {
        console.error('API Error:', error);
        
        if (error.response) {
            // Server responded with error
            error.response.json().then(data => {
                this.showError(data.error || defaultMessage);
            }).catch(() => {
                this.showError(defaultMessage);
            });
        } else {
            // Network or other error
            this.showError(defaultMessage);
        }
    }
}

// Create global instance
window.notifications = new NotificationManager();
