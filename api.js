// api.js - الإصدار المصحح
const API_BASE_URL = window.location.origin;

// كائن state العام
const state = {
    selectedPackage: '',
    selectedPackageName: '',
    selectedPackageSessions: '',
    selectedPackagePrice: '',
    selectedPackageCurrency: '',
    selectedPackageCurrencyName: '',
    selectedPackageDuration: '',
    selectedPaymentMethod: '',
    referenceNumber: '',
    currentUser: null,
    currentCurrency: 'SAR',
    currentCurrencyName: 'ريال سعودي',
    isAdmin: false,
    currentFilter: 'all',
    adminUsers: {
        "AhmedMaher": "01142211937",
        "AhmedEhab": "01144342051"
    },
    currencyRates: {
        SAR: { young: [100, 160, 240], youth: [100, 160, 240], adult: [100, 160, 240], symbol: "ريال سعودي" },
        AED: { young: [100, 160, 240], youth: [100, 160, 240], adult: [100, 160, 240], symbol: "درهم إماراتي" },
        QAR: { young: [100, 160, 240], youth: [100, 160, 240], adult: [100, 160, 240], symbol: "ريال قطري" },
        KWD: { young: [16, 24, 30], youth: [16, 24, 30], adult: [16, 24, 30], symbol: "دينار كويتي" },
        BHD: { young: [10, 16, 24], youth: [10, 16, 24], adult: [10, 16, 24], symbol: "دينار بحريني" },
        OMR: { young: [10, 16, 24], youth: [10, 16, 24], adult: [10, 16, 24], symbol: "ريال عماني" }
    },
    classes: []
};

// وظيفة الاتصال بالAPI
async function apiRequest(data = {}) {
    try {
        const formData = new FormData();
        for (const key in data) {
            formData.append(key, data[key]);
        }
        
        const response = await fetch(`${API_BASE_URL}/storage.php`, {
            method: 'POST',
            body: formData
        });
        
        // إذا كان هناك خطأ في الشبكة
        if (!response.ok) {
            throw new Error(`خطأ في الشبكة: ${response.status}`);
        }
        
        const result = await response.json();
        return result;
        
    } catch (error) {
        console.error('API Request Error:', error);
        
        // في حالة الخطأ، نستخدم التخزين المحلي مؤقتاً
        return await handleFallbackRequest(data);
    }
}

// بديل عند فشل الاتصال بالسيرفر
async function handleFallbackRequest(data = {}) {
    console.log("الانتقال لوضع التخزين المحلي due to server error");
    
    // محاكاة وقت الانتظار للطلب
    await new Promise(resolve => setTimeout(resolve, 300));
    
    switch (data.action) {
        case 'loginUser':
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const user = users.find(u => u.email === data.email && u.password === data.password);
            
            if (user) {
                // حفظ في حالة التطبيق
                state.currentUser = user;
                localStorage.setItem('currentUser', JSON.stringify(user));
                return { success: true, message: 'تم تسجيل الدخول', user };
            } else {
                return { success: false, message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' };
            }
            
        case 'getCurrentUser':
            const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
            if (currentUser) {
                state.currentUser = currentUser;
                return { success: true, user: currentUser };
            } else {
                return { success: false, message: 'لا يوجد مستخدم مسجل الدخول' };
            }
            
        case 'saveUser':
            const newUser = {
                id: 'user_' + Date.now(),
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                phone: data.phone,
                password: data.password,
                country: data.country,
                age: data.age,
                gender: data.gender,
                currentLevel: data.currentLevel,
                goals: data.goals || '',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
            
            // التحقق من عدم وجود مستخدم بنفس البريد
            if (existingUsers.find(u => u.email === data.email)) {
                return { success: false, message: 'البريد الإلكتروني مسجل مسبقاً' };
            }
            
            existingUsers.push(newUser);
            localStorage.setItem('users', JSON.stringify(existingUsers));
            localStorage.setItem('currentUser', JSON.stringify(newUser));
            state.currentUser = newUser;
            
            return { success: true, message: 'تم إنشاء الحساب بنجاح', userId: newUser.id };
            
        default:
            return { success: false, message: 'الإجراء غير متاح في الوضع المحلي' };
    }
}

// دوال إدارة المستخدمين
async function saveUser(userData) {
    return await apiRequest({ action: 'saveUser', ...userData });
}

async function loginUser(email, password) {
    return await apiRequest({ action: 'loginUser', email, password });
}

async function getCurrentUser() {
    const response = await apiRequest({ action: 'getCurrentUser' });
    if (response.success) {
        state.currentUser = response.user;
        return response.user;
    }
    return null;
}

// دوال إدارة الاشتراكات
async function saveSubscription(subscriptionData) {
    // في الوضع المحلي، نخزن في localStorage
    if (!state.currentUser) {
        return { success: false, message: 'يجب تسجيل الدخول أولاً' };
    }
    
    const newSubscription = {
        id: 'sub_' + Date.now(),
        userId: state.currentUser.id,
        ...subscriptionData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'pending'
    };
    
    const subscriptions = JSON.parse(localStorage.getItem('subscriptions') || '[]');
    subscriptions.push(newSubscription);
    localStorage.setItem('subscriptions', JSON.stringify(subscriptions));
    
    return { success: true, message: 'تم حفظ بيانات الاشتراك', subscriptionId: newSubscription.id };
}

async function getUserSubscriptions(userId) {
    const subscriptions = JSON.parse(localStorage.getItem('subscriptions') || '[]');
    return subscriptions.filter(sub => sub.userId === userId);
}

async function getAllSubscriptions() {
    return JSON.parse(localStorage.getItem('subscriptions') || '[]');
}

async function updateSubscriptionStatus(subscriptionId, status, adminNotes = '') {
    const subscriptions = JSON.parse(localStorage.getItem('subscriptions') || '[]');
    const subscription = subscriptions.find(sub => sub.id === subscriptionId);
    
    if (subscription) {
        subscription.status = status;
        subscription.adminNotes = adminNotes;
        subscription.updatedAt = new Date().toISOString();
        localStorage.setItem('subscriptions', JSON.stringify(subscriptions));
        return { success: true, message: 'تم تحديث حالة الاشتراك' };
    }
    
    return { success: false, message: 'الاشتراك غير موجود' };
}

// دوال إدارة المدفوعات
async function savePayment(paymentData) {
    if (!state.currentUser) {
        return { success: false, message: 'يجب تسجيل الدخول أولاً' };
    }
    
    const newPayment = {
        id: 'pay_' + Date.now(),
        userId: state.currentUser.id,
        ...paymentData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'pending'
    };
    
    const payments = JSON.parse(localStorage.getItem('payments') || '[]');
    payments.push(newPayment);
    localStorage.setItem('payments', JSON.stringify(payments));
    
    return { success: true, message: 'تم حفظ بيانات الدفع', paymentId: newPayment.id };
}

// دوال إدارة الحصص
async function saveClass(classData) {
    const newClass = {
        id: 'cls_' + Date.now(),
        ...classData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    const classes = JSON.parse(localStorage.getItem('classes') || '[]');
    classes.push(newClass);
    localStorage.setItem('classes', JSON.stringify(classes));
    
    return { success: true, message: 'تم حفظ بيانات الحصة', classId: newClass.id };
}

async function getUserClasses(userId) {
    const classes = JSON.parse(localStorage.getItem('classes') || '[]');
    return classes.filter(cls => cls.userId === userId);
}

async function getAllClasses() {
    return JSON.parse(localStorage.getItem('classes') || '[]');
}

async function updateClass(classId, updatedData) {
    const classes = JSON.parse(localStorage.getItem('classes') || '[]');
    const classItem = classes.find(cls => cls.id === classId);
    
    if (classItem) {
        Object.assign(classItem, updatedData);
        classItem.updatedAt = new Date().toISOString();
        localStorage.setItem('classes', JSON.stringify(classes));
        return { success: true, message: 'تم تحديث حالة الحصة' };
    }
    
    return { success: false, message: 'الحصة غير موجودة' };
}

// دالة إنشاء معرف فريد
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// تهيئة التطبيق
async function initializeApp() {
    // التحقق من وجود مستخدم مسجل دخوله مسبقاً
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            state.currentUser = JSON.parse(savedUser);
            updateUIForLoggedInUser(state.currentUser);
        } catch (e) {
            console.error('Error parsing saved user:', e);
            localStorage.removeItem('currentUser');
        }
    }
    
    // تهيئة البيانات إذا لم تكن موجودة
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
    if (!localStorage.getItem('subscriptions')) {
        localStorage.setItem('subscriptions', JSON.stringify([]));
    }
    if (!localStorage.getItem('payments')) {
        localStorage.setItem('payments', JSON.stringify([]));
    }
    if (!localStorage.getItem('classes')) {
        localStorage.setItem('classes', JSON.stringify([]));
    }
    
    showAuthForm('register');
    setupPackageButtons();
}

// جعل المتغيرات والدوال متاحة عالمياً
window.state = state;
window.apiRequest = apiRequest;
window.saveUser = saveUser;
window.loginUser = loginUser;
window.getCurrentUser = getCurrentUser;
window.saveSubscription = saveSubscription;
window.getUserSubscriptions = getUserSubscriptions;
window.getAllSubscriptions = getAllSubscriptions;
window.updateSubscriptionStatus = updateSubscriptionStatus;
window.savePayment = savePayment;
window.saveClass = saveClass;
window.getUserClasses = getUserClasses;
window.getAllClasses = getAllClasses;
window.updateClass = updateClass;
window.generateId = generateId;
window.initializeApp = initializeApp;

// بدء التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});