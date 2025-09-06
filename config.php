<?php
header('Content-Type: text/html; charset=utf-8');
header('Content-Type: application/json; charset=utf-8');
<?php
// storage.php - نسخة محدثة وشاملة
error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);

// إعدادات الجلسة
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// السماح بطلبات CORS إذا لزم الأمر
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// معالجة طلبات OPTIONS (لـ CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// معالجة الطلبات
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json; charset=utf-8');
    
    $action = $_POST['action'] ?? '';
    $response = ['success' => false, 'message' => 'إجراء غير معروف'];
    
    try {
        // بيانات الاتصال - استخدام config.php إذا كان موجوداً
        if (file_exists('config.php')) {
            require_once 'config.php';
            $pdo = getDBConnection();
        } else {
            // الاتصال المباشر إذا لم يكن config.php موجوداً
            $host = 'localhost';
            $dbname = 'academya_alrahman';
            $username = 'academya_alrahman';
            $password = '89Qu1Bx^xvlA';
            $charset = 'utf8mb4';
            
            $dsn = "mysql:host=$host;dbname=$dbname;charset=$charset";
            $pdo = new PDO($dsn, $username, $password);
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
            $pdo->exec("SET NAMES 'utf8mb4'");
            $pdo->exec("SET CHARACTER SET utf8mb4");
        }
        
        switch ($action) {
            case 'loginUser':
                $email = $_POST['email'] ?? '';
                $password = $_POST['password'] ?? '';
                
                if (empty($email) || empty($password)) {
                    $response = ['success' => false, 'message' => 'البريد الإلكتروني وكلمة المرور مطلوبان'];
                    break;
                }
                
                // البحث عن المستخدم
                $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
                $stmt->execute([$email]);
                $user = $stmt->fetch();
                
                if ($user) {
                    // التحقق من كلمة المرور (نص عادي أولاً)
                    if ($password === $user['password']) {
                        // إزالة كلمة المرور من النتيجة
                        unset($user['password']);
                        $_SESSION['currentUser'] = $user;
                        
                        $response = [
                            'success' => true, 
                            'message' => 'تم تسجيل الدخول بنجاح', 
                            'user' => $user
                        ];
                    } else {
                        $response = ['success' => false, 'message' => 'كلمة المرور غير صحيحة'];
                    }
                } else {
                    $response = ['success' => false, 'message' => 'البريد الإلكتروني غير مسجل'];
                }
                break;
                
            case 'getCurrentUser':
                if (isset($_SESSION['currentUser'])) {
                    $response = ['success' => true, 'user' => $_SESSION['currentUser']];
                } else {
                    $response = ['success' => false, 'message' => 'لا يوجد مستخدم مسجل الدخول'];
                }
                break;
                
            case 'saveUser':
                // جمع بيانات المستخدم
                $userData = [
                    'id' => 'user_' . time() . '_' . rand(1000, 9999),
                    'firstName' => $_POST['firstName'] ?? '',
                    'lastName' => $_POST['lastName'] ?? '',
                    'email' => $_POST['email'] ?? '',
                    'phone' => $_POST['phone'] ?? '',
                    'password' => $_POST['password'] ?? '',
                    'country' => $_POST['country'] ?? '',
                    'age' => $_POST['age'] ?? 0,
                    'gender' => $_POST['gender'] ?? '',
                    'currentLevel' => $_POST['currentLevel'] ?? '',
                    'goals' => $_POST['goals'] ?? '',
                    'createdAt' => date('Y-m-d H:i:s'),
                    'updatedAt' => date('Y-m-d H:i:s')
                ];
                
                // التحقق من البيانات المطلوبة
                $requiredFields = ['firstName', 'lastName', 'email', 'phone', 'password', 'country', 'age', 'gender', 'currentLevel'];
                foreach ($requiredFields as $field) {
                    if (empty($userData[$field])) {
                        $response = ['success' => false, 'message' => 'حقل ' . $field . ' مطلوب'];
                        break 2;
                    }
                }
                
                // التحقق من صحة البريد الإلكتروني
                if (!filter_var($userData['email'], FILTER_VALIDATE_EMAIL)) {
                    $response = ['success' => false, 'message' => 'صيغة البريد الإلكتروني غير صحيحة'];
                    break;
                }
                
                // التحقق من عدم وجود مستخدم بنفس البريد
                $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
                $stmt->execute([$userData['email']]);
                
                if ($stmt->rowCount() > 0) {
                    $response = ['success' => false, 'message' => 'البريد الإلكتروني مسجل مسبقاً'];
                } else {
                    // إدراج المستخدم الجديد
                    $sql = "INSERT INTO users (id, firstName, lastName, email, phone, password, country, age, gender, currentLevel, goals, createdAt, updatedAt) 
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
                    
                    $stmt = $pdo->prepare($sql);
                    $stmt->execute(array_values($userData));
                    
                    // إزالة كلمة المرور قبل إرجاع البيانات
                    unset($userData['password']);
                    $_SESSION['currentUser'] = $userData;
                    
                    $response = [
                        'success' => true, 
                        'message' => 'تم إنشاء الحساب بنجاح', 
                        'userId' => $userData['id'],
                        'user' => $userData
                    ];
                }
                break;
                
            case 'saveSubscription':
                // التحقق من وجود مستخدم مسجل الدخول
                if (!isset($_SESSION['currentUser'])) {
                    $response = ['success' => false, 'message' => 'يجب تسجيل الدخول أولاً'];
                    break;
                }
                
                $subscriptionData = [
                    'id' => 'sub_' . time() . '_' . rand(1000, 9999),
                    'userId' => $_SESSION['currentUser']['id'],
                    'packageName' => $_POST['packageName'] ?? '',
                    'sessions' => $_POST['sessions'] ?? 0,
                    'price' => $_POST['price'] ?? 0,
                    'currency' => $_POST['currency'] ?? '',
                    'currencyName' => $_POST['currencyName'] ?? '',
                    'duration' => $_POST['duration'] ?? 0,
                    'paymentMethod' => $_POST['paymentMethod'] ?? '',
                    'paymentReference' => $_POST['paymentReference'] ?? '',
                    'status' => 'pending',
                    'adminNotes' => $_POST['adminNotes'] ?? '',
                    'startDate' => $_POST['startDate'] ?? date('Y-m-d H:i:s'),
                    'endDate' => $_POST['endDate'] ?? date('Y-m-d H:i:s', strtotime('+30 days')),
                    'createdAt' => date('Y-m-d H:i:s'),
                    'updatedAt' => date('Y-m-d H:i:s')
                ];
                
                // التحقق من البيانات المطلوبة
                $requiredFields = ['packageName', 'sessions', 'price', 'currency', 'duration', 'paymentMethod', 'paymentReference'];
                foreach ($requiredFields as $field) {
                    if (empty($subscriptionData[$field])) {
                        $response = ['success' => false, 'message' => 'حقل ' . $field . ' مطلوب'];
                        break 2;
                    }
                }
                
                // إدراج الاشتراك الجديد
                $sql = "INSERT INTO subscriptions (id, userId, packageName, sessions, price, currency, currencyName, duration, paymentMethod, paymentReference, status, adminNotes, startDate, endDate, createdAt, updatedAt) 
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
                
                $stmt = $pdo->prepare($sql);
                $stmt->execute(array_values($subscriptionData));
                
                $response = [
                    'success' => true, 
                    'message' => 'تم حفظ بيانات الاشتراك', 
                    'subscriptionId' => $subscriptionData['id']
                ];
                break;
                
            case 'getUserSubscriptions':
                $userId = $_POST['userId'] ?? ($_SESSION['currentUser']['id'] ?? '');
                
                if (empty($userId)) {
                    $response = ['success' => false, 'message' => 'معرف المستخدم مطلوب'];
                    break;
                }
                
                $stmt = $pdo->prepare("SELECT * FROM subscriptions WHERE userId = ? ORDER BY createdAt DESC");
                $stmt->execute([$userId]);
                $subscriptions = $stmt->fetchAll();
                
                $response = [
                    'success' => true, 
                    'subscriptions' => $subscriptions
                ];
                break;
                
            case 'getAllSubscriptions':
                // التحقق من صلاحية الإدمن
                if (!isset($_SESSION['currentUser']) || !isset($_SESSION['isAdmin']) || !$_SESSION['isAdmin']) {
                    $response = ['success' => false, 'message' => 'صلاحية غير كافية'];
                    break;
                }
                
                $stmt = $pdo->prepare("SELECT s.*, u.firstName, u.lastName, u.email, u.phone 
                                      FROM subscriptions s 
                                      LEFT JOIN users u ON s.userId = u.id 
                                      ORDER BY s.createdAt DESC");
                $stmt->execute();
                $subscriptions = $stmt->fetchAll();
                
                $response = [
                    'success' => true, 
                    'subscriptions' => $subscriptions
                ];
                break;
                
            case 'updateSubscriptionStatus':
                // التحقق من صلاحية الإدمن
                if (!isset($_SESSION['currentUser']) || !isset($_SESSION['isAdmin']) || !$_SESSION['isAdmin']) {
                    $response = ['success' => false, 'message' => 'صلاحية غير كافية'];
                    break;
                }
                
                $subscriptionId = $_POST['subscriptionId'] ?? '';
                $status = $_POST['status'] ?? '';
                $adminNotes = $_POST['adminNotes'] ?? '';
                
                if (empty($subscriptionId) || empty($status)) {
                    $response = ['success' => false, 'message' => 'معرف الاشتراك والحالة مطلوبان'];
                    break;
                }
                
                $validStatuses = ['pending', 'approved', 'rejected', 'completed'];
                if (!in_array($status, $validStatuses)) {
                    $response = ['success' => false, 'message' => 'حالة غير صالحة'];
                    break;
                }
                
                $stmt = $pdo->prepare("UPDATE subscriptions SET status = ?, adminNotes = ?, updatedAt = NOW() WHERE id = ?");
                $stmt->execute([$status, $adminNotes, $subscriptionId]);
                
                if ($stmt->rowCount() > 0) {
                    $response = ['success' => true, 'message' => 'تم تحديث حالة الاشتراك'];
                } else {
                    $response = ['success' => false, 'message' => 'الاشتراك غير موجود'];
                }
                break;
                
            case 'savePayment':
                // التحقق من وجود مستخدم مسجل الدخول
                if (!isset($_SESSION['currentUser'])) {
                    $response = ['success' => false, 'message' => 'يجب تسجيل الدخول أولاً'];
                    break;
                }
                
                $paymentData = [
                    'id' => 'pay_' . time() . '_' . rand(1000, 9999),
                    'userId' => $_SESSION['currentUser']['id'],
                    'packageName' => $_POST['packageName'] ?? '',
                    'sessions' => $_POST['sessions'] ?? 0,
                    'price' => $_POST['price'] ?? 0,
                    'currency' => $_POST['currency'] ?? '',
                    'currencyName' => $_POST['currencyName'] ?? '',
                    'duration' => $_POST['duration'] ?? 0,
                    'paymentMethod' => $_POST['paymentMethod'] ?? '',
                    'reference' => $_POST['reference'] ?? '',
                    'transferDate' => $_POST['transferDate'] ?? date('Y-m-d'),
                    'transferAmount' => $_POST['transferAmount'] ?? 0,
                    'transferNumber' => $_POST['transferNumber'] ?? '',
                    'status' => 'pending',
                    'adminNotes' => $_POST['adminNotes'] ?? '',
                    'createdAt' => date('Y-m-d H:i:s'),
                    'updatedAt' => date('Y-m-d H:i:s')
                ];
                
                // التحقق من البيانات المطلوبة
                $requiredFields = ['packageName', 'sessions', 'price', 'currency', 'paymentMethod', 'reference', 'transferDate', 'transferAmount'];
                foreach ($requiredFields as $field) {
                    if (empty($paymentData[$field])) {
                        $response = ['success' => false, 'message' => 'حقل ' . $field . ' مطلوب'];
                        break 2;
                    }
                }
                
                // إدراج الدفع الجديد
                $sql = "INSERT INTO payments (id, userId, packageName, sessions, price, currency, currencyName, duration, paymentMethod, reference, transferDate, transferAmount, transferNumber, status, adminNotes, createdAt, updatedAt) 
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
                
                $stmt = $pdo->prepare($sql);
                $stmt->execute(array_values($paymentData));
                
                $response = [
                    'success' => true, 
                    'message' => 'تم حفظ بيانات الدفع', 
                    'paymentId' => $paymentData['id']
                ];
                break;
                
            case 'getAllPayments':
                // التحقق من صلاحية الإدمن
                if (!isset($_SESSION['currentUser']) || !isset($_SESSION['isAdmin']) || !$_SESSION['isAdmin']) {
                    $response = ['success' => false, 'message' => 'صلاحية غير كافية'];
                    break;
                }
                
                $stmt = $pdo->prepare("SELECT p.*, u.firstName, u.lastName, u.email, u.phone 
                                      FROM payments p 
                                      LEFT JOIN users u ON p.userId = u.id 
                                      ORDER BY p.createdAt DESC");
                $stmt->execute();
                $payments = $stmt->fetchAll();
                
                $response = [
                    'success' => true, 
                    'payments' => $payments
                ];
                break;
                
            case 'saveClass':
                // التحقق من صلاحية الإدمن
                if (!isset($_SESSION['currentUser']) || !isset($_SESSION['isAdmin']) || !$_SESSION['isAdmin']) {
                    $response = ['success' => false, 'message' => 'صلاحية غير كافية'];
                    break;
                }
                
                $classData = [
                    'id' => 'cls_' . time() . '_' . rand(1000, 9999),
                    'userId' => $_POST['userId'] ?? '',
                    'date' => $_POST['date'] ?? date('Y-m-d H:i:s'),
                    'time' => $_POST['time'] ?? date('H:i:s'),
                    'duration' => $_POST['duration'] ?? 0,
                    'status' => $_POST['status'] ?? 'مجدولة',
                    'subject' => $_POST['subject'] ?? 'القرآن الكريم',
                    'teacher' => $_POST['teacher'] ?? 'الشيخ أحمد إيهاب',
                    'createdAt' => date('Y-m-d H:i:s'),
                    'updatedAt' => date('Y-m-d H:i:s')
                ];
                
                // التحقق من البيانات المطلوبة
                $requiredFields = ['userId', 'date', 'duration'];
                foreach ($requiredFields as $field) {
                    if (empty($classData[$field])) {
                        $response = ['success' => false, 'message' => 'حقل ' . $field . ' مطلوب'];
                        break 2;
                    }
                }
                
                // إدراج الحصة الجديدة
                $sql = "INSERT INTO classes (id, userId, date, time, duration, status, subject, teacher, createdAt, updatedAt) 
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
                
                $stmt = $pdo->prepare($sql);
                $stmt->execute(array_values($classData));
                
                $response = [
                    'success' => true, 
                    'message' => 'تم حفظ بيانات الحصة', 
                    'classId' => $classData['id']
                ];
                break;
                
            case 'getUserClasses':
                $userId = $_POST['userId'] ?? ($_SESSION['currentUser']['id'] ?? '');
                
                if (empty($userId)) {
                    $response = ['success' => false, 'message' => 'معرف المستخدم مطلوب'];
                    break;
                }
                
                $stmt = $pdo->prepare("SELECT * FROM classes WHERE userId = ? ORDER BY date DESC");
                $stmt->execute([$userId]);
                $classes = $stmt->fetchAll();
                
                $response = [
                    'success' => true, 
                    'classes' => $classes
                ];
                break;
                
            case 'getAllClasses':
                // التحقق من صلاحية الإدمن
                if (!isset($_SESSION['currentUser']) || !isset($_SESSION['isAdmin']) || !$_SESSION['isAdmin']) {
                    $response = ['success' => false, 'message' => 'صلاحية غير كافية'];
                    break;
                }
                
                $stmt = $pdo->prepare("SELECT c.*, u.firstName, u.lastName, u.email, u.phone 
                                      FROM classes c 
                                      LEFT JOIN users u ON c.userId = u.id 
                                      ORDER BY c.date DESC");
                $stmt->execute();
                $classes = $stmt->fetchAll();
                
                $response = [
                    'success' => true, 
                    'classes' => $classes
                ];
                break;
                
            case 'updateClass':
                // التحقق من صلاحية الإدمن
                if (!isset($_SESSION['currentUser']) || !isset($_SESSION['isAdmin']) || !$_SESSION['isAdmin']) {
                    $response = ['success' => false, 'message' => 'صلاحية غير كافية'];
                    break;
                }
                
                $classId = $_POST['classId'] ?? '';
                $updatedData = $_POST['updatedData'] ?? [];
                
                if (empty($classId) || empty($updatedData)) {
                    $response = ['success' => false, 'message' => 'معرف الحصة والبيانات المحدثة مطلوبان'];
                    break;
                }
                
                // بناء استعلام التحديث ديناميكياً
                $updateFields = [];
                $updateValues = [];
                
                foreach ($updatedData as $field => $value) {
                    $updateFields[] = "$field = ?";
                    $updateValues[] = $value;
                }
                
                $updateFields[] = "updatedAt = NOW()";
                $updateValues[] = $classId;
                
                $sql = "UPDATE classes SET " . implode(', ', $updateFields) . " WHERE id = ?";
                $stmt = $pdo->prepare($sql);
                $stmt->execute($updateValues);
                
                if ($stmt->rowCount() > 0) {
                    $response = ['success' => true, 'message' => 'تم تحديث بيانات الحصة'];
                } else {
                    $response = ['success' => false, 'message' => 'الحصة غير موجودة'];
                }
                break;
                
            case 'adminLogin':
                $username = $_POST['adminUsername'] ?? '';
                $password = $_POST['adminPassword'] ?? '';
                
                // التحقق من بيانات الإدمن (يمكن استبدالها بالتحقق من قاعدة البيانات)
                $adminUsers = [
                    "AhmedMaher" => "01142211937",
                    "AhmedEhab" => "01144342051"
                ];
                
                if (isset($adminUsers[$username]) && $adminUsers[$username] === $password) {
                    $_SESSION['isAdmin'] = true;
                    $response = ['success' => true, 'message' => 'تم تسجيل الدخول كمسؤول'];
                } else {
                    $response = ['success' => false, 'message' => 'اسم المستخدم أو كلمة المرور غير صحيحة'];
                }
                break;
                
            case 'logout':
                session_destroy();
                $response = ['success' => true, 'message' => 'تم تسجيل الخروج بنجاح'];
                break;
                
            default:
                $response = ['success' => false, 'message' => 'إجراء غير معروف'];
        }
        
    } catch (PDOException $e) {
        $response = ['success' => false, 'message' => 'خطأ في قاعدة البيانات: ' . $e->getMessage()];
    } catch (Exception $e) {
        $response = ['success' => false, 'message' => 'خطأ عام: ' . $e->getMessage()];
    }
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit;
}

// معالجة طلبات GET (لأغراض الاختبار)
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $action = $_GET['action'] ?? '';
    
    if ($action === 'test') {
        echo json_encode(['success' => true, 'message' => 'الخدمة تعمل بشكل صحيح'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    
    if ($action === 'initdb' && file_exists('config.php')) {
        require_once 'config.php';
        initializeDatabase();
        echo json_encode(['success' => true, 'message' => 'تم تهيئة قاعدة البيانات'], JSON_UNESCAPED_UNICODE);
        exit;
    }
}

// إذا لم يكن هناك طلب معروف
http_response_code(404);
echo json_encode(['success' => false, 'message' => 'طلب غير معروف'], JSON_UNESCAPED_UNICODE);
?>