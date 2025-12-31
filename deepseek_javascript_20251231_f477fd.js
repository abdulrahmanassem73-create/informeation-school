// ===== إعدادات عامة =====
const API_BASE_URL = 'http://localhost:5000/api';
let currentUser = null;
let chatManager = null;
let analyticsManager = null;
let charts = {};

// ===== فئات مساعدة =====
class PlatformAPI {
    constructor() {
        this.token = localStorage.getItem('token');
        this.user = JSON.parse(localStorage.getItem('user') || 'null');
    }
    
    async login(email, password) {
        try {
            // محاكاة API
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            if (email === 'admin@platform.com' && password === 'password123') {
                this.user = {
                    id: '1',
                    name: 'عبد الرحمن عاصم',
                    email: email,
                    role: 'admin'
                };
                this.token = 'fake-jwt-token';
                localStorage.setItem('token', this.token);
                localStorage.setItem('user', JSON.stringify(this.user));
                return { success: true, user: this.user };
            }
            throw new Error('بيانات الدخول غير صحيحة');
        } catch (error) {
            throw error;
        }
    }
    
    async getSubjects() {
        return [
            {
                id: 1,
                name: 'الرياضيات',
                progress: 96,
                files: ['ملخص الجبر.pdf', 'تمارين تفاضل.docx']
            },
            {
                id: 2,
                name: 'الفيزياء',
                progress: 88,
                files: ['ملخص الميكانيكا.pdf', 'امتحان سابق.docx']
            },
            {
                id: 3,
                name: 'الكيمياء',
                progress: 92,
                files: ['الجدول الدوري.pdf', 'تفاعلات.docx']
            },
            {
                id: 4,
                name: 'الأحياء',
                progress: 85,
                files: ['تشريح النبات.pdf', 'الوراثة.docx']
            }
        ];
    }
    
    async getStats() {
        return {
            totalSubjects: 6,
            averageGrade: 92,
            studyHours: 156,
            completionRate: 87
        };
    }
    
    async getMonthlyReport(year, month) {
        return {
            period: `${year}/${month}`,
            summary: {
                totalActivities: 24,
                assignmentsCompleted: 18,
                examsTaken: 3,
                averageGrade: 94
            },
            recommendations: [
                "زيادة وقت الدراسة في مادة الفيزياء بنسبة 20%",
                "مراجعة الواجبات السابقة قبل الامتحان النهائي",
                "مشاركة أكبر في المناقشات الصفية"
            ]
        };
    }
}

// ===== تهيئة النظام =====
document.addEventListener('DOMContentLoaded', function() {
    initSystem();
    setupEventListeners();
    setupAnimations();
    updateCopyrightYear();
});

function initSystem() {
    window.api = new PlatformAPI();
    
    if (api.user) {
        updateUIAfterLogin(api.user);
    }
}

function setupEventListeners() {
    // Smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if(targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Navbar background on scroll
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if(window.scrollY > 100) {
            navbar.style.background = 'rgba(10, 10, 10, 0.98)';
            navbar.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.3)';
        } else {
            navbar.style.background = 'rgba(10, 10, 10, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });

    // Chat
    document.getElementById('openChatBtn').addEventListener('click', toggleChat);
    document.getElementById('closeChatBtn').addEventListener('click', closeChat);
    document.getElementById('sendMessageBtn').addEventListener('click', sendChatMessage);
    document.getElementById('messageInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') sendChatMessage();
    });

    // Analytics
    document.getElementById('closeAnalytics').addEventListener('click', closeAnalytics);
    document.getElementById('generateReport').addEventListener('click', generateMonthlyReport);
}

function setupAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.animate-slide-up').forEach(el => {
        el.style.animationPlayState = 'paused';
        observer.observe(el);
    });
}

// ===== نظام تسجيل الدخول =====
function showLoginModal() {
    const modalHTML = `
        <div id="loginModal" class="modal">
            <div class="modal-content">
                <button class="close-modal" onclick="closeModal('loginModal')">
                    <i class="fas fa-times"></i>
                </button>
                
                <h2 style="color: var(--gold); margin-bottom: 2rem; text-align: center; font-family: 'Playfair Display', serif;">
                    تسجيل الدخول
                </h2>
                
                <form id="loginForm">
                    <div class="form-group">
                        <input type="email" id="loginEmail" class="form-input" placeholder="البريد الإلكتروني" value="admin@platform.com">
                    </div>
                    
                    <div class="form-group">
                        <input type="password" id="loginPassword" class="form-input" placeholder="كلمة المرور" value="password123">
                    </div>
                    
                    <button type="submit" class="btn btn-primary" style="width: 100%; padding: 1rem; font-size: 1.1rem;">
                        <i class="fas fa-sign-in-alt"></i> دخول
                    </button>
                </form>
                
                <div id="loginMessage" style="margin-top: 1.5rem; text-align: center;"></div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await handleLogin();
    });
}

async function handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const messageEl = document.getElementById('loginMessage');
    
    try {
        messageEl.innerHTML = '<span style="color: var(--gold);"><i class="fas fa-spinner fa-spin"></i> جاري الدخول...</span>';
        
        const result = await api.login(email, password);
        
        messageEl.innerHTML = '<span style="color: #34D399;"><i class="fas fa-check"></i> تم الدخول بنجاح!</span>';
        
        setTimeout(() => {
            closeModal('loginModal');
            updateUIAfterLogin(result.user);
        }, 1500);
        
    } catch (error) {
        messageEl.innerHTML = `<span style="color: #F87171;"><i class="fas fa-exclamation-circle"></i> ${error.message}</span>`;
    }
}

function updateUIAfterLogin(user) {
    const navbar = document.querySelector('.nav-links');
    navbar.innerHTML = `
        <a href="#home" class="nav-link">الرئيسية</a>
        <a href="#features" class="nav-link">المميزات</a>
        <a href="#subjects" class="nav-link">المواد</a>
        <a href="#dashboard" class="nav-link">لوحة التحكم</a>
        <a href="#" class="nav-link" onclick="openAnalyticsDashboard()">التقارير</a>
        <div style="display: flex; align-items: center; gap: 1rem;">
            <span style="color: var(--gold);">مرحباً، ${user.name}</span>
            <button onclick="logout()" class="btn btn-secondary" style="padding: 0.5rem 1rem;">
                <i class="fas fa-sign-out-alt"></i> خروج
            </button>
        </div>
    `;
    
    document.getElementById('openChatBtn').style.display = 'flex';
    
    const fileManagerBtn = document.createElement('button');
    fileManagerBtn.className = 'btn btn-primary';
    fileManagerBtn.innerHTML = '<i class="fas fa-folder"></i> إدارة الملفات';
    fileManagerBtn.style.marginRight = '1rem';
    fileManagerBtn.addEventListener('click', showFileManager);
    
    navbar.insertBefore(fileManagerBtn, navbar.children[4]);
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    location.reload();
}

// ===== نظام الدردشة =====
function toggleChat() {
    const chatInterface = document.getElementById('chatInterface');
    if (chatInterface.style.display === 'none' || !chatInterface.style.display) {
        chatInterface.style.display = 'block';
        loadChatRooms();
    } else {
        closeChat();
    }
}

function closeChat() {
    document.getElementById('chatInterface').style.display = 'none';
}

function loadChatRooms() {
    const roomsList = document.getElementById('roomsList');
    roomsList.innerHTML = '';
    
    const rooms = [
        { id: 'math', name: 'الرياضيات', unread: 2 },
        { id: 'physics', name: 'الفيزياء', unread: 0 },
        { id: 'chemistry', name: 'الكيمياء', unread: 1 },
        { id: 'biology', name: 'الأحياء', unread: 0 },
        { id: 'general', name: 'عام', unread: 5 }
    ];
    
    rooms.forEach(room => {
        const roomEl = document.createElement('div');
        roomEl.className = 'room-item';
        roomEl.innerHTML = `
            <div style="color: white;">${room.name}</div>
            <div style="font-size: 0.8rem; color: rgba(255,255,255,0.6);">
                ${room.unread ? `<span style="color: red;">(${room.unread})</span>` : ''}
            </div>
        `;
        
        roomEl.addEventListener('click', () => {
            joinChatRoom(room.id, room.name);
        });
        
        roomsList.appendChild(roomEl);
    });
}

function joinChatRoom(roomId, roomName) {
    document.getElementById('currentRoomName').textContent = roomName;
    document.getElementById('onlineCount').textContent = '3 متصل';
    
    const messagesArea = document.getElementById('messagesArea');
    messagesArea.innerHTML = `
        <div style="display: flex; justify-content: flex-start; margin-bottom: 0.5rem;">
            <div style="max-width: 70%; background: rgba(255,255,255,0.1); padding: 0.8rem; border-radius: 12px; border: 1px solid rgba(255,255,255,0.2);">
                <div style="font-size: 0.8rem; color: var(--gold); margin-bottom: 0.3rem;">أحمد</div>
                <div style="color: white; margin-bottom: 0.3rem;">مرحباً بالجميع، هل من مساعدة في السؤال الأول؟</div>
                <div style="font-size: 0.7rem; color: rgba(255,255,255,0.5); text-align: right;">10:30 ص</div>
            </div>
        </div>
        
        <div style="display: flex; justify-content: flex-end; margin-bottom: 0.5rem;">
            <div style="max-width: 70%; background: rgba(212,175,55,0.2); padding: 0.8rem; border-radius: 12px; border: 1px solid rgba(212,175,55,0.3);">
                <div style="color: white; margin-bottom: 0.3rem;">أهلاً أحمد، يمكنني المساعدة</div>
                <div style="font-size: 0.7rem; color: rgba(255,255,255,0.5); text-align: right;">10:32 ص</div>
            </div>
        </div>
    `;
}

function sendChatMessage() {
    const messageInput = document.getElementById('messageInput');
    const content = messageInput.value.trim();
    
    if (!content) return;
    
    const messagesArea = document.getElementById('messagesArea');
    const messageEl = document.createElement('div');
    
    messageEl.innerHTML = `
        <div style="display: flex; justify-content: flex-end; margin-bottom: 0.5rem;">
            <div style="max-width: 70%; background: rgba(212,175,55,0.2); padding: 0.8rem; border-radius: 12px; border: 1px solid rgba(212,175,55,0.3);">
                <div style="color: white; margin-bottom: 0.3rem;">${content}</div>
                <div style="font-size: 0.7rem; color: rgba(255,255,255,0.5); text-align: right;">
                    ${new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                </div>
            </div>
        </div>
    `;
    
    messagesArea.insertBefore(messageEl, messagesArea.firstChild);
    messageInput.value = '';
    
    setTimeout(() => {
        const replyEl = document.createElement('div');
        replyEl.innerHTML = `
            <div style="display: flex; justify-content: flex-start; margin-bottom: 0.5rem;">
                <div style="max-width: 70%; background: rgba(255,255,255,0.1); padding: 0.8rem; border-radius: 12px; border: 1px solid rgba(255,255,255,0.2);">
                    <div style="font-size: 0.8rem; color: var(--gold); margin-bottom: 0.3rem;">أستاذ المادة</div>
                    <div style="color: white; margin-bottom: 0.3rem;">شكراً على سؤالك، سأجيب عليه قريباً</div>
                    <div style="font-size: 0.7rem; color: rgba(255,255,255,0.5); text-align: right;">
                        ${new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                </div>
            </div>
        `;
        messagesArea.insertBefore(replyEl, messagesArea.firstChild);
    }, 2000);
}

// ===== نظام التقارير =====
function openAnalyticsDashboard() {
    document.getElementById('analyticsDashboard').style.display = 'block';
    loadAnalyticsData();
    populateDateSelectors();
    initializeCharts();
}

function closeAnalytics() {
    document.getElementById('analyticsDashboard').style.display = 'none';
}

async function loadAnalyticsData() {
    try {
        const stats = await api.getStats();
        
        document.getElementById('totalSubjects').textContent = stats.totalSubjects;
        document.getElementById('averageGrade').textContent = `${stats.averageGrade}%`;
        document.getElementById('studyHours').textContent = `${stats.studyHours}h`;
        document.getElementById('completionRate').textContent = `${stats.completionRate}%`;
        
        updateCharts();
        updateRecommendations();
        
    } catch (error) {
        console.error('Error loading analytics:', error);
        showNotification('خطأ', 'تعذر تحميل البيانات', 'error');
    }
}

function populateDateSelectors() {
    const yearSelect = document.getElementById('yearSelect');
    const monthSelect = document.getElementById('monthSelect');
    
    const currentYear = new Date().getFullYear();
    yearSelect.innerHTML = '<option value="">اختر السنة</option>';
    for (let year = currentYear - 2; year <= currentYear; year++) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
    }
    yearSelect.value = currentYear;
    
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    
    monthSelect.innerHTML = '<option value="">اختر الشهر</option>';
    months.forEach((month, index) => {
        const option = document.createElement('option');
        option.value = index + 1;
        option.textContent = month;
        monthSelect.appendChild(option);
    });
    
    const currentMonth = new Date().getMonth() + 1;
    monthSelect.value = currentMonth;
}

function initializeCharts() {
    // مخطط الدرجات
    const gradeCtx = document.getElementById('gradeChart').getContext('2d');
    charts.gradeChart = new Chart(gradeCtx, {
        type: 'bar',
        data: {
            labels: ['الرياضيات', 'الفيزياء', 'الكيمياء', 'الأحياء', 'الإنجليزية', 'البرمجة'],
            datasets: [{
                label: 'متوسط الدرجات',
                data: [96, 88, 92, 85, 90, 94],
                backgroundColor: 'rgba(212, 175, 55, 0.5)',
                borderColor: 'rgba(212, 175, 55, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: 'white' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { color: 'white' },
                    grid: { color: 'rgba(255,255,255,0.1)' }
                },
                x: {
                    ticks: { color: 'white' },
                    grid: { color: 'rgba(255,255,255,0.1)' }
                }
            }
        }
    });
    
    // مخطط التقدم
    const progressCtx = document.getElementById('progressChart').getContext('2d');
    charts.progressChart = new Chart(progressCtx, {
        type: 'line',
        data: {
            labels: ['الأسبوع 1', 'الأسبوع 2', 'الأسبوع 3', 'الأسبوع 4', 'الأسبوع 5'],
            datasets: [
                {
                    label: 'الرياضيات',
                    data: [85, 88, 90, 92, 96],
                    borderColor: 'rgba(52, 211, 153, 0.5)',
                    backgroundColor: 'rgba(52, 211, 153, 0.1)',
                    tension: 0.3
                },
                {
                    label: 'الفيزياء',
                    data: [80, 82, 85, 86, 88],
                    borderColor: 'rgba(59, 130, 246, 0.5)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: 'white' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { color: 'white' },
                    grid: { color: 'rgba(255,255,255,0.1)' }
                },
                x: {
                    ticks: { color: 'white' },
                    grid: { color: 'rgba(255,255,255,0.1)' }
                }
            }
        }
    });
}

function updateCharts() {
    // يمكن تحديث البيانات هنا إذا كانت حقيقية
    console.log('Charts updated');
}

function updateRecommendations() {
    const recommendations = [
        "زيادة وقت الدراسة في مادة الفيزياء بنسبة 20%",
        "مراجعة الواجبات السابقة قبل الامتحان النهائي",
        "مشاركة أكبر في المناقشات الصفية",
        "التركيز على حل المزيد من التمارين في التفاضل"
    ];
    
    const container = document.getElementById('recommendationsList');
    container.innerHTML = '';
    
    recommendations.forEach(rec => {
        const recEl = document.createElement('div');
        recEl.className = 'recommendation-item';
        recEl.innerHTML = `
            <i class="fas fa-bullseye"></i>
            <div class="recommendation-content">
                <div class="recommendation-text">${rec}</div>
            </div>
        `;
        container.appendChild(recEl);
    });
}

async function generateMonthlyReport() {
    const month = document.getElementById('monthSelect').value;
    const year = document.getElementById('yearSelect').value;
    
    if (!month || !year) {
        showNotification('تحذير', 'يرجى اختيار الشهر والسنة', 'warning');
        return;
    }
    
    try {
        showLoading('جاري إنشاء التقرير...');
        
        const report = await api.getMonthlyReport(year, month);
        displayMonthlyReport(report, year, month);
        
        hideLoading();
        showNotification('نجاح', 'تم إنشاء التقرير بنجاح', 'success');
        
    } catch (error) {
        console.error('Error generating report:', error);
        hideLoading();
        showNotification('خطأ', 'تعذر إنشاء التقرير', 'error');
    }
}

function displayMonthlyReport(report, year, month) {
    const reportDiv = document.getElementById('monthlyReport');
    reportDiv.style.display = 'block';
    
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    
    let recommendationsHTML = '';
    if (report.recommendations && report.recommendations.length > 0) {
        recommendationsHTML = `
            <div style="margin-top: 1.5rem;">
                <h5 style="color: var(--gold); margin-bottom: 0.5rem;">التوصيات:</h5>
                <ul style="color: rgba(255,255,255,0.8); padding-right: 1.5rem;">
                    ${report.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                </ul>
            </div>
        `;
    }
    
    reportDiv.innerHTML = `
        <div class="report-content">
            <h4 style="color: var(--gold); margin-bottom: 1rem;">
                تقرير ${months[month-1]} ${year}
            </h4>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
                <div class="stat-card" style="background: rgba(255,255,255,0.05);">
                    <div style="color: var(--gold); font-size: 1.5rem; font-weight: bold;">${report.summary.totalActivities}</div>
                    <div style="color: rgba(255,255,255,0.7);">النشاطات</div>
                </div>
                <div class="stat-card" style="background: rgba(255,255,255,0.05);">
                    <div style="color: var(--gold); font-size: 1.5rem; font-weight: bold;">${report.summary.assignmentsCompleted}</div>
                    <div style="color: rgba(255,255,255,0.7);">الواجبات</div>
                </div>
                <div class="stat-card" style="background: rgba(255,255,255,0.05);">
                    <div style="color: var(--gold); font-size: 1.5rem; font-weight: bold;">${report.summary.examsTaken}</div>
                    <div style="color: rgba(255,255,255,0.7);">الامتحانات</div>
                </div>
                <div class="stat-card" style="background: rgba(255,255,255,0.05);">
                    <div style="color: var(--gold); font-size: 1.5rem; font-weight: bold;">${report.summary.averageGrade}%</div>
                    <div style="color: rgba(255,255,255,0.7);">المعدل</div>
                </div>
            </div>
            
            <div style="color: rgba(255,255,255,0.8);">
                <p><i class="fas fa-chart-line" style="color: var(--gold);"></i> تحسن الأداء بنسبة 15% مقارنة بالشهر الماضي</p>
                <p><i class="fas fa-trophy" style="color: var(--gold);"></i> أفضل أداء: الرياضيات (96%)</p>
                <p><i class="fas fa-lightbulb" style="color: var(--gold);"></i> يحتاج تحسين: الفيزياء (88%)</p>
            </div>
            
            ${recommendationsHTML}
        </div>
    `;
}

// ===== نظام الملفات =====
function showFileManager() {
    if (!api.user) {
        showLoginModal();
        return;
    }
    
    const modalHTML = `
        <div id="fileManagerModal" class="modal">
            <div class="modal-content" style="max-width: 800px;">
                <button class="close-modal" onclick="closeModal('fileManagerModal')">
                    <i class="fas fa-times"></i>
                </button>
                
                <h2 style="color: var(--gold); margin-bottom: 2rem; font-family: 'Playfair Display', serif;">
                    <i class="fas fa-folder"></i> مدير الملفات
                </h2>
                
                <div style="margin-bottom: 2rem; padding: 1.5rem; background: rgba(255,255,255,0.05); border-radius: 12px;">
                    <h3 style="color: var(--gold); margin-bottom: 1rem;">
                        <i class="fas fa-cloud-upload-alt"></i> تحميل ملف جديد
                    </h3>
                    
                    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
                        <input type="file" id="fileInput" style="display: none;">
                        <button type="button" onclick="document.getElementById('fileInput').click()" class="btn btn-secondary">
                            <i class="fas fa-folder-open"></i> اختر ملف
                        </button>
                        <span id="fileName" style="color: rgba(255,255,255,0.7);">لم يتم اختيار ملف</span>
                    </div>
                    
                    <button onclick="uploadFile()" class="btn btn-primary" style="width: 100%;">
                        <i class="fas fa-upload"></i> تحميل الملف
                    </button>
                </div>
                
                <div>
                    <h3 style="color: var(--gold); margin-bottom: 1rem;">
                        <i class="fas fa-files"></i> الملفات المحملة
                    </h3>
                    <div id="filesContainer" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem;">
                        <div class="file-card">
                            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                                <i class="fas fa-file-pdf" style="color: #F87171;"></i>
                                <span style="color: white; font-weight: bold;">ملخص الجبر</span>
                            </div>
                            <div style="color: rgba(255,255,255,0.6); font-size: 0.9rem;">2.4 MB</div>
                        </div>
                        
                        <div class="file-card">
                            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                                <i class="fas fa-file-word" style="color: #60A5FA;"></i>
                                <span style="color: white; font-weight: bold;">تمارين تفاضل</span>
                            </div>
                            <div style="color: rgba(255,255,255,0.6); font-size: 0.9rem;">1.8 MB</div>
                        </div>
                        
                        <div class="file-card">
                            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                                <i class="fas fa-file-alt" style="color: #34D399;"></i>
                                <span style="color: white; font-weight: bold;">نماذج امتحانات</span>
                            </div>
                            <div style="color: rgba(255,255,255,0.6); font-size: 0.9rem;">3.2 MB</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    document.getElementById('fileInput').addEventListener('change', function(e) {
        const fileName = e.target.files[0]?.name || 'لم يتم اختيار ملف';
        document.getElementById('fileName').textContent = fileName;
    });
}

function uploadFile() {
    const fileInput = document.getElementById('fileInput');
    if (!fileInput.files[0]) {
        showNotification('تحذير', 'يرجى اختيار ملف', 'warning');
        return;
    }
    
    showLoading('جاري تحميل الملف...');
    
    setTimeout(() => {
        hideLoading();
        showNotification('نجاح', 'تم تحميل الملف بنجاح!', 'success');
        closeModal('fileManagerModal');
    }, 1500);
}

// ===== دوال مساعدة =====
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.remove();
    }
}

function showAddSubjectModal() {
    if (!api.user) {
        showLoginModal();
        return;
    }
    
    const modalHTML = `
        <div id="addSubjectModal" class="modal">
            <div class="modal-content">
                <button class="close-modal" onclick="closeModal('addSubjectModal')">
                    <i class="fas fa-times"></i>
                </button>
                
                <h2 style="color: var(--gold); margin-bottom: 2rem; text-align: center;">
                    إضافة مادة جديدة
                </h2>
                
                <form id="addSubjectForm">
                    <div class="form-group">
                        <input type="text" class="form-input" placeholder="اسم المادة" required>
                    </div>
                    
                    <div class="form-group">
                        <input type="text" class="form-input" placeholder="كود المادة" required>
                    </div>
                    
                    <div class="form-group">
                        <textarea class="form-input" placeholder="وصف المادة" rows="3" required></textarea>
                    </div>
                    
                    <button type="submit" class="btn btn-primary" style="width: 100%;">
                        <i class="fas fa-plus"></i> إضافة المادة
                    </button>
                </form>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    document.getElementById('addSubjectForm').addEventListener('submit', function(e) {
        e.preventDefault();
        showNotification('نجاح', 'تم إضافة المادة بنجاح!', 'success');
        closeModal('addSubjectModal');
    });
}

function showSubjectDetails(subjectName) {
    const modalHTML = `
        <div id="subjectDetailsModal" class="modal">
            <div class="modal-content">
                <button class="close-modal" onclick="closeModal('subjectDetailsModal')">
                    <i class="fas fa-times"></i>
                </button>
                
                <h2 style="color: var(--gold); margin-bottom: 1rem; text-align: center;">
                    ${subjectName}
                </h2>
                
                <div style="text-align: center; margin-bottom: 2rem;">
                    <div style="display: inline-block; background: rgba(212,175,55,0.1); color: var(--gold); padding: 0.5rem 1rem; border-radius: 20px; font-weight: bold;">
                        <i class="fas fa-chart-line"></i> متوسط الدرجات: 92%
                    </div>
                </div>
                
                <div style="margin-bottom: 1.5rem;">
                    <h4 style="color: var(--gold); margin-bottom: 0.5rem;">
                        <i class="fas fa-book"></i> المحتوى الدراسي
                    </h4>
                    <ul style="color: rgba(255,255,255,0.8); padding-right: 1.5rem;">
                        <li>الوحدة الأولى: أساسيات المادة</li>
                        <li>الوحدة الثانية: المفاهيم المتقدمة</li>
                        <li>الوحدة الثالثة: التطبيقات العملية</li>
                        <li>الوحدة الرابعة: المراجعة النهائية</li>
                    </ul>
                </div>
                
                <div>
                    <h4 style="color: var(--gold); margin-bottom: 0.5rem;">
                        <i class="fas fa-download"></i> الملفات المتاحة
                    </h4>
                    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem; background: rgba(255,255,255,0.05); border-radius: 8px;">
                            <i class="fas fa-file-pdf" style="color: #F87171;"></i>
                            <span>ملخص شامل للمادة</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem; background: rgba(255,255,255,0.05); border-radius: 8px;">
                            <i class="fas fa-file-video" style="color: #60A5FA;"></i>
                            <span>فيديوهات الشرح</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function showNotification(title, message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'success' ? '#10B981' : type === 'error' ? '#F87171' : type === 'warning' ? '#F59E0B' : '#3B82F6'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 9999;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-family: 'Cairo', sans-serif;
    `;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 
                 type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle';
    
    notification.innerHTML = `
        <i class="fas ${icon}"></i>
        <div>
            <strong>${title}</strong><br>
            <span style="font-size: 0.9rem;">${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function showLoading(message = 'جاري التحميل...') {
    const loading = document.createElement('div');
    loading.id = 'loadingOverlay';
    loading.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 9998;
        backdrop-filter: blur(5px);
    `;
    
    loading.innerHTML = `
        <div class="spinner" style="
            width: 50px;
            height: 50px;
            border: 3px solid rgba(212,175,55,0.3);
            border-radius: 50%;
            border-top-color: var(--gold);
            animation: spin 1s linear infinite;
        "></div>
        <p style="color: var(--gold); margin-top: 1rem; font-family: 'Cairo', sans-serif;">${message}</p>
    `;
    
    document.body.appendChild(loading);
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
}

function hideLoading() {
    const loading = document.getElementById('loadingOverlay');
    if (loading) {
        loading.remove();
    }
}

function updateCopyrightYear() {
    const year = new Date().getFullYear();
    const copyrightElement = document.querySelector('.copyright');
    if (copyrightElement) {
        copyrightElement.innerHTML = `© ${year} منصة عبد الرحمن عاصم التعليمية. جميع الحقوق محفوظة.`;
    }
}

// ===== تعرييف الدوال للاستخدام في HTML =====
window.showLoginModal = showLoginModal;
window.openAnalyticsDashboard = openAnalyticsDashboard;
window.showAddSubjectModal = showAddSubjectModal;
window.showFileManager = showFileManager;
window.showSubjectDetails = showSubjectDetails;
window.logout = logout;
window.closeModal = closeModal;