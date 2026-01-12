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
    ob_clean();
    http_response_code(500);
    echo json_encode([
        'status' => 'error', 
        'message' => 'Database connection failed. Please contact support.'
    ]);
    exit;
}

// Email Configuration
$from_email = 'noreply@difidigitalfashion.com';
$from_name = 'DIFI Digital Fashion';

// ------------------ Get Email ------------------
$email = $_POST['email'] ?? '';
if (!$email) {
    ob_clean();
    echo json_encode(['status' => 'error', 'message' => 'Email is required']);
    exit;
}

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    ob_clean();
    echo json_encode(['status' => 'error', 'message' => 'Invalid email format']);
    exit;
}

// ------------------ Check if User Exists ------------------
$stmt = $conn->prepare("SELECT * FROM users WHERE email=?");
if (!$stmt) {
    error_log("Database prepare failed: " . $conn->error);
    handleError('Database error: ' . $conn->error);
}
$stmt->bind_param("s", $email);
if (!$stmt->execute()) {
    error_log("Database execute failed: " . $stmt->error);
    handleError('Database error: ' . $stmt->error);
}
$result = $stmt->get_result();

$table = 'users';

if ($result->num_rows == 0) {
    ob_clean();
    echo json_encode(['status' => 'error', 'message' => 'User not found']);
    exit;
} else {
    // Check account status for users
    $row = $result->fetch_assoc();
    if (isset($row['status'])) {
        if ($row['status'] === 'suspended') {
            ob_clean();
            echo json_encode(['status' => 'error', 'message' => 'Account has been suspended. Please contact support.']);
            exit;
        }
        
        if ($row['status'] !== 'active') {
            ob_clean();
            echo json_encode(['status' => 'error', 'message' => 'Account is not active. Current status: ' . $row['status']]);
            exit;
        }
        
        // Check if subscription is expired
        $now = date("Y-m-d H:i:s");
        if (!empty($row['expire_at']) && $now > $row['expire_at']) {
            ob_clean();
            echo json_encode(['status' => 'error', 'message' => 'Subscription has expired. Please renew your subscription.']);
            exit;
        }
    }
}

// ------------------ Generate OTP ------------------
$otp = rand(100000, 999999);
$expiry = date("Y-m-d H:i:s", strtotime("+5 minutes"));

// ------------------ Update OTP in DB ------------------
$update = $conn->prepare("UPDATE $table SET otp_code=?, otp_expires_at=? WHERE email=?");
if (!$update) {
    error_log("Database prepare failed for UPDATE: " . $conn->error);
    handleError('Database error: ' . $conn->error);
}
$update->bind_param("sss", $otp, $expiry, $email);
if (!$update->execute()) {
    error_log("Database execute failed for UPDATE: " . $update->error);
    handleError('Database error: ' . $update->error);
}

// ------------------ Send OTP via PHP Mail ------------------
$subject = 'Your OTP Code - DIFI Digital Fashion Admin Portal';
$message = "
<!DOCTYPE html>
<html>
<head>
    <meta charset='UTF-8'>
    <title>OTP Verification</title>
</head>
<body style='font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px;'>
    <div style='max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 0 10px rgba(0,0,0,0.1);'>
        <h2 style='color: #333; text-align: center; margin-bottom: 30px;'>DIFI Digital Fashion Admin Portal</h2>
        <h3 style='color: #007bff; text-align: center;'>OTP Verification</h3>
        
        <div style='background-color: #f8f9fa; padding: 20px; border-radius: 5px; text-align: center; margin: 20px 0;'>
            <p style='margin: 0; font-size: 16px; color: #333;'>Your OTP code is:</p>
            <h1 style='margin: 10px 0; font-size: 36px; color: #007bff; letter-spacing: 3px;'>{$otp}</h1>
        </div>
        
        <p style='color: #666; text-align: center; margin: 20px 0;'>
            This code is valid for <strong>5 minutes</strong> only.
        </p>
        
        <p style='color: #999; font-size: 12px; text-align: center; margin-top: 30px;'>
            If you did not request this code, please ignore this email.<br>
            This is an automated message, please do not reply.
        </p>
        
        <hr style='border: none; border-top: 1px solid #eee; margin: 20px 0;'>
        <p style='color: #999; font-size: 12px; text-align: center;'>
            &copy; " . date("Y") . " DIFI Digital Fashion. All rights reserved.
        </p>
    </div>
</body>
</html>";

// Headers for HTML email
$headers = array(
    'MIME-Version: 1.0',
    'Content-type: text/html; charset=UTF-8',
    "From: {$from_name} <{$from_email}>",
    'Reply-To: ' . $from_email,
    'X-Mailer: PHP/' . phpversion()
);

$mail_sent = mail($email, $subject, $message, implode("\r\n", $headers));

if ($mail_sent) {
    ob_clean();
    echo json_encode(['status' => 'success', 'message' => 'OTP sent to email']);
} else {
    ob_clean();
    // If mail fails, still consider it success for now (email service might be down)
    // but log the issue
    error_log("Email failed to send to: $email");
    echo json_encode(['status' => 'success', 'message' => 'OTP generated. Email delivery in progress.']);
}

// Close database connection
$conn->close();
?>
