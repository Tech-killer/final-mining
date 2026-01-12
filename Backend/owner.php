<?php
// ==================== ERROR HANDLING ====================
ini_set('display_errors', 0);
ini_set('log_errors', 1);
error_reporting(E_ALL);

ob_start();

// ==================== CORS HEADERS ====================
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// ==================== ERROR HANDLER ====================
function handleError($message, $code = 500)
{
    ob_clean();
    http_response_code($code);
    echo json_encode(['status' => 'error', 'message' => $message]);
    exit;
}

set_error_handler(function ($severity, $message, $file, $line) {
    error_log("PHP Error: $message in $file:$line");
    handleError("Server error: " . $message);
});

set_exception_handler(function ($e) {
    error_log("Exception: " . $e->getMessage());
    handleError("Server error: " . $e->getMessage());
});

register_shutdown_function(function() {
    $error = error_get_last();
    if ($error !== null) {
        error_log("Fatal error: " . $error['message'] . " in " . $error['file'] . ":" . $error['line']);
    }
});

// ==================== DATABASE CONNECTION ====================
require_once 'db.php';

if (!isset($conn) || !$conn) {
    ob_clean();
    http_response_code(500);
    echo json_encode([
        'status' => 'error', 
        'message' => 'Database connection failed'
    ]);
    exit;
}

// ==================== GET REQUEST - Fetch Data ====================
if ($_SERVER['REQUEST_METHOD'] == 'GET') {
    $action = $_GET['action'] ?? '';
    $id = $_GET['id'] ?? '';

    // Get plans
    if ($action === 'plans') {
        $plans = [
            [
                'id' => 'basic',
                'name' => 'Basic Plan',
                'price' => 99,
                'duration' => '1 month',
                'features' => ['Up to 5 TRFs', 'Basic Support', '1 Admin User']
            ],
            [
                'id' => 'professional',
                'name' => 'Professional Plan',
                'price' => 299,
                'duration' => '1 month',
                'features' => ['Up to 50 TRFs', 'Priority Support', '5 Admin Users']
            ],
            [
                'id' => 'enterprise',
                'name' => 'Enterprise Plan',
                'price' => 999,
                'duration' => '1 month',
                'features' => ['Unlimited TRFs', '24/7 Support', 'Unlimited Admin Users']
            ]
        ];
        ob_clean();
        echo json_encode(['status' => 'success', 'plans' => $plans]);
        exit;
    }

    // Get single company by ID
    if ($action === 'company' && !empty($id)) {
        $stmt = $conn->prepare("SELECT id, HID, Name, email, role, status, expire_at, created_at FROM users WHERE id = ? AND role = 'company_owner'");
        if (!$stmt) {
            error_log("Database prepare failed: " . $conn->error);
            handleError('Database error: ' . $conn->error);
        }

        $stmt->bind_param("i", $id);
        if (!$stmt->execute()) {
            error_log("Database execute failed: " . $stmt->error);
            handleError('Database error: ' . $stmt->error);
        }

        $result = $stmt->get_result();
        $company = $result->fetch_assoc();

        if (!$company) {
            handleError('Company not found', 404);
        }

        ob_clean();
        echo json_encode(['status' => 'success', 'company' => $company]);
        exit;
    }

    // Get all companies (default action or no action)
    $stmt = $conn->prepare("SELECT id, HID, Name, email, role, status, expire_at, created_at FROM users WHERE role = 'company_owner' ORDER BY created_at DESC");
    if (!$stmt) {
        error_log("Database prepare failed: " . $conn->error);
        handleError('Database error: ' . $conn->error);
    }

    if (!$stmt->execute()) {
        error_log("Database execute failed: " . $stmt->error);
        handleError('Database error: ' . $stmt->error);
    }

    $result = $stmt->get_result();
    $companies = [];

    while ($row = $result->fetch_assoc()) {
        $companies[] = $row;
    }

    ob_clean();
    echo json_encode([
        'status' => 'success',
        'companies' => $companies,
        'count' => count($companies)
    ]);
    exit;
}

// ==================== POST REQUEST - Create Company Owner ====================
if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    // Validate required fields
    $required_fields = ['company_name', 'owner_email', 'owner_name', 'expire_at', 'admin_id'];
    foreach ($required_fields as $field) {
        if (!isset($input[$field]) || empty($input[$field])) {
            handleError("Missing required field: $field", 400);
        }
    }

    $company_name = trim($input['company_name']);
    $owner_email = trim($input['owner_email']);
    $owner_name = trim($input['owner_name']);
    $expire_at = trim($input['expire_at']);
    $admin_id = trim($input['admin_id']);

    // Validate email format
    if (!filter_var($owner_email, FILTER_VALIDATE_EMAIL)) {
        handleError('Invalid email format', 400);
    }

    // Validate expiration date format (YYYY-MM-DD HH:MM:SS)
    if (!strtotime($expire_at)) {
        handleError('Invalid expiration date format', 400);
    }

    // Check if admin user exists
    $admin_check = $conn->prepare("SELECT id, role FROM users WHERE id = ? AND role = 'admin'");
    if (!$admin_check) {
        error_log("Database prepare failed: " . $conn->error);
        handleError('Database error: ' . $conn->error);
    }
    $admin_check->bind_param("s", $admin_id);
    if (!$admin_check->execute()) {
        error_log("Database execute failed: " . $admin_check->error);
        handleError('Database error: ' . $admin_check->error);
    }
    $admin_result = $admin_check->get_result();

    if ($admin_result->num_rows === 0) {
        handleError('Invalid admin user', 400);
    }

    // Check if email already exists
    $email_check = $conn->prepare("SELECT id FROM users WHERE email = ?");
    if (!$email_check) {
        error_log("Database prepare failed: " . $conn->error);
        handleError('Database error: ' . $conn->error);
    }
    $email_check->bind_param("s", $owner_email);
    if (!$email_check->execute()) {
        error_log("Database execute failed: " . $email_check->error);
        handleError('Database error: ' . $email_check->error);
    }
    $email_result = $email_check->get_result();

    if ($email_result->num_rows > 0) {
        handleError('Email already registered', 400);
    }

    // Generate HID (Company ID)
    $hid = 'COMP-' . strtoupper(substr(md5($owner_email . time()), 0, 8));

    // Convert date to datetime format
    $expire_at = date("Y-m-d H:i:s", strtotime($expire_at . " 23:59:59"));

    // Default password (empty - will be set on first login)
    $password = password_hash('', PASSWORD_BCRYPT);

    // Create owner/company user account
    $stmt = $conn->prepare("
        INSERT INTO users (HID, Name, email, role, status, expire_at, created_at, updated_at)
        VALUES (?, ?, ?, 'company_owner', 'active', ?, NOW(), NOW())
    ");

    if (!$stmt) {
        error_log("Database prepare failed: " . $conn->error);
        handleError('Database error: ' . $conn->error);
    }

    $stmt->bind_param("ssss", $hid, $owner_name, $owner_email, $expire_at);

    if (!$stmt->execute()) {
        error_log("Database execute failed: " . $stmt->error);
        handleError('Failed to create company owner: ' . $stmt->error);
    }

    $owner_id = $stmt->insert_id;

    // Log the action
    $log_message = "Admin ($admin_id) created company owner: $owner_name ($owner_email) with expiration: $expire_at";
    error_log("COMPANY_CREATION: " . $log_message);

    // Send welcome email to company owner
    $from_email = 'noreply@difidigitalfashion.com';
    $from_name = 'DIFI Digital Fashion';

    $email_subject = 'Welcome to DIFI Digital Fashion - Company Account Created';
    $email_body = "
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset='UTF-8'>
        <title>Company Account Created</title>
    </head>
    <body style='font-family: Arial, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px;'>
        <div style='max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 0 10px rgba(0,0,0,0.1);'>
            <h2 style='color: #333; text-align: center; margin-bottom: 30px;'>DIFI Digital Fashion</h2>
            <h3 style='color: #007bff;'>Welcome to DIFI Digital Fashion!</h3>
            
            <p style='color: #333; font-size: 16px; margin: 20px 0;'>
                Dear <strong>$owner_name</strong>,
            </p>
            
            <p style='color: #666; font-size: 14px; line-height: 1.6; margin: 20px 0;'>
                Your company account has been successfully created! Here are your details:
            </p>
            
            <div style='background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;'>
                <p style='margin: 8px 0; color: #333;'><strong>Company:</strong> " . htmlspecialchars($company_name) . "</p>
                <p style='margin: 8px 0; color: #333;'><strong>Email:</strong> " . htmlspecialchars($owner_email) . "</p>
                <p style='margin: 8px 0; color: #333;'><strong>Plan:</strong> " . ucfirst($plan) . " Plan</p>
                <p style='margin: 8px 0; color: #333;'><strong>Company ID:</strong> " . $hid . "</p>
                <p style='margin: 8px 0; color: #333;'><strong>Valid Until:</strong> " . date("F d, Y", strtotime($expire_at)) . "</p>
            </div>
            
            <p style='color: #666; font-size: 14px; line-height: 1.6; margin: 20px 0;'>
                You can now log in using your email address. Please log in at:
                <a href='https://difi-lims.com/login' style='color: #007bff; text-decoration: none;'>https://difi-lims.com/login</a>
            </p>
            
            <p style='color: #666; font-size: 14px; line-height: 1.6; margin: 20px 0;'>
                If you have any questions or need assistance, please contact our support team.
            </p>
            
            <hr style='border: none; border-top: 1px solid #eee; margin: 20px 0;'>
            <p style='color: #999; font-size: 12px; text-align: center;'>
                &copy; " . date("Y") . " DIFI Digital Fashion. All rights reserved.
            </p>
        </div>
    </body>
    </html>";

    $email_headers = array(
        'MIME-Version: 1.0',
        'Content-type: text/html; charset=UTF-8',
        "From: {$from_name} <{$from_email}>",
        'Reply-To: ' . $from_email,
        'X-Mailer: PHP/' . phpversion()
    );

    $mail_sent = mail($owner_email, $email_subject, $email_body, implode("\r\n", $email_headers));

    if (!$mail_sent) {
        error_log("Email failed to send to: $owner_email");
    }

    ob_clean();
    echo json_encode([
        'status' => 'success',
        'message' => 'Company owner created successfully',
        'owner' => [
            'id' => $owner_id,
            'hid' => $hid,
            'name' => $owner_name,
            'email' => $owner_email,
            'company_name' => $company_name,
            'plan' => $plan,
            'expire_at' => $expire_at,
            'created_at' => date("Y-m-d H:i:s")
        ]
    ]);

    $conn->close();
    exit;
}

// ==================== PUT REQUEST - Update Company ====================
if ($_SERVER['REQUEST_METHOD'] == 'PUT') {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!isset($input['id']) || empty($input['id'])) {
        handleError('Company ID is required', 400);
    }

    $id = $input['id'];

    // Verify company exists
    $check = $conn->prepare("SELECT id FROM users WHERE id = ? AND role = 'company_owner'");
    if (!$check) {
        error_log("Database prepare failed: " . $conn->error);
        handleError('Database error: ' . $conn->error);
    }
    $check->bind_param("i", $id);
    if (!$check->execute()) {
        error_log("Database execute failed: " . $check->error);
        handleError('Database error: ' . $check->error);
    }
    $check_result = $check->get_result();

    if ($check_result->num_rows === 0) {
        handleError('Company not found', 404);
    }

    // Build update query dynamically
    $updates = [];
    $params = [];
    $types = '';

    if (isset($input['owner_name']) && !empty($input['owner_name'])) {
        $updates[] = 'Name = ?';
        $params[] = trim($input['owner_name']);
        $types .= 's';
    }

    if (isset($input['status']) && !empty($input['status'])) {
        $updates[] = 'status = ?';
        $params[] = trim($input['status']);
        $types .= 's';
    }

    if (isset($input['expire_at']) && !empty($input['expire_at'])) {
        $expire_date = trim($input['expire_at']);
        if (!strtotime($expire_date)) {
            handleError('Invalid expiration date format', 400);
        }
        // Frontend sends format: 2026-01-10T17:47 or 2026-01-10T17:47:00
        // Convert to MySQL format: 2026-01-10 17:47:00
        $expire_date = str_replace('T', ' ', $expire_date);
        if (strlen($expire_date) == 16) {
            // Add :00 seconds if not provided
            $expire_date .= ':00';
        }
        $updates[] = 'expire_at = ?';
        $params[] = $expire_date;
        $types .= 's';
    }

    if (empty($updates)) {
        handleError('No fields to update', 400);
    }

    $updates[] = 'updated_at = NOW()';
    $params[] = $id;
    $types .= 'i';

    $query = "UPDATE users SET " . implode(', ', $updates) . " WHERE id = ?";
    $stmt = $conn->prepare($query);

    if (!$stmt) {
        error_log("Database prepare failed: " . $conn->error);
        handleError('Database error: ' . $conn->error);
    }

    if (!$stmt->bind_param($types, ...$params)) {
        error_log("Database bind failed: " . $stmt->error);
        handleError('Database error: ' . $stmt->error);
    }

    if (!$stmt->execute()) {
        error_log("Database execute failed: " . $stmt->error);
        handleError('Failed to update company: ' . $stmt->error);
    }

    // Fetch updated company
    $fetch = $conn->prepare("SELECT id, HID, Name, email, role, status, expire_at, created_at FROM users WHERE id = ?");
    $fetch->bind_param("i", $id);
    $fetch->execute();
    $result = $fetch->get_result();
    $updated_company = $result->fetch_assoc();

    error_log("COMPANY_UPDATE: Company ID $id updated");

    ob_clean();
    echo json_encode([
        'status' => 'success',
        'message' => 'Company updated successfully',
        'company' => $updated_company
    ]);

    $conn->close();
    exit;
}

// ==================== DELETE REQUEST - Delete Company ====================
if ($_SERVER['REQUEST_METHOD'] == 'DELETE') {
    $id = $_GET['id'] ?? '';

    if (empty($id)) {
        handleError('Company ID is required', 400);
    }

    // Verify company exists
    $check = $conn->prepare("SELECT HID, Name, email FROM users WHERE id = ? AND role = 'company_owner'");
    if (!$check) {
        error_log("Database prepare failed: " . $conn->error);
        handleError('Database error: ' . $conn->error);
    }
    $check->bind_param("i", $id);
    if (!$check->execute()) {
        error_log("Database execute failed: " . $check->error);
        handleError('Database error: ' . $check->error);
    }
    $check_result = $check->get_result();
    $company = $check_result->fetch_assoc();

    if (!$company) {
        handleError('Company not found', 404);
    }

    // Delete the company
    $delete = $conn->prepare("DELETE FROM users WHERE id = ? AND role = 'company_owner'");
    if (!$delete) {
        error_log("Database prepare failed: " . $conn->error);
        handleError('Database error: ' . $conn->error);
    }
    $delete->bind_param("i", $id);
    if (!$delete->execute()) {
        error_log("Database execute failed: " . $delete->error);
        handleError('Failed to delete company: ' . $delete->error);
    }

    error_log("COMPANY_DELETE: Company ID $id (" . $company['HID'] . ") deleted");

    ob_clean();
    echo json_encode([
        'status' => 'success',
        'message' => 'Company deleted successfully',
        'deleted_company' => [
            'id' => $id,
            'hid' => $company['HID'],
            'name' => $company['Name'],
            'email' => $company['email']
        ]
    ]);

    $conn->close();
    exit;
}
?>
