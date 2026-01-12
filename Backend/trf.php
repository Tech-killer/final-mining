<?php
// CORS Headers - Must be before any output
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, multipart/form-data');
header('Access-Control-Max-Age: 3600');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Set JSON header for responses
header('Content-Type: application/json');

// Database connection
require_once 'db.php';

// Ensure $conn exists (created in db.php)
if (!isset($conn)) {
    http_response_code(500);
    die(json_encode(['status' => 'error', 'message' => 'Database connection failed: Connection object not initialized']));
}

$action = $_GET['action'] ?? $_POST['action'] ?? null;
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($action) {
        // ============ UPLOAD LOGO ============
        case 'upload_logo':
            if ($method !== 'POST') throw new Exception('Invalid method');
            $result = handleUploadLogo($conn);
            http_response_code(200);
            echo json_encode($result);
            exit;
            break;

        // ============ CREATE/SAVE TRF FORM ============
        case 'save':
            if ($method !== 'POST') throw new Exception('Invalid method');
            handleSaveTRF($conn);
            break;

        // ============ GET SINGLE TRF ============
        case 'get':
            if ($method !== 'GET') throw new Exception('Invalid method');
            $id = $_GET['id'] ?? null;
            if (!$id) throw new Exception('ID required');
            handleGetTRF($conn, $id);
            break;

        // ============ GET ALL TRF FOR USER ============
        case 'list':
            if ($method !== 'GET') throw new Exception('Invalid method');
            $userId = $_GET['user_id'] ?? null;
            if (!$userId) throw new Exception('User ID required');
            handleListTRF($conn, $userId);
            break;

        // ============ UPDATE TRF ============
        case 'update':
            if ($method !== 'PUT') throw new Exception('Invalid method');
            handleUpdateTRF($conn);
            break;

        // ============ DELETE TRF ============
        case 'delete':
            if ($method !== 'DELETE') throw new Exception('Invalid method');
            $id = $_GET['id'] ?? null;
            if (!$id) throw new Exception('ID required');
            handleDeleteTRF($conn, $id);
            break;

        // ============ GENERATE TRF NUMBER ============
        case 'generate_trf_no':
            if ($method !== 'GET') throw new Exception('Invalid method');
            handleGenerateTRFNo($conn);
            break;

        // ============ GET TEMPLATE CONFIG ============
        case 'get_template':
            if ($method !== 'GET') throw new Exception('Invalid method');
            $userId = $_GET['user_id'] ?? null;
            if (!$userId) throw new Exception('User ID required');
            handleGetTemplate($conn, $userId);
            break;

        // ============ SAVE CUSTOM TEMPLATE ============
        case 'save_template':
            if ($method !== 'POST') throw new Exception('Invalid method');
            handleSaveTemplate($conn);
            break;

        // ============ GET TESTING PARAMETERS ============
        case 'get_testing_methods':
            if ($method !== 'GET') throw new Exception('Invalid method');
            $userId = $_GET['user_id'] ?? null;
            if (!$userId) throw new Exception('User ID required');
            handleGetTestingMethods($conn, $userId);
            break;

        // ============ SAVE TRF TEMPLATE (ADMIN) ============
        case 'save_trf_template':
            if ($method !== 'POST') throw new Exception('Invalid method');
            handleSaveTRFTemplate($conn);
            break;

        // ============ GET ALL TEMPLATES ============
        case 'get_templates':
            if ($method !== 'GET') throw new Exception('Invalid method');
            handleGetTemplates($conn);
            break;

        // ============ GET TEMPLATE BY ID ============
        case 'get_template_by_id':
            if ($method !== 'GET') throw new Exception('Invalid method');
            $id = $_GET['id'] ?? null;
            if (!$id) throw new Exception('ID required');
            handleGetTemplateById($conn, $id);
            break;

        // ============ SUBMIT TRF FORM FROM TEMPLATE ============
        case 'submit_trf':
            if ($method !== 'POST') throw new Exception('Invalid method');
            handleSubmitTRF($conn);
            break;

        // ============ DELETE TRF TEMPLATE ============
        case 'delete_trf_template':
            if ($method !== 'POST') throw new Exception('Invalid method');
            handleDeleteTRFTemplate($conn);
            break;

        default:
            // If no action is specified, just check connection
            if (!$action) {
                echo json_encode(['status' => 'success', 'message' => 'TRF API is running']);
            } else {
                throw new Exception('Invalid action: ' . $action);
            }
            break;
    }
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}

$conn->close();

// ============ FUNCTION: Upload Company Logo ============
function handleUploadLogo($conn) {
    // Simple, robust error handling
    if (!isset($_FILES['logo'])) {
        http_response_code(400);
        return ['status' => 'error', 'message' => 'No logo file provided'];
    }
    
    $file = $_FILES['logo'];
    
    // Check for upload errors
    if ($file['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        return ['status' => 'error', 'message' => 'File upload error: ' . $file['error']];
    }
    
    // Validate file type
    $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!in_array($file['type'], $allowedTypes)) {
        http_response_code(400);
        return ['status' => 'error', 'message' => 'Only JPG, PNG, GIF, WebP allowed'];
    }
    
    // Validate file size (5MB max)
    if ($file['size'] > 5 * 1024 * 1024) {
        http_response_code(400);
        return ['status' => 'error', 'message' => 'File must be less than 5MB'];
    }
    
    // Generate filename
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $newFilename = "logo_" . time() . "_" . bin2hex(random_bytes(5)) . "." . $ext;
    
    // Create directory
    $uploadDir = __DIR__ . '/logos/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }
    
    $localPath = $uploadDir . $newFilename;
    
    // Move file
    if (!move_uploaded_file($file['tmp_name'], $localPath)) {
        http_response_code(500);
        return ['status' => 'error', 'message' => 'Failed to save file'];
    }
    
    // Success
    $logoUrl = 'https://difi-lims.com/Harsh/backend/logos/' . $newFilename;
    http_response_code(200);
    return [
        'status' => 'success',
        'message' => 'Logo uploaded successfully',
        'logo_url' => $logoUrl,
        'filename' => $newFilename
    ];
}

// ============ FUNCTION: Save/Create TRF ============
function handleSaveTRF($conn) {
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $trfNo = $data['trf_no'] ?? 'TRF-' . date('YmdHis');
    $trfDate = $data['trf_date'] ?? date('Y-m-d');
    $userId = $data['user_id'] ?? throw new Exception('User ID required');
    $createdBy = $data['created_by'] ?? $userId;
    
    // Customer info
    $customerName = $data['customer_name'] ?? throw new Exception('Customer name required');
    $materialName = $data['material_name'] ?? throw new Exception('Material name required');
    
    // Full data structure
    $customerAddress = $data['customer_address'] ?? '';
    $customerLandmark = $data['customer_landmark'] ?? '';
    $customerArea = $data['customer_area'] ?? '';
    $customerCity = $data['customer_city'] ?? '';
    $customerState = $data['customer_state'] ?? '';
    $customerPinCode = $data['customer_pin_code'] ?? '';
    $customerContact = $data['customer_contact_no'] ?? '';
    $customerEmail = $data['customer_email'] ?? '';
    $customerAdditional = $data['customer_additional_numbers'] ?? '';
    
    // Document details
    $documentNo = $data['document_no'] ?? '';
    $issueNo = $data['issue_no'] ?? '';
    $issueDate = $data['issue_date'] ?? null;
    $amendNo = $data['amend_no'] ?? '';
    $amendDate = $data['amend_date'] ?? null;
    
    // Company details
    $companyName = $data['company_name'] ?? '';
    $companyLogo = $data['company_logo_url'] ?? '';
    
    // Sample & testing
    $sampleParticular = $data['sample_particular'] ?? '';
    $testForConformity = $data['test_for_conformity'] ?? '';
    $opinionRequired = $data['opinion_required'] ?? '';
    $remarks = $data['remarks'] ?? '';
    $finalRemarks = $data['final_remarks'] ?? '';
    
    // Status
    $sampleAcceptance = $data['sample_acceptance_status'] ?? '';
    $sampleReceivedDate = $data['sample_received_date'] ?? null;
    $probableReportingDate = $data['probable_reporting_date'] ?? null;
    
    // JSON Fields
    $samplesData = json_encode($data['samples_data'] ?? []);
    $testingParameters = json_encode($data['testing_parameters'] ?? []);
    $templateConfig = json_encode($data['template_config'] ?? []);
    $customFields = json_encode($data['custom_fields'] ?? []);
    
    $sql = "INSERT INTO trf_master (
        trf_no, trf_date, user_id, created_by, form_status,
        document_no, issue_no, issue_date, amend_no, amend_date,
        company_name, company_logo_url,
        customer_name, customer_address, customer_landmark, customer_area,
        customer_city, customer_state, customer_pin_code, customer_contact_no,
        customer_email, customer_additional_numbers,
        material_name, sample_particular,
        test_for_conformity, opinion_required, remarks, final_remarks,
        sample_acceptance_status, sample_received_date, probable_reporting_date,
        samples_data, testing_parameters, template_config, custom_fields
    ) VALUES (?, ?, ?, ?, ?,
              ?, ?, ?, ?, ?,
              ?, ?,
              ?, ?, ?, ?,
              ?, ?, ?, ?,
              ?, ?,
              ?, ?,
              ?, ?, ?, ?,
              ?, ?, ?,
              ?, ?, ?, ?)";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $stmt->bind_param(
        'ssisssssss' .    // trf_no, trf_date, user_id, created_by, form_status + 5 more
        'ss' .            // document details
        'ssssssss' .      // company
        'sssss' .         // customer address fields
        'ss' .            // customer contact info
        'ss' .            // material & sample
        'ssss' .          // testing info
        'sss' .           // status
        'ssss',           // JSON fields
        $trfNo, $trfDate, $userId, $createdBy, 'draft',
        $documentNo, $issueNo, $issueDate, $amendNo, $amendDate,
        $companyName, $companyLogo,
        $customerName, $customerAddress, $customerLandmark, $customerArea,
        $customerCity, $customerState, $customerPinCode, $customerContact,
        $customerEmail, $customerAdditional,
        $materialName, $sampleParticular,
        $testForConformity, $opinionRequired, $remarks, $finalRemarks,
        $sampleAcceptance, $sampleReceivedDate, $probableReportingDate,
        $samplesData, $testingParameters, $templateConfig, $customFields
    );
    
    if (!$stmt->execute()) throw new Exception('Execute failed: ' . $stmt->error);
    
    $newId = $conn->insert_id;
    http_response_code(201);
    echo json_encode([
        'status' => 'success',
        'message' => 'TRF created successfully',
        'id' => $newId,
        'trf_no' => $trfNo
    ]);
}

// ============ FUNCTION: Get Single TRF ============
function handleGetTRF($conn, $id) {
    $sql = "SELECT * FROM trf_master WHERE id = ?";
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $stmt->bind_param('i', $id);
    if (!$stmt->execute()) throw new Exception('Execute failed: ' . $stmt->error);
    
    $result = $stmt->get_result();
    if ($result->num_rows === 0) {
        throw new Exception('TRF not found');
    }
    
    $trf = $result->fetch_assoc();
    // Parse JSON fields
    $trf['samples_data'] = json_decode($trf['samples_data'], true) ?? [];
    $trf['testing_parameters'] = json_decode($trf['testing_parameters'], true) ?? [];
    $trf['template_config'] = json_decode($trf['template_config'], true) ?? [];
    $trf['custom_fields'] = json_decode($trf['custom_fields'], true) ?? [];
    
    echo json_encode(['status' => 'success', 'data' => $trf]);
}

// ============ FUNCTION: List All TRF for User ============
function handleListTRF($conn, $userId) {
    $status = $_GET['status'] ?? null;
    
    $sql = "SELECT id, trf_no, trf_date, customer_name, material_name, 
                   form_status, created_at, updated_at
            FROM trf_master WHERE user_id = ?";
    
    $params = [$userId];
    $types = 'i';
    
    if ($status) {
        $sql .= " AND form_status = ?";
        $params[] = $status;
        $types .= 's';
    }
    
    $sql .= " ORDER BY created_at DESC LIMIT 100";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $stmt->bind_param($types, ...$params);
    if (!$stmt->execute()) throw new Exception('Execute failed: ' . $stmt->error);
    
    $result = $stmt->get_result();
    $trfs = $result->fetch_all(MYSQLI_ASSOC);
    
    echo json_encode(['status' => 'success', 'data' => $trfs, 'count' => count($trfs)]);
}

// ============ FUNCTION: Update TRF ============
function handleUpdateTRF($conn) {
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $id = $data['id'] ?? throw new Exception('ID required');
    $formStatus = $data['form_status'] ?? 'draft';
    
    // Update all fields that might have changed
    $updates = [];
    $params = [];
    $types = '';
    
    $updateableFields = [
        'customer_name', 'customer_address', 'customer_landmark', 'customer_area',
        'customer_city', 'customer_state', 'customer_pin_code', 'customer_contact_no',
        'customer_email', 'customer_additional_numbers',
        'material_name', 'sample_particular',
        'test_for_conformity', 'opinion_required', 'remarks', 'final_remarks',
        'sample_acceptance_status', 'sample_received_date', 'probable_reporting_date',
        'company_name', 'company_logo_url', 'document_no', 'issue_no', 'issue_date',
        'amend_no', 'amend_date', 'form_status'
    ];
    
    foreach ($updateableFields as $field) {
        if (isset($data[$field])) {
            $updates[] = "$field = ?";
            $params[] = $data[$field];
            $types .= 's';
        }
    }
    
    // Handle JSON fields
    if (isset($data['samples_data'])) {
        $updates[] = "samples_data = ?";
        $params[] = json_encode($data['samples_data']);
        $types .= 's';
    }
    if (isset($data['testing_parameters'])) {
        $updates[] = "testing_parameters = ?";
        $params[] = json_encode($data['testing_parameters']);
        $types .= 's';
    }
    if (isset($data['template_config'])) {
        $updates[] = "template_config = ?";
        $params[] = json_encode($data['template_config']);
        $types .= 's';
    }
    if (isset($data['custom_fields'])) {
        $updates[] = "custom_fields = ?";
        $params[] = json_encode($data['custom_fields']);
        $types .= 's';
    }
    
    if (empty($updates)) throw new Exception('No fields to update');
    
    $updates[] = "updated_at = CURRENT_TIMESTAMP";
    $params[] = $id;
    $types .= 'i';
    
    $sql = "UPDATE trf_master SET " . implode(', ', $updates) . " WHERE id = ?";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $stmt->bind_param($types, ...$params);
    if (!$stmt->execute()) throw new Exception('Execute failed: ' . $stmt->error);
    
    echo json_encode(['status' => 'success', 'message' => 'TRF updated successfully']);
}

// ============ FUNCTION: Delete TRF ============
function handleDeleteTRF($conn, $id) {
    $sql = "DELETE FROM trf_master WHERE id = ?";
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $stmt->bind_param('i', $id);
    if (!$stmt->execute()) throw new Exception('Execute failed: ' . $stmt->error);
    
    if ($stmt->affected_rows === 0) throw new Exception('TRF not found');
    
    echo json_encode(['status' => 'success', 'message' => 'TRF deleted successfully']);
}

// ============ FUNCTION: Generate TRF Number ============
function handleGenerateTRFNo($conn) {
    $userId = $_GET['user_id'] ?? throw new Exception('User ID required');
    
    $year = date('y');
    $month = date('m');
    
    // Count TRFs created this month by this user
    $sql = "SELECT COUNT(*) as count FROM trf_master 
            WHERE user_id = ? AND YEAR(created_at) = YEAR(NOW()) 
            AND MONTH(created_at) = MONTH(NOW())";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $stmt->bind_param('i', $userId);
    if (!$stmt->execute()) throw new Exception('Execute failed: ' . $stmt->error);
    
    $result = $stmt->get_result()->fetch_assoc();
    $sequence = str_pad($result['count'] + 1, 4, '0', STR_PAD_LEFT);
    
    $trfNo = "TRF-" . $year . $month . "-" . $sequence;
    
    echo json_encode(['status' => 'success', 'trf_no' => $trfNo]);
}

// ============ FUNCTION: Get Template Config ============
function handleGetTemplate($conn, $userId) {
    $sql = "SELECT template_config FROM trf_master 
            WHERE user_id = ? AND template_config IS NOT NULL
            ORDER BY created_at DESC LIMIT 1";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $stmt->bind_param('i', $userId);
    if (!$stmt->execute()) throw new Exception('Execute failed: ' . $stmt->error);
    
    $result = $stmt->get_result()->fetch_assoc();
    $config = $result ? json_decode($result['template_config'], true) : [];
    
    echo json_encode(['status' => 'success', 'config' => $config]);
}

// ============ FUNCTION: Save Custom Template ============
function handleSaveTemplate($conn) {
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $userId = $data['user_id'] ?? throw new Exception('User ID required');
    $templateConfig = json_encode($data['template_config'] ?? []);
    
    // Create a reference TRF to store template
    $sql = "INSERT INTO trf_master (trf_no, trf_date, user_id, created_by, form_status, 
                                   customer_name, material_name, template_config)
            VALUES (?, ?, ?, ?, 'template', 'Template', 'Template', ?)";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $trfNo = 'TEMPLATE-' . $userId . '-' . time();
    $date = date('Y-m-d');
    $status = 'template';
    
    $stmt->bind_param('ssiss', $trfNo, $date, $userId, $userId, $templateConfig);
    if (!$stmt->execute()) throw new Exception('Execute failed: ' . $stmt->error);
    
    echo json_encode(['status' => 'success', 'message' => 'Template saved successfully']);
}

// ============ FUNCTION: Get Testing Methods ============
function handleGetTestingMethods($conn, $userId) {
    $sql = "SELECT testing_parameters FROM trf_master 
            WHERE user_id = ? AND testing_parameters IS NOT NULL
            ORDER BY created_at DESC LIMIT 1";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $stmt->bind_param('i', $userId);
    if (!$stmt->execute()) throw new Exception('Execute failed: ' . $stmt->error);
    
    $result = $stmt->get_result()->fetch_assoc();
    $methods = $result ? json_decode($result['testing_parameters'], true) : [];
    
    echo json_encode(['status' => 'success', 'methods' => $methods]);
}

// ============ FUNCTION: Save TRF Template (Admin) ============
function handleSaveTRFTemplate($conn) {
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $templateName = $data['template_name'] ?? throw new Exception('Template name required');
    $description = $data['description'] ?? '';
    $companyId = $data['company_id'] ?? '';
    $companyLogoUrl = $data['company_logo_url'] ?? '';
    $orientation = $data['orientation'] ?? 'portrait';
    $formatSections = json_encode($data['format_sections'] ?? []);
    $isActive = $data['is_active'] ? 1 : 0;
    
    // Check if orientation column exists, if not, add it
    $checkCol = "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='trf_templates' AND COLUMN_NAME='orientation'";
    $colResult = $conn->query($checkCol);
    if ($colResult && $colResult->num_rows == 0) {
        // Column doesn't exist, add it
        $conn->query("ALTER TABLE trf_templates ADD COLUMN orientation VARCHAR(20) DEFAULT 'portrait'");
    }
    
    $sql = "INSERT INTO trf_templates (template_name, description, company_id, company_logo_url, format_sections, orientation, is_active, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $stmt->bind_param('ssssssi', $templateName, $description, $companyId, $companyLogoUrl, $formatSections, $orientation, $isActive);
    if (!$stmt->execute()) throw new Exception('Execute failed: ' . $stmt->error);
    
    $newId = $conn->insert_id;
    http_response_code(201);
    echo json_encode([
        'status' => 'success',
        'message' => 'Template saved successfully',
        'id' => $newId
    ]);
}

// ============ FUNCTION: Get All Templates ============
function handleGetTemplates($conn) {
    $sql = "SELECT id, template_name, description, company_id, company_logo_url, format_sections, 
                   is_active, created_at FROM trf_templates 
            WHERE is_active = 1 
            ORDER BY created_at DESC";
    
    $result = $conn->query($sql);
    if (!$result) throw new Exception('Query failed: ' . $conn->error);
    
    $templates = [];
    while ($row = $result->fetch_assoc()) {
        $row['format_sections'] = json_decode($row['format_sections'], true) ?? [];
        $templates[] = $row;
    }
    
    http_response_code(200);
    echo json_encode(['status' => 'success', 'templates' => $templates, 'count' => count($templates)]);
}

// ============ FUNCTION: Get Template By ID ============
function handleGetTemplateById($conn, $id) {
    $sql = "SELECT * FROM trf_templates WHERE id = ?";
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $stmt->bind_param('i', $id);
    if (!$stmt->execute()) throw new Exception('Execute failed: ' . $stmt->error);
    
    $result = $stmt->get_result();
    if ($result->num_rows === 0) {
        throw new Exception('Template not found');
    }
    
    $template = $result->fetch_assoc();
    $template['format_sections'] = json_decode($template['format_sections'], true) ?? [];
    
    echo json_encode(['status' => 'success', 'data' => $template]);
}

// ============ FUNCTION: Submit TRF From Template ============
function handleSubmitTRF($conn) {
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    
    $templateId = $data['template_id'] ?? throw new Exception('Template ID required');
    $userId = $data['user_id'] ?? throw new Exception('User ID required');
    $formData = $data['form_data'] ?? throw new Exception('Form data required');
    $samplesData = json_encode($data['samples_data'] ?? []);
    
    // Get customer name and material name from form data
    $customerName = $formData['customer_name'] ?? 'Unknown';
    $materialName = $formData['material_name'] ?? 'Unknown';
    
    // Generate TRF number
    $year = date('y');
    $month = date('m');
    $countSql = "SELECT COUNT(*) as count FROM trf_submissions 
                 WHERE user_id = ? AND YEAR(created_at) = YEAR(NOW()) 
                 AND MONTH(created_at) = MONTH(NOW())";
    
    $countStmt = $conn->prepare($countSql);
    if (!$countStmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $countStmt->bind_param('i', $userId);
    if (!$countStmt->execute()) throw new Exception('Execute failed: ' . $countStmt->error);
    
    $countResult = $countStmt->get_result()->fetch_assoc();
    $sequence = str_pad($countResult['count'] + 1, 4, '0', STR_PAD_LEFT);
    $trfNo = "TRF-" . $year . $month . "-" . $sequence;
    
    // Insert into trf_submissions
    $sql = "INSERT INTO trf_submissions (
        trf_no, template_id, user_id, form_data, samples_data, submission_status
    ) VALUES (?, ?, ?, ?, ?, ?)";
    
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $formDataJson = json_encode($formData);
    $status = 'submitted';
    $stmt->bind_param('siisss', $trfNo, $templateId, $userId, $formDataJson, $samplesData, $status);
    if (!$stmt->execute()) throw new Exception('Execute failed: ' . $stmt->error);
    
    $newId = $conn->insert_id;
    
    http_response_code(201);
    echo json_encode([
        'status' => 'success',
        'message' => 'TRF submitted successfully',
        'id' => $newId,
        'trf_no' => $trfNo
    ]);
}

// ============ FUNCTION: Delete TRF Template ============
function handleDeleteTRFTemplate($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['template_id']) || empty($data['template_id'])) {
        throw new Exception('Template ID is required');
    }
    
    $templateId = $data['template_id'];
    
    // First check if template exists
    $checkSql = "SELECT id FROM trf_templates WHERE id = ?";
    $checkStmt = $conn->prepare($checkSql);
    if (!$checkStmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $checkStmt->bind_param('i', $templateId);
    if (!$checkStmt->execute()) throw new Exception('Execute failed: ' . $checkStmt->error);
    
    $result = $checkStmt->get_result();
    if ($result->num_rows === 0) {
        throw new Exception('Template not found');
    }
    
    $checkStmt->close();
    
    // Delete the template
    $deleteSql = "DELETE FROM trf_templates WHERE id = ?";
    $deleteStmt = $conn->prepare($deleteSql);
    if (!$deleteStmt) throw new Exception('Prepare failed: ' . $conn->error);
    
    $deleteStmt->bind_param('i', $templateId);
    if (!$deleteStmt->execute()) throw new Exception('Execute failed: ' . $deleteStmt->error);
    
    $affectedRows = $conn->affected_rows;
    $deleteStmt->close();
    
    if ($affectedRows > 0) {
        http_response_code(200);
        echo json_encode([
            'status' => 'success',
            'message' => 'Template deleted successfully'
        ]);
    } else {
        throw new Exception('Failed to delete template');
    }
}
?>
