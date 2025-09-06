// ===== وظائف إدارة الواجهة =====
function showSection(id) {
    console.log("محاولة عرض القسم: ", id);
    
    // إخفاء جميع الأقسام
    document.querySelectorAll('section').forEach(sec => {
        sec.classList.remove('active');
    });
    
    // إظهار القسم المطلوب
    const targetSection = document.getElementById(id);
    if (targetSection) {
        targetSection.classList.add('active');
        console.log("تم عرض القسم: ", id);
        
        // حفظ الحالة بعد التأكد من عرض القسم
        setTimeout(saveAppState, 100);
    } else {
        console.error("القسم غير موجود: ", id);
    }
    
    // تحريك الصفحة للأعلى
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // تحميل البيانات إذا لزم الأمر
    if (id === 'admin') {
        if (state.isAdmin) {
            loadAdminData();
        } else {
            showSection('adminLogin');
        }
    } else if (id === 'student') {
        loadStudentDashboard();
    }
}

function showAuthForm(formType) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');
    
    if (formType === 'login') {
        if (loginForm) loginForm.style.display = 'block';
        if (registerForm) registerForm.style.display = 'none';
        if (loginTab) loginTab.classList.add('active');
        if (registerTab) registerTab.classList.remove('active');
    } else {
        if (loginForm) loginForm.style.display = 'none';
        if (registerForm) registerForm.style.display = 'block';
        if (loginTab) loginTab.classList.remove('active');
        if (registerTab) registerTab.classList.add('active');
    }
    
    // حفظ حالة المصادقة
    localStorage.setItem('authForm', formType);
}

function updateUIForLoggedInUser(user) {
    const authBtn = document.getElementById('authBtn');
    const studentBtn = document.getElementById('studentBtn');
    
    if (authBtn) {
        authBtn.innerHTML = '<i class="fas fa-user"></i> الملف الشخصي';
        authBtn.setAttribute('onclick', "showSection('welcome')");
    }
    
    if (studentBtn) {
        studentBtn.style.display = 'inline-block';
    }
}

function showAlert(message, type) {
    // إزالة أي تنبيهات سابقة
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    
    let icon = '';
    switch(type) {
        case 'success':
            icon = '<i class="fas fa-check-circle"></i>';
            break;
        case 'error':
            icon = '<i class="fas fa-exclamation-circle"></i>';
            break;
        case 'warning':
            icon = '<i class="fas fa-exclamation-triangle"></i>';
            break;
        case 'info':
            icon = '<i class="fas fa-info-circle"></i>';
            break;
    }
    
    alertDiv.innerHTML = `${icon} ${message}`;
    
    document.body.insertBefore(alertDiv, document.body.firstChild);
    
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.parentNode.removeChild(alertDiv);
        }
    }, 5000);
}

function setupPackageButtons() {
    document.querySelectorAll('.package-btn').forEach(button => {
        button.addEventListener('click', function() {
            if (!this.disabled) {
                selectPackage(
                    this.dataset.package,
                    this.dataset.sessions,
                    this.dataset.price,
                    this.dataset.currency,
                    this.dataset.currencyName,
                    this.dataset.duration
                );
            }
        });
    });
}

function selectPackage(packageName, sessions, price, currency, currencyName, duration) {
    state.selectedPackage = packageName;
    state.selectedPackageName = packageName;
    state.selectedPackageSessions = sessions;
    state.selectedPackagePrice = price;
    state.selectedPackageCurrency = currency;
    state.selectedPackageCurrencyName = currencyName;
    state.selectedPackageDuration = duration;
    
    showSection('payment');
}

function selectPaymentMethod(method) {
    state.selectedPaymentMethod = method;
    
    document.querySelectorAll('.pay-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    event.currentTarget.classList.add('selected');
    
    const paymentDetails = document.getElementById('paymentDetails');
    if (paymentDetails) {
        paymentDetails.classList.add('active');
    }
    
    // إظهار تفاصيل طريقة الدفع المحددة
    document.getElementById('bankDetails').style.display = 'none';
    document.getElementById('vodafoneDetails').style.display = 'none';
    document.getElementById('etisalatDetails').style.display = 'none';
    document.getElementById('orangeDetails').style.display = 'none';
    
    if (method === 'الحساب البنكي') {
        document.getElementById('bankDetails').style.display = 'block';
    } else if (method === 'فودافون كاش') {
        document.getElementById('vodafoneDetails').style.display = 'block';
    } else if (method === 'اتصالات كاش') {
        document.getElementById('etisalatDetails').style.display = 'block';
    } else if (method === 'أورنج كاش') {
        document.getElementById('orangeDetails').style.display = 'block';
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showAlert('تم نسخ النص: ' + text, 'success');
    }).catch(err => {
        console.error('Failed to copy: ', err);
        showAlert('فشل في نسخ النص', 'error');
    });
}

// ===== وظائف إدارة المستخدم =====
async function handleRegister(event) {
    event.preventDefault();
    
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (password !== confirmPassword) {
        showAlert('كلمات المرور غير متطابقة!', 'error');
        return false;
    }
    
    if (password.length < 6) {
        showAlert('كلمة المرور يجب أن تكون至少 6 أحرف', 'error');
        return false;
    }
    
    const userData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        password: password,
        country: document.getElementById('country').value,
        age: document.getElementById('age').value,
        gender: document.getElementById('gender').value,
        currentLevel: document.getElementById('currentLevel').value,
        goals: document.getElementById('goals').value
    };
    
    const result = await saveUser(userData);
    
    if (result.success) {
        // تسجيل الدخول تلقائياً بعد التسجيل
        const loginResult = await loginUser(userData.email, userData.password);
        if (loginResult.success) {
            showWelcomeMessage(loginResult.user);
        }
    } else {
        showAlert(result.message, 'error');
    }
    
    return false;
}

async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const result = await loginUser(email, password);
    
    if (result.success) {
        showWelcomeMessage(result.user);
    } else {
        showAlert(result.message, 'error');
    }
    
    return false;
}

function showWelcomeMessage(user) {
    document.getElementById('welcomeName').textContent = `${user.firstName} ${user.lastName}`;
    document.getElementById('welcomeEmail').textContent = user.email;
    document.getElementById('welcomePhone').textContent = user.phone;
    document.getElementById('welcomeCountry').textContent = user.country;
    document.getElementById('welcomeAge').textContent = user.age;
    document.getElementById('welcomeLevel').textContent = user.currentLevel;
    
    // تحديث واجهة المستخدم بعد تسجيل الدخول
    updateUIForLoggedInUser(user);
    
    showSection('welcome');
}

// ===== وظائف إدارة الدفع =====
async function handlePaymentConfirmation(event) {
    event.preventDefault();
    
    const currentUser = getCurrentUser();
    if (!currentUser) {
        showAlert('يجب تسجيل الدخول أولاً', 'error');
        showSection('auth');
        return false;
    }
    
    const referenceNumber = 'REF-' + Math.floor(100000 + Math.random() * 900000);
    
    const paymentData = {
        packageName: state.selectedPackageName,
        sessions: state.selectedPackageSessions,
        price: state.selectedPackagePrice,
        currency: state.selectedPackageCurrency,
        currencyName: state.selectedPackageCurrencyName,
        duration: state.selectedPackageDuration,
        paymentMethod: state.selectedPaymentMethod,
        reference: referenceNumber,
        transferDate: document.getElementById('transferDate').value,
        transferAmount: document.getElementById('transferAmount').value,
        transferNumber: document.getElementById('transferNumber').value || ''
    };
    
    // حفظ بيانات الدفع
    const paymentResult = await savePayment(paymentData);
    
    if (paymentResult.success) {
        // حفظ بيانات الاشتراك
        const subscriptionData = {
            packageName: state.selectedPackageName,
            sessions: state.selectedPackageSessions,
            price: state.selectedPackagePrice,
            currency: state.selectedPackageCurrency,
            currencyName: state.selectedPackageCurrencyName,
            duration: state.selectedPackageDuration,
            paymentMethod: state.selectedPaymentMethod,
            paymentReference: referenceNumber,
            startDate: new Date().toISOString(),
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        };
        
        const subscriptionResult = await saveSubscription(subscriptionData);
        
        if (subscriptionResult.success) {
            document.getElementById('referenceNumber').textContent = referenceNumber;
            document.getElementById('paymentDetails').style.display = 'none';
            document.getElementById('successMessage').classList.add('active');
        } else {
            showAlert(subscriptionResult.message, 'error');
        }
    } else {
        showAlert(paymentResult.message, 'error');
    }
    
    return false;
}

// ===== وظائف إدارة الإدمن =====
function handleAdminLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    
    if (state.adminUsers[username] && state.adminUsers[username] === password) {
        state.isAdmin = true;
        showAlert('تم تسجيل الدخول بنجاح!', 'success');
        showSection('admin');
    } else {
        showAlert('اسم المستخدم أو كلمة المرور غير صحيحة!', 'error');
    }
    
    return false;
}

// ===== دوال مساعدة =====
function refreshUI() {
    // تحديث واجهة الإدمن إذا كانت visible
    if (document.getElementById('admin') && document.getElementById('admin').classList.contains('active')) {
        loadAdminData();
    }
    
    // تحديث dashboard الطالب إذا كانت visible
    if (document.getElementById('student') && document.getElementById('student').classList.contains('active')) {
        loadStudentDashboard();
    }
    
    // تحديث تفاصيل الاشتراك إذا كانت visible
    if (document.getElementById('subscription') && document.getElementById('subscription').classList.contains('active')) {
        showSubscriptionDetails();
    }
}

// ===== حفظ واستعادة حالة التطبيق =====
function saveAppState() {
    const activeSection = document.querySelector('section.active');
    if (activeSection) {
        localStorage.setItem('activeSection', activeSection.id);
    }
    
    // حفظ حالة المصادقة إذا كانت نشطة
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm && loginForm.style.display !== 'none') {
        localStorage.setItem('authForm', 'login');
    } else if (registerForm && registerForm.style.display !== 'none') {
        localStorage.setItem('authForm', 'register');
    }
}

function restoreAppState() {
    // استعادة القسم النشط
    const savedSection = localStorage.getItem('activeSection');
    if (savedSection && document.getElementById(savedSection)) {
        // إذا كان المستخدم مسجلاً دخوله ولا يحاول الوصول إلى قسم المصادقة
        const currentUser = state.currentUser;
        if (currentUser && (savedSection === 'auth' || savedSection === 'adminLogin')) {
            showSection('welcome');
        } else {
            showSection(savedSection);
        }
    }
    
    // استعادة حالة نموذج المصادقة
    const savedAuthForm = localStorage.getItem('authForm');
    if (savedAuthForm && (savedAuthForm === 'login' || savedAuthForm === 'register')) {
        showAuthForm(savedAuthForm);
    }
}

// ===== دوال إدارة لوحة التحكم =====
async function loadAdminData() {
    if (!state.isAdmin) {
        showAlert('يجب تسجيل الدخول كمسؤول أولاً', 'error');
        showSection('adminLogin');
        return;
    }

    try {
        // تحميل جميع الاشتراكات
        const subscriptions = await getAllSubscriptions();
        const payments = await getAllPayments();
        const classes = await getAllClasses();
        const users = JSON.parse(localStorage.getItem('users') || '[]');

        // عرض الاشتراكات
        displayAdminSubscriptions(subscriptions, users);
        
        // عرض الحصص
        displayAdminClasses(classes, users);
        
        // ملء قائمة الطلاب
        populateStudentSelect(users);

    } catch (error) {
        console.error('Error loading admin data:', error);
        showAlert('حدث خطأ في تحميل البيانات', 'error');
    }
}

function displayAdminSubscriptions(subscriptions, users) {
    const container = document.getElementById('requestsContainer');
    
    if (!subscriptions || subscriptions.length === 0) {
        container.innerHTML = `
            <div class="no-requests">
                <i class="fas fa-inbox" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>لا توجد طلبات اشتراك حتى الآن</p>
            </div>
        `;
        return;
    }

    let html = '';
    const filteredSubscriptions = filterSubscriptionsByStatus(subscriptions, state.currentFilter);

    filteredSubscriptions.forEach(sub => {
        const user = users.find(u => u.id === sub.userId) || {};
        const userName = user.firstName ? `${user.firstName} ${user.lastName}` : 'مستخدم غير معروف';

        html += `
            <div class="request-card ${sub.status}">
                <div class="request-header">
                    <div class="request-title">${sub.packageName}</div>
                    <div class="request-status status-${sub.status}">${getStatusText(sub.status)}</div>
                </div>
                <div class="request-details">
                    <div class="request-detail">
                        <span>الطالب:</span>
                        <span>${userName}</span>
                    </div>
                    <div class="request-detail">
                        <span>الباقة:</span>
                        <span>${sub.sessions} حصص - ${sub.duration} دقيقة</span>
                    </div>
                    <div class="request-detail">
                        <span>السعر:</span>
                        <span>${sub.price} ${sub.currencyName}</span>
                    </div>
                    <div class="request-detail">
                        <span>طريقة الدفع:</span>
                        <span>${sub.paymentMethod}</span>
                    </div>
                    <div class="request-detail">
                        <span>تاريخ الطلب:</span>
                        <span>${new Date(sub.createdAt).toLocaleDateString('ar-EG')}</span>
                    </div>
                </div>
                ${sub.status === 'pending' ? `
                <div class="request-actions">
                    <button class="btn btn-sm btn-approve" onclick="updateSubscriptionStatus('${sub.id}', 'approved')">
                        <i class="fas fa-check"></i> قبول
                    </button>
                    <button class="btn btn-sm btn-reject" onclick="updateSubscriptionStatus('${sub.id}', 'rejected')">
                        <i class="fas fa-times"></i> رفض
                    </button>
                </div>
                ` : ''}
            </div>
        `;
    });

    container.innerHTML = html;
}
function filterSubscriptionsByStatus(subscriptions, filter) {
    if (filter === 'all') return subscriptions;
    return subscriptions.filter(sub => sub.status === filter);
}

function getStatusText(status) {
    const statusMap = {
        'pending': 'قيد الانتظار',
        'approved': 'مقبول',
        'rejected': 'مرفوض',
        'completed': 'مكتمل'
    };
    return statusMap[status] || status;
}

function filterRequests(filter) {
    state.currentFilter = filter;
    
    // تحديث الأزرار النشطة
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // إعادة تحميل البيانات
    loadAdminData();
}

async function updateSubscriptionStatus(subscriptionId, status) {
    // إزالة السطر الذي يظهر prompt للملاحظات
    const adminNotes = ''; // تم إزالة prompt
    
    if (status === 'rejected') {
        // إذا كان الرفض، نطلب الملاحظات بطريقة أخرى
        const notes = prompt('أضف سبب الرفض (مطلوب):') || '';
        if (!notes) {
            showAlert('يجب إضافة سبب الرفض', 'warning');
            return;
        }
        adminNotes = notes;
    }

    const result = await updateSubscriptionStatus(subscriptionId, status, adminNotes);
    
    if (result.success) {
        showAlert(`تم ${status === 'approved' ? 'قبول' : 'رفض'} الاشتراك بنجاح`, 'success');
        loadAdminData();
    } else {
        showAlert('فشل في تحديث حالة الاشتراك', 'error');
    }
}
function populateStudentSelect(users) {
    const select = document.getElementById('studentSelect');
    if (!select) return;

    select.innerHTML = '<option value="">اختر الطالب</option>';
    
    users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = `${user.firstName} ${user.lastName} - ${user.email}`;
        select.appendChild(option);
    });
}

async function loadStudentSubscriptions() {
    const studentId = document.getElementById('studentSelect').value;
    
    if (!studentId) {
        showAlert('يرجى اختيار طالب أولاً', 'warning');
        return;
    }

    const subscriptions = await getUserSubscriptions(studentId);
    displayStudentSubscriptions(subscriptions);
}

function displayStudentSubscriptions(subscriptions) {
    // تنفيذ عرض اشتراكات الطالب المحدد
    console.log('Student subscriptions:', subscriptions);
    showAlert(`تم تحميل ${subscriptions.length} اشتراك للطالب المحدد`, 'info');
}

// ===== دوال إدارة الحصص =====
async function scheduleClass() {
    const dateTime = document.getElementById('classDateTime').value;
    const duration = document.getElementById('classDuration').value;
    const studentId = document.getElementById('studentSelect').value;

    if (!dateTime) {
        showAlert('يجب تحديد تاريخ ووقت الحصة', 'error');
        return;
    }

    if (!studentId) {
        showAlert('يجب اختيار طالب أولاً', 'error');
        return;
    }

    const classData = {
        userId: studentId,
        date: new Date(dateTime).toISOString(),
        time: new Date(dateTime).toLocaleTimeString('ar-EG'),
        duration: parseInt(duration),
        subject: 'القرآن الكريم',
        teacher: 'الشيخ أحمد إيهاب',
        status: 'مجدولة'
    };

    const result = await saveClass(classData);
    
    if (result.success) {
        showAlert('تم جدولة الحصة بنجاح', 'success');
        document.getElementById('classDateTime').value = '';
        loadAdminData();
    } else {
        showAlert('فشل في جدولة الحصة', 'error');
    }
}

function displayAdminClasses(classes, users) {
    const container = document.getElementById('adminClassesList');
    
    if (!classes || classes.length === 0) {
        container.innerHTML = `
            <div class="class-item">
                <div class="class-date">لا توجد حصص مجدولة بعد</div>
                <div class="class-status status-pending">قيد الانتظار</div>
            </div>
        `;
        return;
    }

    let html = '';
    classes.forEach(cls => {
        const user = users.find(u => u.id === cls.userId) || {};
        const userName = user.firstName ? `${user.firstName} ${user.lastName}` : 'مستخدم غير معروف';
        const classDate = new Date(cls.date);
        const now = new Date();
        const status = classDate > now ? 'upcoming' : 'completed';

        html += `
            <div class="class-item">
                <div class="class-date">
                    <i class="fas fa-calendar-alt"></i>
                    ${classDate.toLocaleDateString('ar-EG')} - ${classDate.toLocaleTimeString('ar-EG')}
                </div>
                <div class="class-info">
                    <strong>الطالب:</strong> ${userName} | 
                    <strong>المدة:</strong> ${cls.duration} دقيقة |
                    <strong>الحالة:</strong> 
                    <span class="class-status status-${status}">
                        ${status === 'upcoming' ? 'قادمة' : 'مكتملة'}
                    </span>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

// ===== دوال لوحة تحكم الطالب =====
async function loadStudentDashboard() {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
        showAlert('يجب تسجيل الدخول أولاً', 'error');
        showSection('auth');
        return;
    }

    try {
        const subscriptions = await getUserSubscriptions(currentUser.id);
        const classes = await getUserClasses(currentUser.id);

        // تحديث إحصائيات التقدم
        updateProgressStats(subscriptions, classes);
        
        // عرض الحصص
        displayStudentClasses(classes);

    } catch (error) {
        console.error('Error loading student dashboard:', error);
        showAlert('حدث خطأ في تحميل البيانات', 'error');
    }
}

function updateProgressStats(subscriptions, classes) {
    if (subscriptions.length === 0) return;

    const totalSessions = subscriptions.reduce((sum, sub) => sum + parseInt(sub.sessions), 0);
    const completedClasses = classes.filter(cls => cls.status === 'completed').length;
    const upcomingClasses = classes.filter(cls => {
        const classDate = new Date(cls.date);
        return classDate > new Date() && cls.status !== 'completed';
    }).length;

    const progressPercentage = totalSessions > 0 ? Math.round((completedClasses / totalSessions) * 100) : 0;

    // تحديث واجهة المستخدم
    document.getElementById('completedClasses').textContent = completedClasses;
    document.getElementById('totalClasses').textContent = totalSessions;
    document.getElementById('upcomingClasses').textContent = upcomingClasses;
    document.getElementById('progressPercentage').textContent = `${progressPercentage}%`;

    // تحديث أشرطة التقدم
    document.getElementById('completedProgress').style.width = `${(completedClasses / totalSessions) * 100}%`;
    document.getElementById('percentageProgress').style.width = `${progressPercentage}%`;
}

function displayStudentClasses(classes) {
    const container = document.getElementById('studentClassesList');
    
    if (!classes || classes.length === 0) {
        container.innerHTML = `
            <div class="class-card pending">
                <div class="class-header">
                    <div class="class-title">جاري جدولة الحصص</div>
                    <div class="class-status status-pending">قيد الانتظار</div>
                </div>
                <div class="class-details">
                    <div class="class-detail">
                        <span class="detail-label">التاريخ والوقت</span>
                        <span class="detail-value">سيتم تحديده قريباً</span>
                    </div>
                    <div class="class-detail">
                        <span class="detail-label">المدة</span>
                        <span class="detail-value">-</span>
                    </div>
                    <div class="class-detail">
                        <span class="detail-label">المعلم</span>
                        <span class="detail-value">سيتم تعيينه</span>
                    </div>
                </div>
                <p style="text-align: center; margin-top: 1rem; color: #666;">
                    <i class="fas fa-info-circle"></i> سيتم إعلامك بجدول الحصص عند اكتمال الجدولة
                </p>
            </div>
        `;
        return;
    }

    let html = '';
    classes.forEach(cls => {
        const classDate = new Date(cls.date);
        const now = new Date();
        let status = 'pending';
        let statusText = 'قيد الانتظار';

        if (cls.status === 'completed') {
            status = 'completed';
            statusText = 'مكتملة';
        } else if (classDate > now) {
            status = 'upcoming';
            statusText = 'قادمة';
        } else if (classDate < now && cls.status !== 'completed') {
            status = 'cancelled';
            statusText = 'ملغية';
        }

        html += `
            <div class="class-card ${status}">
                <div class="class-header">
                    <div class="class-title">حصة القرآن الكريم</div>
                    <div class="class-status status-${status}">${statusText}</div>
                </div>
                <div class="class-details">
                    <div class="class-detail">
                        <span class="detail-label">التاريخ والوقت</span>
                        <span class="detail-value">${classDate.toLocaleDateString('ar-EG')} - ${classDate.toLocaleTimeString('ar-EG')}</span>
                    </div>
                    <div class="class-detail">
                        <span class="detail-label">المدة</span>
                        <span class="detail-value">${cls.duration} دقيقة</span>
                    </div>
                    <div class="class-detail">
                        <span class="detail-label">المعلم</span>
                        <span class="detail-value">${cls.teacher || 'الشيخ أحمد إيهاب'}</span>
                    </div>
                    <div class="class-detail">
                        <span class="detail-label">المادة</span>
                        <span class="detail-value">${cls.subject || 'القرآن الكريم'}</span>
                    </div>
                </div>
                ${status === 'upcoming' ? `
                <div class="class-actions">
                    <button class="btn btn-sm" onclick="joinClass('${cls.id}')">
                        <i class="fas fa-video"></i> الانضمام للحصة
                    </button>
                    <button class="btn btn-sm" onclick="rescheduleClass('${cls.id}')">
                        <i class="fas fa-calendar-alt"></i> إعادة جدولة
                    </button>
                </div>
                ` : ''}
            </div>
        `;
    });

    container.innerHTML = html;
}

// ===== دوال تفاصيل الاشتراك =====
async function showSubscriptionDetails() {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
        showAlert('يجب تسجيل الدخول أولاً', 'error');
        showSection('auth');
        return;
    }

    try {
        const subscriptions = await getUserSubscriptions(currentUser.id);
        
        if (subscriptions.length === 0) {
            document.getElementById('subscriptionDetails').style.display = 'none';
            showAlert('ليس لديك أي اشتراكات نشطة', 'info');
            return;
        }

        // عرض آخر اشتراك
        const latestSubscription = subscriptions[subscriptions.length - 1];
        displaySubscriptionDetails(latestSubscription, currentUser);
        
        document.getElementById('subscriptionDetails').classList.add('active');

    } catch (error) {
        console.error('Error loading subscription details:', error);
        showAlert('حدث خطأ في تحميل تفاصيل الاشتراك', 'error');
    }
}

function displaySubscriptionDetails(subscription, user) {
    document.getElementById('subPackageName').textContent = subscription.packageName;
    document.getElementById('subSessions').textContent = subscription.sessions;
    document.getElementById('subDuration').textContent = `${subscription.duration} دقيقة`;
    document.getElementById('subPrice').textContent = `${subscription.price} ${subscription.currencyName}`;
    document.getElementById('subCurrency').textContent = subscription.currencyName;
    document.getElementById('subStartDate').textContent = new Date(subscription.startDate).toLocaleDateString('ar-EG');
    document.getElementById('subEndDate').textContent = new Date(subscription.endDate).toLocaleDateString('ar-EG');
    
    document.getElementById('subStudentName').textContent = `${user.firstName} ${user.lastName}`;
    document.getElementById('subStudentPhone').textContent = user.phone;
    document.getElementById('subPaymentMethod').textContent = subscription.paymentMethod;
    document.getElementById('subReference').textContent = subscription.paymentReference;
}

// ===== دوال مساعدة إضافية =====
async function getAllPayments() {
    return JSON.parse(localStorage.getItem('payments') || '[]');
}

function joinClass(classId) {
    showAlert('سيتم الانضمام إلى الحصة قريباً', 'info');
    // يمكن إضافة integration مع منصات الفيديو مثل Zoom هنا
}

function rescheduleClass(classId) {
    showAlert('سيتم إعادة جدولة الحصة قريباً', 'info');
    // يمكن إضافة نموذج إعادة الجدولة هنا
}

// ===== تهيئة الصفحة عند التحميل =====
document.addEventListener('DOMContentLoaded', function() {
    console.log("تم تحميل الصفحة، جاري التهيئة...");
    
    // تهيئة التطبيق
    initializeApp();
    
    // استعادة حالة التطبيق بعد التهيئة
    setTimeout(restoreAppState, 300);
    
    // إعداد تاريخ اليوم في حقل تاريخ التحويل
    const today = new Date().toISOString().split('T')[0];
    const transferDateInput = document.getElementById('transferDate');
    if (transferDateInput) {
        transferDateInput.value = today;
        transferDateInput.max = today; // لا يمكن اختيار تاريخ مستقبلي
    }
    
    // إعداد event listeners للأزرار
    setupPackageButtons();
    
    console.log("تم تهيئة التطبيق بنجاح");
});
// إضافة هذه الدالة إلى app.js
function showStatusUpdateModal(subscriptionId, status) {
    // إنشاء modal للتعليقات
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    `;
    
    const modalContent = document.createElement('div');
    modalContent.className = 'modal-content';
    modalContent.style.cssText = `
        background: white;
        padding: 20px;
        border-radius: 10px;
        width: 400px;
        max-width: 90%;
    `;
    
    const title = document.createElement('h3');
    title.textContent = status === 'approved' ? 'قبول الاشتراك' : 'رفض الاشتراك';
    
    const textarea = document.createElement('textarea');
    textarea.placeholder = status === 'approved' ? 'أضف ملاحظات (اختياري)' : 'أضف سبب الرفض (مطلوب)';
    textarea.style.cssText = `
        width: 100%;
        height: 100px;
        margin: 10px 0;
        padding: 10px;
        border: 1px solid #ddd;
        border-radius: 5px;
        resize: vertical;
    `;
    
    const buttonContainer = document.createElement('div');
    buttonContainer.style.cssText = `
        display: flex;
        justify-content: space-between;
        margin-top: 15px;
    `;
    
    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = 'إلغاء';
    cancelBtn.onclick = () => document.body.removeChild(modal);
    cancelBtn.style.cssText = `
        padding: 8px 16px;
        background: #ccc;
        border: none;
        border-radius: 5px;
        cursor: pointer;
    `;
    
    const confirmBtn = document.createElement('button');
    confirmBtn.textContent = 'تأكيد';
    confirmBtn.onclick = async () => {
        const notes = textarea.value.trim();
        
        if (status === 'rejected' && !notes) {
            showAlert('يجب إضافة سبب الرفض', 'warning');
            return;
        }
        
        document.body.removeChild(modal);
        await processStatusUpdate(subscriptionId, status, notes);
    };
    confirmBtn.style.cssText = `
        padding: 8px 16px;
        background: #166534;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
    `;
    
    buttonContainer.appendChild(cancelBtn);
    buttonContainer.appendChild(confirmBtn);
    
    modalContent.appendChild(title);
    modalContent.appendChild(textarea);
    modalContent.appendChild(buttonContainer);
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
}

// دالة مساعدة لمعالجة تحديث الحالة
async function processStatusUpdate(subscriptionId, status, adminNotes = '') {
    const result = await updateSubscriptionStatus(subscriptionId, status, adminNotes);
    
    if (result.success) {
        showAlert(`تم ${status === 'approved' ? 'قبول' : 'رفض'} الاشتراك بنجاح`, 'success');
        loadAdminData();
    } else {
        showAlert('فشل في تحديث حالة الاشتراك', 'error');
    }
}

// تعديل دالة updateSubscriptionStatus الأصلية
async function updateSubscriptionStatus(subscriptionId, status) {
    if (status === 'rejected') {
        showStatusUpdateModal(subscriptionId, status);
    } else {
        // للقبول، نمرر ملاحظات فارغة أو نعرض modal اختياري
        const notes = confirm('هل تريد قبول هذا الاشتراك بدون إضافة ملاحظات؟') ? '' : prompt('أضف ملاحظات (اختياري):') || '';
        await processStatusUpdate(subscriptionId, status, notes);
    }
}

// إضافة event listener لحفظ الحالة قبل إغلاق/تحديث الصفحة
window.addEventListener('beforeunload', saveAppState);

// جعل الدوال متاحة globally
window.showSection = showSection;
window.showAuthForm = showAuthForm;
window.showAlert = showAlert;
window.selectPaymentMethod = selectPaymentMethod;
window.copyToClipboard = copyToClipboard;
window.handleRegister = handleRegister;
window.handleLogin = handleLogin;
window.handlePaymentConfirmation = handlePaymentConfirmation;
window.handleAdminLogin = handleAdminLogin;
window.refreshUI = refreshUI;
window.loadAdminData = loadAdminData;
window.filterRequests = filterRequests;
window.updateSubscriptionStatus = updateSubscriptionStatus;
window.loadStudentSubscriptions = loadStudentSubscriptions;
window.scheduleClass = scheduleClass;
window.loadStudentDashboard = loadStudentDashboard;
window.showSubscriptionDetails = showSubscriptionDetails;
window.joinClass = joinClass;
window.rescheduleClass = rescheduleClass;
