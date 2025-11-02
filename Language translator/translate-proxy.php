<?php
// Simple PHP proxy to bypass CORS restrictions
// Place this file on a web server with PHP support

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input || !isset($input['text']) || !isset($input['target'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing required parameters']);
        exit;
    }
    
    $text = $input['text'];
    $source = isset($input['source']) ? $input['source'] : 'auto';
    $target = $input['target'];
    
    // Try MyMemory API first
    $langPair = ($source === 'auto') ? "en|{$target}" : "{$source}|{$target}";
    $url = "https://api.mymemory.translated.net/get?q=" . urlencode($text) . "&langpair=" . $langPair;
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_USERAGENT, 'TranslatorApp/1.0');
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200 && $response) {
        $data = json_decode($response, true);
        
        if ($data && isset($data['responseData']['translatedText'])) {
            echo json_encode([
                'success' => true,
                'translatedText' => $data['responseData']['translatedText'],
                'source' => 'mymemory'
            ]);
            exit;
        }
    }
    
    // If MyMemory fails, try LibreTranslate
    $libreUrl = 'https://libretranslate.de/translate';
    $libreData = json_encode([
        'q' => $text,
        'source' => $source,
        'target' => $target,
        'format' => 'text'
    ]);
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $libreUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $libreData);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200 && $response) {
        $data = json_decode($response, true);
        
        if ($data && isset($data['translatedText'])) {
            echo json_encode([
                'success' => true,
                'translatedText' => $data['translatedText'],
                'source' => 'libretranslate'
            ]);
            exit;
        }
    }
    
    // If both fail, return error
    http_response_code(500);
    echo json_encode(['error' => 'Translation services unavailable']);
    
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
}
?>