<?php
header('Content-Type: text/html; charset=utf-8');
header('Content-Type: application/json; charset=utf-8');
echo json_encode($response, JSON_UNESCAPED_UNICODE);
?>
<?php
// storage.php - نسخة مبسطة
error_reporting(E_ALL);
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);

// إعدادات الجلسة
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// معالجة الطلبات
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    
    $action = $_POST['action'] ?? '';
    $response = ['success' => false, 'message' => 'إجراء غير معروف'];
    
    try {
        // بيانات الاتصال
        $host = 'localhost';
        $dbname = 'academya_alrahman';
        $username = 'academya_alrahman';
        $password = '89Qu1Bx^xvlA';
        
        // الاتصال بقاعدة البيانات
        $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        switch ($action) {
            case 'loginUser':
                $email = $_POST['email'] ?? '';
                $password = $_POST['password'] ?? '';
                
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
                
            default:
                $response = ['success' => false, 'message' => 'إجراء غير معروف'];
        }
        
    } catch (PDOException $e) {
        $response = ['success' => false, 'message' => 'خطأ في قاعدة البيانات: ' . $e->getMessage()];
    } catch (Exception $e) {
        $response = ['success' => false, 'message' => 'خطأ عام: ' . $e->getMessage()];
    }
    
    echo json_encode($response);
    exit;
}
?>