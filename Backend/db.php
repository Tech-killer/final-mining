<?php
$db_host = 'localhost';
$db_user = 'u940831040_difi_lims';
$db_pass = 'D!f!@L!ms2@26';
$db_name = 'u940831040_difi_lims';

try {
    $conn = new mysqli($db_host, $db_user, $db_pass, $db_name);
    if ($conn->connect_error) {
        // Suppress error display and return JSON
        ob_clean();
        header('Content-Type: application/json');
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Database connection failed: ' . $conn->connect_error]);
        exit;
    }
    // Set charset to UTF-8
    $conn->set_charset("utf8mb4");
} catch (Exception $e) {
    ob_clean();
    header('Content-Type: application/json');
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}
?>