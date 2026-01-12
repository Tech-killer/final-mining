<?php
// CORS Headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Include database connection from db.php
require_once 'db.php';

$action = $_GET['action'] ?? $_POST['action'] ?? null;
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($action) {
        // ============ GET ALL DATA ============
        case 'get_all':
            if ($method !== 'GET') throw new Exception('Invalid method');
            handleGetAllScope($conn);
            break;

        default:
            throw new Exception('Invalid action: ' . $action);
    }
} catch (Exception $e) {
    http_response_code(400);
    error_log('API Error: ' . $e->getMessage());
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}

$conn->close();

// ============ FUNCTIONS ============

function handleGetAllScope($conn) {
    // Assuming table name is scope_of_material based on user request
    $sql = "SELECT * FROM scope_of_material WHERE material_status = 'Y' ORDER BY material_name ASC, test_parameters ASC";
    
    $result = $conn->query($sql);
    
    if (!$result) {
        // If table doesn't exist, might throw error, but we return empty to avoid breaking frontend immediately if detailed error not needed
        // But for debugging, detailed error is better.
        throw new Exception('Database query failed: ' . $conn->error);
    }

    $data = [];
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }

    http_response_code(200);
    echo json_encode([
        'status' => 'success',
        'data' => $data,
        'count' => count($data)
    ]);
}
?>
