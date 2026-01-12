<?php
// ------------------ Error Handling ------------------
ini_set('display_errors', 0); // Disable HTML error output
ini_set('log_errors', 1);
error_reporting(E_ALL);

// Start output buffering to catch any unexpected output
ob_start();

// ------------------ CORS Headers ------------------
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// ------------------ Error Handler Function ------------------
function handleError($message)
{
    ob_clean(); // Clear any buffered output
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $message]);
    exit;
}

// ------------------ Set Error Handler ------------------
set_error_handler(function ($severity, $message, $file, $line) {
    error_log("PHP Error: $message in $file:$line");
    handleError("Server error: " . $message);
});

// Set exception handler
set_exception_handler(function ($e) {
    error_log("Exception: " . $e->getMessage());
    handleError("Server error: " . $e->getMessage());
});

// Register shutdown function to catch fatal errors
register_shutdown_function(function() {
    $error = error_get_last();
    if ($error !== null) {
        error_log("Fatal error: " . $error['message'] . " in " . $error['file'] . ":" . $error['line']);
    }
});

// ------------------ Connect to Database ------------------
require_once 'db.php';

// Check if database connection succeeded
if (!isset($conn) || !$conn) {
    handleError('Database connection not established');
}

// ------------------ Get Email & OTP ------------------
$email = $_POST['email'] ?? '';
$otp_input = $_POST['otp'] ?? '';

if (!$email || !$otp_input) {
    ob_clean();
    echo json_encode(['status' => 'error', 'message' => 'Email and OTP are required']);
    exit;
}

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    ob_clean();
    echo json_encode(['status' => 'error', 'message' => 'Invalid email format']);
    exit;
}

// Validate OTP format (6 digits)
if (!preg_match('/^\d{6}$/', $otp_input)) {
    ob_clean();
    echo json_encode(['status' => 'error', 'message' => 'OTP must be 6 digits']);
    exit;
}

// ------------------ Verify OTP ------------------
$table = 'users';
$stmt = $conn->prepare("SELECT * FROM users WHERE email=? AND otp_code=?");
if (!$stmt) {
    error_log("Database prepare failed: " . $conn->error);
    handleError('Database error: ' . $conn->error);
}
$stmt->bind_param("ss", $email, $otp_input);
if (!$stmt->execute()) {
    error_log("Database execute failed: " . $stmt->error);
    handleError('Database error: ' . $stmt->error);
}
$result = $stmt->get_result();

if ($result->num_rows == 0) {
    ob_clean();
    echo json_encode(['status' => 'error', 'message' => 'Invalid OTP']);
    exit;
}

$user = $result->fetch_assoc();
$now = date("Y-m-d H:i:s");

// Check if OTP has expired
if ($now > $user['otp_expires_at']) {
    ob_clean();
    echo json_encode(['status' => 'error', 'message' => 'OTP expired']);
    exit;
}

// Check if user account status is active
if (isset($user['status'])) {
    if ($user['status'] === 'suspended') {
        ob_clean();
        echo json_encode(['status' => 'error', 'message' => 'Account has been suspended. Please contact support.']);
        exit;
    }
    
    if ($user['status'] !== 'active') {
        ob_clean();
        echo json_encode(['status' => 'error', 'message' => 'Account is not active. Current status: ' . $user['status']]);
        exit;
    }
    
    // Check if subscription has expired
    if (!empty($user['expire_at'])) {
        if ($now > $user['expire_at']) {
            ob_clean();
            echo json_encode(['status' => 'error', 'message' => 'Subscription has expired. Please renew your subscription.']);
            exit;
        }
    }
}

// ------------------ Clear OTP from DB ------------------
$update = $conn->prepare("UPDATE $table SET otp_code=NULL, otp_expires_at=NULL WHERE email=?");
if (!$update) {
    handleError('Database update failed');
}
$update->bind_param("s", $email);
$update->execute();

// ------------------ Return User Info ------------------
// Normalize response
$role = $user['role'] ?? 'sub-executive';
$name = $user['Name'] ?? ($user['name'] ?? 'User');
$hid = $user['HID'] ?? ($user['hid'] ?? 0);
$accountStatus = $user['status'] ?? 'unknown';
$expireAt = $user['expire_at'] ?? null;

// Calculate days until subscription expires
$daysUntilExpiry = null;
if ($expireAt) {
    $expiryDate = new DateTime($expireAt);
    $today = new DateTime($now);
    $interval = $today->diff($expiryDate);
    $daysUntilExpiry = $interval->days;
}

ob_clean();
echo json_encode([
    'status' => 'success',
    'message' => 'OTP verified successfully',
    'role' => $role,
    'name' => $name,
    'hid' => $hid,
    'accountStatus' => $accountStatus,
    'expireAt' => $expireAt,
    'daysUntilExpiry' => $daysUntilExpiry
]);

// Close database connection
$conn->close();
?>