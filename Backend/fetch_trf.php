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

// At this point, $conn is already established and available from db.php

$action = $_GET['action'] ?? $_POST['action'] ?? null;
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($action) {
        // ============ GET ALL TRF DATA ============
        case 'get_all':
            if ($method !== 'GET')
                throw new Exception('Invalid method');
            handleGetAllTRF($conn);
            break;

        // ============ GET SINGLE TRF DATA ============
        case 'get':
            if ($method !== 'GET')
                throw new Exception('Invalid method');
            $id = $_GET['id'] ?? null;
            if (!$id)
                throw new Exception('TRF ID required');
            handleGetSingleTRF($conn, $id);
            break;

        // ============ GET TRF BY NUMBER ============
        case 'get_by_number':
            if ($method !== 'GET')
                throw new Exception('Invalid method');
            $trf_no = $_GET['trf_no'] ?? null;
            if (!$trf_no)
                throw new Exception('TRF Number required');
            handleGetTRFByNumber($conn, $trf_no);
            break;

        // ============ SAVE/UPDATE TRF DATA ============
        case 'save':
            if ($method !== 'POST')
                throw new Exception('Invalid method');
            handleSaveTRFData($conn);
            break;

        // ============ GET SAMPLES FOR TRF ============
        case 'get_samples':
            if ($method !== 'GET')
                throw new Exception('Invalid method');
            $trf_id = $_GET['trf_id'] ?? null;
            if (!$trf_id)
                throw new Exception('TRF ID required');
            handleGetSamples($conn, $trf_id);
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

function handleGetAllTRF($conn)
{
    $sql = "SELECT trf_id, trf_no, trf_date, sample_particulars, customer_name, customer_contact_no, 
            customer_email_id, no_of_samples, sample_receiving_date, remarks 
            FROM trf_data 
            ORDER BY trf_date DESC 
            LIMIT 100";

    $result = $conn->query($sql);

    if (!$result) {
        throw new Exception('Database query failed: ' . $conn->error);
    }

    $trf_list = [];
    while ($row = $result->fetch_assoc()) {
        $trf_list[] = $row;
    }

    http_response_code(200);
    echo json_encode([
        'status' => 'success',
        'data' => $trf_list,
        'count' => count($trf_list)
    ]);
}

function handleGetSingleTRF($conn, $trf_id)
{
    $sql = "SELECT * FROM trf_data WHERE trf_id = ?";
    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        throw new Exception('Prepare failed: ' . $conn->error);
    }

    $stmt->bind_param('i', $trf_id);

    if (!$stmt->execute()) {
        throw new Exception('Execute failed: ' . $stmt->error);
    }

    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'TRF not found']);
        return;
    }

    $trf_data = $result->fetch_assoc();

    // Get samples for this TRF
    $samples_sql = "SELECT * FROM trf_sample_details WHERE trf_id = ? ORDER BY trf_sample_id ASC";
    $samples_stmt = $conn->prepare($samples_sql);
    $samples_stmt->bind_param('i', $trf_id);
    $samples_stmt->execute();
    $samples_result = $samples_stmt->get_result();

    $samples = [];
    while ($sample = $samples_result->fetch_assoc()) {
        $samples[] = $sample;
    }

    http_response_code(200);
    echo json_encode([
        'status' => 'success',
        'trf_data' => $trf_data,
        'samples' => $samples
    ]);

    $stmt->close();
    $samples_stmt->close();
}

function handleGetTRFByNumber($conn, $trf_no)
{
    $sql = "SELECT trf_id FROM trf_data WHERE trf_no = ? LIMIT 1";
    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        throw new Exception('Prepare failed: ' . $conn->error);
    }

    $stmt->bind_param('s', $trf_no);

    if (!$stmt->execute()) {
        throw new Exception('Execute failed: ' . $stmt->error);
    }

    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'TRF not found']);
        return;
    }

    $trf = $result->fetch_assoc();
    handleGetSingleTRF($conn, $trf['trf_id']);

    $stmt->close();
}

function handleSaveTRFData($conn)
{
    $data = json_decode(file_get_contents('php://input'), true);

    if (!$data) {
        throw new Exception('Invalid JSON data');
    }

    // Extract form data
    $trf_no = $data['trf_no'] ?? '';
    $trf_date = $data['trf_date'] ?? date('Y-m-d');
    $sample_particulars = $data['sample_particulars'] ?? '';
    $customer_name = $data['customer_name'] ?? '';
    $customer_address = $data['customer_address'] ?? '';
    $landmark = $data['landmark'] ?? '';
    $area = $data['area'] ?? '';
    $city = $data['city'] ?? '';
    $state = $data['state'] ?? '';
    $pincode = $data['pincode'] ?? '';
    $customer_contact_no = $data['customer_contact_no'] ?? '';
    $customer_alternate_no = $data['customer_alternate_no'] ?? '';
    $customer_email_id = $data['customer_email_id'] ?? '';
    $no_of_samples = $data['no_of_samples'] ?? 0;
    $conformity = $data['conformity'] ?? '';
    $interpretation = $data['interpretation'] ?? '';
    $sample_accepted_by = $data['sample_accepted_by'] ?? '';
    $sample_receiving_date = $data['sample_receiving_date'] ?? date('Y-m-d');
    $probable_reporting_date = $data['probable_reporting_date'] ?? '';
    $remarks = $data['remarks'] ?? '';
    $trf_current_date = $data['trf_current_date'] ?? date('Y-m-d');
    $trf_current_time = $data['trf_current_time'] ?? date('H:i:s');
    $trf_id = $data['trf_id'] ?? null;

    // Check if updating or creating new
    if ($trf_id) {
        // UPDATE
        $sql = "UPDATE trf_data SET 
                trf_no = ?, trf_date = ?, sample_particulars = ?, 
                customer_name = ?, customer_address = ?, landmark = ?, 
                area = ?, city = ?, state = ?, pincode = ?, 
                customer_contact_no = ?, customer_alternate_no = ?, 
                customer_email_id = ?, no_of_samples = ?, 
                conformity = ?, interpretation = ?, 
                sample_accepted_by = ?, sample_receiving_date = ?, 
                probable_reporting_date = ?, remarks = ?, 
                trf_current_date = ?, trf_current_time = ?
                WHERE trf_id = ?";

        $stmt = $conn->prepare($sql);
        if (!$stmt)
            throw new Exception('Prepare failed: ' . $conn->error);

        $stmt->bind_param(
            'sssssssssssssissssssssi',
            $trf_no,
            $trf_date,
            $sample_particulars,
            $customer_name,
            $customer_address,
            $landmark,
            $area,
            $city,
            $state,
            $pincode,
            $customer_contact_no,
            $customer_alternate_no,
            $customer_email_id,
            $no_of_samples,
            $conformity,
            $interpretation,
            $sample_accepted_by,
            $sample_receiving_date,
            $probable_reporting_date,
            $remarks,
            $trf_current_date,
            $trf_current_time,
            $trf_id
        );

        if (!$stmt->execute()) {
            throw new Exception('Execute failed: ' . $stmt->error);
        }

        $update_id = $trf_id;
    } else {
        // INSERT
        $sql = "INSERT INTO trf_data (
                trf_no, trf_date, sample_particulars, 
                customer_name, customer_address, landmark, 
                area, city, state, pincode, 
                customer_contact_no, customer_alternate_no, 
                customer_email_id, no_of_samples, 
                conformity, interpretation, 
                sample_accepted_by, sample_receiving_date, 
                probable_reporting_date, remarks, 
                trf_current_date, trf_current_time
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

        $stmt = $conn->prepare($sql);
        if (!$stmt)
            throw new Exception('Prepare failed: ' . $conn->error);

        $stmt->bind_param(
            'sssssssssssssissssssss',
            $trf_no,
            $trf_date,
            $sample_particulars,
            $customer_name,
            $customer_address,
            $landmark,
            $area,
            $city,
            $state,
            $pincode,
            $customer_contact_no,
            $customer_alternate_no,
            $customer_email_id,
            $no_of_samples,
            $conformity,
            $interpretation,
            $sample_accepted_by,
            $sample_receiving_date,
            $probable_reporting_date,
            $remarks,
            $trf_current_date,
            $trf_current_time
        );

        if (!$stmt->execute()) {
            throw new Exception('Execute failed: ' . $stmt->error);
        }

        $update_id = $conn->insert_id;
    }

    // Save samples if provided
    if (isset($data['samples']) && is_array($data['samples'])) {
        // Delete existing samples for this TRF (if updating)
        if ($trf_id) {
            $delete_sql = "DELETE FROM trf_sample_details WHERE trf_id = ?";
            $delete_stmt = $conn->prepare($delete_sql);
            $delete_stmt->bind_param('i', $trf_id);
            $delete_stmt->execute();
            $delete_stmt->close();
        }

        // Insert new samples
        foreach ($data['samples'] as $idx => $sample) {
            $sample_details = $sample['sample_details'] ?? '';
            $inspection_place = $sample['inspection_place'] ?? '';
            $date_of_sampling = $sample['date_of_sampling'] ?? '';
            $material_name = $sample['material_name'] ?? '';
            $quantity_of_sample = $sample['quantity_of_sample'] ?? 0;
            $quantity_unit = $sample['quantity_unit'] ?? '';
            $particle_size = $sample['particle_size'] ?? '';
            $sample_condition = $sample['sample_condition'] ?? '';
            $sample_identification = $sample['sample_identification'] ?? '';
            $sample_to_be_returned = $sample['sample_to_be_returned'] ?? 'Yes';
            $testing_particulars = $sample['testing_particulars'] ?? '';
            $test_method = $sample['test_method'] ?? '';
            $test_parameter = $sample['test_parameter'] ?? '';

            $sample_sql = "INSERT INTO trf_sample_details (
                    trf_id, sample_details, inspection_place, 
                    date_of_sampling, material_name, quantity_of_sample, quantity_unit, 
                    particle_size, sample_condition, sample_identification, 
                    sample_to_be_returned, testing_particulars, test_method, test_parameter
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            $sample_stmt = $conn->prepare($sample_sql);
            if (!$sample_stmt)
                throw new Exception('Sample prepare failed: ' . $conn->error);

            $sample_stmt->bind_param(
                'issssdssssssss',
                $update_id,
                $sample_details,
                $inspection_place,
                $date_of_sampling,
                $material_name,
                $quantity_of_sample,
                $quantity_unit,
                $particle_size,
                $sample_condition,
                $sample_identification,
                $sample_to_be_returned,
                $testing_particulars,
                $test_method,
                $test_parameter
            );

            if (!$sample_stmt->execute()) {
                throw new Exception('Sample execute failed: ' . $sample_stmt->error);
            }
            $sample_stmt->close();
        }
    }

    http_response_code(200);
    echo json_encode([
        'status' => 'success',
        'message' => $trf_id ? 'TRF updated successfully' : 'TRF created successfully',
        'trf_id' => $update_id
    ]);

    $stmt->close();
}

function handleGetSamples($conn, $trf_id)
{
    $sql = "SELECT * FROM trf_sample_details WHERE trf_id = ? ORDER BY trf_sample_id ASC";
    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        throw new Exception('Prepare failed: ' . $conn->error);
    }

    $stmt->bind_param('i', $trf_id);

    if (!$stmt->execute()) {
        throw new Exception('Execute failed: ' . $stmt->error);
    }

    $result = $stmt->get_result();
    $samples = [];

    while ($sample = $result->fetch_assoc()) {
        $samples[] = $sample;
    }

    http_response_code(200);
    echo json_encode([
        'status' => 'success',
        'data' => $samples,
        'count' => count($samples)
    ]);

    $stmt->close();
}
?>