// ==============================================
// نظام النسخ الاحتياطي التلقائي لمتجر الحنوش
// ==============================================

class AlhanoshBackupSystem {
    constructor() {
        this.backupInterval = null;
        this.maxBackups = 10; // الحد الأقصى للنسخ المحفوظة
        this.autoBackupEnabled = true;
        this.backupFrequency = 24 * 60 * 60 * 1000; // كل 24 ساعة
    }

    // تهيئة النظام
    init() {
        console.log('🚀 تهيئة نظام النسخ الاحتياطي...');
        
        // تحميل الإعدادات
        this.loadSettings();
        
        // بدء النسخ التلقائي
        if (this.autoBackupEnabled) {
            this.startAutoBackup();
        }
        
        // مراقبة تغييرات البيانات
        this.setupDataMonitoring();
        
        console.log('✅ نظام النسخ الاحتياطي جاهز');
    }

    // تحميل إعدادات النسخ الاحتياطي
    loadSettings() {
        try {
            const settings = JSON.parse(localStorage.getItem('backupSettings')) || {};
            this.autoBackupEnabled = settings.autoBackupEnabled !== false;
            this.maxBackups = settings.maxBackups || 10;
            this.backupFrequency = settings.backupFrequency || (24 * 60 * 60 * 1000);
        } catch (error) {
            console.error('❌ خطأ في تحميل إعدادات النسخ الاحتياطي:', error);
        }
    }

    // حفظ إعدادات النسخ الاحتياطي
    saveSettings() {
        const settings = {
            autoBackupEnabled: this.autoBackupEnabled,
            maxBackups: this.maxBackups,
            backupFrequency: this.backupFrequency,
            lastUpdate: new Date().toISOString()
        };
        
        localStorage.setItem('backupSettings', JSON.stringify(settings));
    }

    // بدء النسخ التلقائي
    startAutoBackup() {
        if (this.backupInterval) {
            clearInterval(this.backupInterval);
        }
        
        this.backupInterval = setInterval(() => {
            this.createBackup('auto');
        }, this.backupFrequency);
        
        console.log('⏰ النسخ التلقائي مفعّل كل', this.backupFrequency / (60 * 60 * 1000), 'ساعة');
    }

    // إيقاف النسخ التلقائي
    stopAutoBackup() {
        if (this.backupInterval) {
            clearInterval(this.backupInterval);
            this.backupInterval = null;
            console.log('⏹️ تم إيقاف النسخ التلقائي');
        }
    }

    // إنشاء نسخة احتياطية
    createBackup(type = 'manual') {
        try {
            console.log(`📦 إنشاء نسخة احتياطية (${type})...`);
            
            const timestamp = new Date().toISOString();
            const backupId = `backup_${Date.now()}`;
            
            // جمع جميع البيانات
            const backupData = this.collectAllData();
            
            // إضافة معلومات النسخة
            backupData.meta = {
                id: backupId,
                type: type,
                timestamp: timestamp,
                version: '1.0',
                size: JSON.stringify(backupData).length
            };
            
            // حفظ النسخة
            this.saveBackup(backupId, backupData);
            
            // إدارة النسخ القديمة
            this.manageOldBackups();
            
            // تسجيل النشاط
            this.logBackupActivity(backupId, type, 'success');
            
            console.log(`✅ تم إنشاء النسخة الاحتياطية: ${backupId}`);
            
            // إرسال إشعار
            this.showBackupNotification(`تم إنشاء نسخة احتياطية ${type === 'auto' ? 'تلقائية' : 'يدوية'}`);
            
            return backupId;
            
        } catch (error) {
            console.error('❌ خطأ في إنشاء النسخة الاحتياطية:', error);
            this.logBackupActivity('', type, 'error', error.message);
            return null;
        }
    }

    // جمع جميع البيانات
    collectAllData() {
        const allData = {
            settings: JSON.parse(localStorage.getItem('storeSettings')) || {},
            products: JSON.parse(localStorage.getItem('storeProducts')) || [],
            orders: JSON.parse(localStorage.getItem('storeOrders')) || [],
            customers: JSON.parse(localStorage.getItem('storeCustomers')) || [],
            categories: JSON.parse(localStorage.getItem('storeCategories')) || [],
            notifications: JSON.parse(localStorage.getItem('storeNotifications')) || [],
            cart: JSON.parse(localStorage.getItem('shoppingCart')) || [],
            advanced: JSON.parse(localStorage.getItem('advancedSettings')) || {},
            admin: JSON.parse(localStorage.getItem('adminSettings')) || {},
            backupSettings: JSON.parse(localStorage.getItem('backupSettings')) || {}
        };
        
        return allData;
    }

    // حفظ النسخة
    saveBackup(id, data) {
        const backups = this.getBackupsList();
        backups.push({
            id: id,
            data: data,
            timestamp: new Date().toISOString()
        });
        
        localStorage.setItem('backups', JSON.stringify(backups));
        localStorage.setItem(`backup_${id}`, JSON.stringify(data));
    }

    // استعادة نسخة احتياطية
    restoreBackup(backupId) {
        try {
            console.log(`🔄 استعادة النسخة الاحتياطية: ${backupId}`);
            
            // تحذير قبل الاستعادة
            if (!confirm('⚠️ تحذير: هذا الإجراء سيستبدل جميع البيانات الحالية\nهل تريد المتابعة؟')) {
                return false;
            }
            
            // جلب بيانات النسخة
            const backupData = JSON.parse(localStorage.getItem(`backup_${backupId}`));
            
            if (!backupData) {
                throw new Error('النسخة الاحتياطية غير موجودة');
            }
            
            // استعادة البيانات
            if (backupData.settings) localStorage.setItem('storeSettings', JSON.stringify(backupData.settings));
            if (backupData.products) localStorage.setItem('storeProducts', JSON.stringify(backupData.products));
            if (backupData.orders) localStorage.setItem('storeOrders', JSON.stringify(backupData.orders));
            if (backupData.customers) localStorage.setItem('storeCustomers', JSON.stringify(backupData.customers));
            if (backupData.categories) localStorage.setItem('storeCategories', JSON.stringify(backupData.categories));
            if (backupData.notifications) localStorage.setItem('storeNotifications', JSON.stringify(backupData.notifications));
            if (backupData.advanced) localStorage.setItem('advancedSettings', JSON.stringify(backupData.advanced));
            if (backupData.admin) localStorage.setItem('adminSettings', JSON.stringify(backupData.admin));
            
            // تسجيل النشاط
            this.logBackupActivity(backupId, 'restore', 'success');
            
            console.log(`✅ تم استعادة النسخة الاحتياطية: ${backupId}`);
            
            // إرسال إشعار
            this.showBackupNotification('تم استعادة النسخة الاحتياطية بنجاح');
            
            // إعادة تحميل الصفحة
            setTimeout(() => {
                alert('تم استعادة البيانات بنجاح. سيتم إعادة تحميل الصفحة.');
                window.location.reload();
            }, 1000);
            
            return true;
            
        } catch (error) {
            console.error('❌ خطأ في استعادة النسخة الاحتياطية:', error);
            this.logBackupActivity(backupId, 'restore', 'error', error.message);
            alert('خطأ في استعادة النسخة الاحتياطية: ' + error.message);
            return false;
        }
    }

    // حذف نسخة احتياطية
    deleteBackup(backupId) {
        try {
            // حذف من القائمة
            let backups = this.getBackupsList();
            backups = backups.filter(backup => backup.id !== backupId);
            localStorage.setItem('backups', JSON.stringify(backups));
            
            // حذف البيانات
            localStorage.removeItem(`backup_${backupId}`);
            
            console.log(`🗑️ تم حذف النسخة الاحتياطية: ${backupId}`);
            
            // تسجيل النشاط
            this.logBackupActivity(backupId, 'delete', 'success');
            
            return true;
            
        } catch (error) {
            console.error('❌ خطأ في حذف النسخة الاحتياطية:', error);
            this.logBackupActivity(backupId, 'delete', 'error', error.message);
            return false;
        }
    }

    // الحصول على قائمة النسخ
    getBackupsList() {
        try {
            return JSON.parse(localStorage.getItem('backups')) || [];
        } catch (error) {
            console.error('❌ خطأ في قراءة قائمة النسخ:', error);
            return [];
        }
    }

    // إدارة النسخ القديمة
    manageOldBackups() {
        const backups = this.getBackupsList();
        
        // إذا تجاوز العدد الحد الأقصى
        if (backups.length > this.maxBackups) {
            // ترتيب حسب التاريخ (الأقدم أولاً)
            backups.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
            
            // حذف النسخ القديمة
            const toDelete = backups.slice(0, backups.length - this.maxBackups);
            
            toDelete.forEach(backup => {
                this.deleteBackup(backup.id);
            });
            
            console.log(`♻️ تم حذف ${toDelete.length} نسخة قديمة`);
        }
    }

    // تصدير نسخة احتياطية لملف
    exportBackupToFile(backupId = null) {
        try {
            let backupData;
            
            if (backupId) {
                // تصدير نسخة محددة
                backupData = JSON.parse(localStorage.getItem(`backup_${backupId}`));
                if (!backupData) {
                    throw new Error('النسخة غير موجودة');
                }
            } else {
                // تصدير النسخة الحالية
                backupData = this.collectAllData();
                backupData.meta = {
                    id: `export_${Date.now()}`,
                    type: 'export',
                    timestamp: new Date().toISOString(),
                    version: '1.0'
                };
            }
            
            const dataStr = JSON.stringify(backupData, null, 2);
            const dataBlob = new Blob([dataStr], {type: 'application/json'});
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `alhanosh-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // تسجيل النشاط
            this.logBackupActivity(backupId || 'current', 'export', 'success');
            
            console.log('💾 تم تصدير النسخة الاحتياطية لملف');
            
            return true;
            
        } catch (error) {
            console.error('❌ خطأ في تصدير النسخة:', error);
            this.logBackupActivity(backupId || '', 'export', 'error', error.message);
            return false;
        }
    }

    // استيراد نسخة من ملف
    importBackupFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const backupData = JSON.parse(e.target.result);
                    
                    // التحقق من صحة البيانات
                    if (!this.validateBackupData(backupData)) {
                        throw new Error('ملف النسخة الاحتياطية غير صالح');
                    }
                    
                    // حفظ كنسخة جديدة
                    const backupId = `import_${Date.now()}`;
                    backupData.meta = {
                        ...backupData.meta,
                        id: backupId,
                        type: 'import',
                        importTimestamp: new Date().toISOString()
                    };
                    
                    this.saveBackup(backupId, backupData);
                    
                    // تسجيل النشاط
                    this.logBackupActivity(backupId, 'import', 'success');
                    
                    console.log('📥 تم استيراد النسخة الاحتياطية من ملف');
                    
                    resolve(backupId);
                    
                } catch (error) {
                    console.error('❌ خطأ في استيراد النسخة:', error);
                    this.logBackupActivity('', 'import', 'error', error.message);
                    reject(error);
                }
            };
            
            reader.onerror = (error) => {
                console.error('❌ خطأ في قراءة الملف:', error);
                reject(error);
            };
            
            reader.readAsText(file);
        });
    }

    // التحقق من صحة بيانات النسخة
    validateBackupData(data) {
        // التحقق من الهيكل الأساسي
        if (!data || typeof data !== 'object') {
            return false;
        }
        
        // التحقق من وجود البيانات الأساسية
        if (!data.settings || !data.products || !Array.isArray(data.products)) {
            return false;
        }
        
        return true;
    }

    // تسجيل نشاط النسخ الاحتياطي
    logBackupActivity(backupId, action, status, message = '') {
        try {
            const logs = JSON.parse(localStorage.getItem('backupLogs')) || [];
            
            logs.unshift({
                timestamp: new Date().toISOString(),
                backupId: backupId,
                action: action,
                status: status,
                message: message,
                userAgent: navigator.userAgent
            });
            
            // حفظ آخر 100 سجل فقط
            localStorage.setItem('backupLogs', JSON.stringify(logs.slice(0, 100)));
            
        } catch (error) {
            console.error('❌ خطأ في تسجيل النشاط:', error);
        }
    }

    // الحصول على سجلات النسخ
    getBackupLogs(limit = 50) {
        try {
            const logs = JSON.parse(localStorage.getItem('backupLogs')) || [];
            return logs.slice(0, limit);
        } catch (error) {
            console.error('❌ خطأ في قراءة السجلات:', error);
            return [];
        }
    }

    // عرض إشعار النسخ الاحتياطي
    showBackupNotification(message) {
        // إنشاء عنصر الإشعار
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #2A7F62, #1ABC9C);
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.2);
            z-index: 9999;
            animation: slideIn 0.3s ease;
            display: flex;
            align-items: center;
            gap: 10px;
        `;
        
        notification.innerHTML = `
            <i class="fas fa-database"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        // إزالة الإشعار بعد 5 ثواني
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 5000);
        
        // إضافة أنماط CSS إذا لزم الأمر
        if (!document.querySelector('#backup-notification-styles')) {
            const style = document.createElement('style');
            style.id = 'backup-notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from {
                        top: -100px;
                        opacity: 0;
                    }
                    to {
                        top: 20px;
                        opacity: 1;
                    }
                }
                @keyframes slideOut {
                    from {
                        top: 20px;
                        opacity: 1;
                    }
                    to {
                        top: -100px;
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // إعداد مراقبة البيانات
    setupDataMonitoring() {
        // مراقبة تغييرات localStorage
        const originalSetItem = localStorage.setItem;
        const originalRemoveItem = localStorage.removeItem;
        
        localStorage.setItem = function(key, value) {
            // استدعاء الوظيفة الأصلية
            originalSetItem.apply(this, arguments);
            
            // تسجيل تغيير البيانات المهمة
            if (key.includes('store') || key.includes('backup')) {
                console.log(`📝 تغيير في البيانات: ${key}`);
            }
        };
        
        localStorage.removeItem = function(key) {
            // استدعاء الوظيفة الأصلية
            originalRemoveItem.apply(this, arguments);
            
            // تسجيل حذف البيانات المهمة
            if (key.includes('store') || key.includes('backup')) {
                console.log(`🗑️ حذف البيانات: ${key}`);
            }
        };
    }

    // تحليل استخدام التخزين
    analyzeStorageUsage() {
        const analysis = {
            totalSize: 0,
            itemsCount: 0,
            byKey: {}
        };
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            const value = localStorage.getItem(key);
            
            analysis.byKey[key] = {
                size: (value.length * 2) / 1024, // KB
                length: value.length
            };
            
            analysis.totalSize += value.length;
            analysis.itemsCount++;
        }
        
        analysis.totalSizeKB = (analysis.totalSize * 2) / 1024;
        analysis.totalSizeMB = analysis.totalSizeKB / 1024;
        
        return analysis;
    }

    // تنظيف البيانات المؤقتة
    cleanupTemporaryData() {
        const tempKeys = [];
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            
            // تحديد المفاتيح المؤقتة
            if (key.startsWith('temp_') || key.includes('_cache') || key.includes('_temp')) {
                tempKeys.push(key);
            }
        }
        
        // حذف البيانات المؤقتة
        tempKeys.forEach(key => {
            localStorage.removeItem(key);
        });
        
        console.log(`🧹 تم تنظيف ${tempKeys.length} عنصر مؤقت`);
        
        return tempKeys.length;
    }

    // اختبار سلامة البيانات
    testDataIntegrity() {
        const tests = {
            settings: false,
            products: false,
            orders: false,
            customers: false,
            categories: false
        };
        
        try {
            // اختبار الإعدادات
            const settings = JSON.parse(localStorage.getItem('storeSettings'));
            tests.settings = !!settings && typeof settings === 'object';
            
            // اختبار المنتجات
            const products = JSON.parse(localStorage.getItem('storeProducts'));
            tests.products = Array.isArray(products);
            
            // اختبار الطلبات
            const orders = JSON.parse(localStorage.getItem('storeOrders'));
            tests.orders = Array.isArray(orders);
            
            // اختبار العملاء
            const customers = JSON.parse(localStorage.getItem('storeCustomers'));
            tests.customers = Array.isArray(customers);
            
            // اختبار الفئات
            const categories = JSON.parse(localStorage.getItem('storeCategories'));
            tests.categories = Array.isArray(categories);
            
        } catch (error) {
            console.error('❌ خطأ في اختبار سلامة البيانات:', error);
        }
        
        return tests;
    }

    // إصلاح البيانات التالفة
    repairCorruptedData() {
        console.log('🔧 بدء إصلاح البيانات التالفة...');
        
        const repairs = [];
        
        try {
            // محاولة إصلاح كل مجموعة بيانات
            const dataTypes = ['storeSettings', 'storeProducts', 'storeOrders', 'storeCustomers', 'storeCategories'];
            
            dataTypes.forEach(dataType => {
                try {
                    const data = localStorage.getItem(dataType);
                    if (data) {
                        JSON.parse(data); // محاولة التحليل
                        repairs.push({ type: dataType, status: 'ok' });
                    } else {
                        repairs.push({ type: dataType, status: 'missing' });
                    }
                } catch (error) {
                    console.warn(`⚠️ بيانات ${dataType} تالفة، محاولة الإصلاح...`);
                    
                    // حذف البيانات التالفة واستعادة النسخ الاحتياطي
                    localStorage.removeItem(dataType);
                    
                    // البحث عن نسخة احتياطية لهذه البيانات
                    const backups = this.getBackupsList();
                    let restored = false;
                    
                    for (const backup of backups) {
                        try {
                            const backupData = JSON.parse(localStorage.getItem(`backup_${backup.id}`));
                            if (backupData && backupData[dataType.replace('store', '').toLowerCase()]) {
                                localStorage.setItem(dataType, JSON.stringify(backupData[dataType.replace('store', '').toLowerCase()]));
                                restored = true;
                                break;
                            }
                        } catch (e) {
                            continue;
                        }
                    }
                    
                    repairs.push({ 
                        type: dataType, 
                        status: restored ? 'repaired' : 'failed',
                        message: restored ? 'تم الاستعادة من نسخة احتياطية' : 'لا توجد نسخ احتياطية'
                    });
                }
            });
            
        } catch (error) {
            console.error('❌ خطأ في إصلاح البيانات:', error);
        }
        
        console.log('✅ انتهاء إصلاح البيانات:', repairs);
        return repairs;
    }

    // إنشاء تقرير صحي
    createHealthReport() {
        const report = {
            timestamp: new Date().toISOString(),
            storage: this.analyzeStorageUsage(),
            integrity: this.testDataIntegrity(),
            backups: this.getBackupsList().length,
            lastBackup: this.getLastBackupDate(),
            settings: {
                autoBackup: this.autoBackupEnabled,
                maxBackups: this.maxBackups,
                frequency: this.backupFrequency
            }
        };
        
        return report;
    }

    // الحصول على تاريخ آخر نسخة
    getLastBackupDate() {
        const backups = this.getBackupsList();
        if (backups.length === 0) {
            return null;
        }
        
        // ترتيب من الأحدث للأقدم
        backups.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        return backups[0].timestamp;
    }

    // تصدير التقرير الصحي
    exportHealthReport() {
        const report = this.createHealthReport();
        const dataStr = JSON.stringify(report, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `alhanosh-health-report-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('📊 تم تصدير التقرير الصحي');
    }
}

// ==============================================
// واجهة المستخدم لنظام النسخ الاحتياطي
// ==============================================

class BackupUI {
    constructor(backupSystem) {
        this.backupSystem = backupSystem;
    }

    // إنشاء واجهة النسخ الاحتياطي
    createBackupPanel() {
        const panel = document.createElement('div');
        panel.id = 'backup-control-panel';
        panel.style.cssText = `
            position: fixed;
            bottom: 80px;
            left: 20px;
            background: white;
            border-radius: 15px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            padding: 25px;
            z-index: 9998;
            width: 350px;
            max-height: 80vh;
            overflow-y: auto;
            display: none;
            border: 2px solid #2A7F62;
        `;

        panel.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h3 style="color: #2A7F62; margin: 0;">
                    <i class="fas fa-database"></i> نظام النسخ الاحتياطي
                </h3>
                <button onclick="backupUI.closePanel()" style="background: none; border: none; color: #666; cursor: pointer; font-size: 20px;">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <div class="backup-status" style="background: #f8f9fa; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span>الحالة:</span>
                    <span id="backupStatus" style="color: #27AE60; font-weight: bold;">
                        <i class="fas fa-check-circle"></i> نشط
                    </span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span>آخر نسخة:</span>
                    <span id="lastBackupTime">-</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <span>عدد النسخ:</span>
                    <span id="backupCount">0</span>
                </div>
            </div>

            <div class="backup-actions" style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px;">
                <button onclick="backupUI.createBackup()" class="backup-btn" style="background: linear-gradient(135deg, #2A7F62, #1ABC9C);">
                    <i class="fas fa-plus"></i> نسخة جديدة
                </button>
                <button onclick="backupUI.restoreBackup()" class="backup-btn" style="background: linear-gradient(135deg, #4A90E2, #357AE8);">
                    <i class="fas fa-history"></i> استعادة
                </button>
                <button onclick="backupUI.exportBackup()" class="backup-btn" style="background: linear-gradient(135deg, #F39C12, #E67E22);">
                    <i class="fas fa-download"></i> تصدير
                </button>
                <button onclick="backupUI.showSettings()" class="backup-btn" style="background: linear-gradient(135deg, #9B59B6, #8E44AD);">
                    <i class="fas fa-cogs"></i> إعدادات
                </button>
            </div>

            <div id="backupList" style="margin-bottom: 20px;">
                <h4 style="color: #666; margin-bottom: 15px;">النسخ الاحتياطية</h4>
                <div id="backupItems" style="max-height: 200px; overflow-y: auto;">
                    {/* سيتم ملؤها ديناميكياً */}
                </div>
            </div>

            <div class="health-report" style="background: #e8f4fc; padding: 15px; border-radius: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span>التقرير الصحي:</span>
                    <button onclick="backupUI.showHealthReport()" style="background: none; border: none; color: #4A90E2; cursor: pointer; font-size: 14px;">
                        <i class="fas fa-chart-line"></i> عرض التقرير
                    </button>
                </div>
            </div>
        `;

        // إضافة الأنماط
        this.addStyles();

        document.body.appendChild(panel);
        this.updateBackupList();
        this.updateStatus();

        return panel;
    }

    // إضافة أنماط CSS
    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .backup-btn {
                color: white;
                border: none;
                padding: 12px;
                border-radius: 10px;
                cursor: pointer;
                font-weight: 600;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
                transition: all 0.3s;
            }
            
            .backup-btn:hover {
                transform: translateY(-3px);
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            }
            
            .backup-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 12px;
                background: white;
                border: 1px solid #eee;
                border-radius: 8px;
                margin-bottom: 8px;
                transition: all 0.3s;
            }
            
            .backup-item:hover {
                border-color: #2A7F62;
                background: #f8f9fa;
            }
            
            .backup-actions-small {
                display: flex;
                gap: 5px;
            }
            
            .backup-action-btn {
                background: none;
                border: none;
                cursor: pointer;
                padding: 5px;
                border-radius: 5px;
                color: #666;
                transition: all 0.3s;
            }
            
            .backup-action-btn:hover {
                background: #f0f0f0;
                color: #2A7F62;
            }
        `;
        document.head.appendChild(style);
    }

    // فتح لوحة التحكم
    openPanel() {
        const panel = document.getElementById('backup-control-panel');
        if (!panel) {
            this.createBackupPanel();
        }
        
        document.getElementById('backup-control-panel').style.display = 'block';
        this.updateBackupList();
        this.updateStatus();
    }

    // إغلاق لوحة التحكم
    closePanel() {
        document.getElementById('backup-control-panel').style.display = 'none';
    }

    // تحديث قائمة النسخ
    updateBackupList() {
        const container = document.getElementById('backupItems');
        if (!container) return;

        const backups = this.backupSystem.getBackupsList();
        container.innerHTML = '';

        if (backups.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; color: #666; padding: 20px;">
                    <i class="fas fa-database" style="font-size: 40px; opacity: 0.3; margin-bottom: 10px;"></i>
                    <p>لا توجد نسخ احتياطية</p>
                </div>
            `;
            return;
        }

        // ترتيب من الأحدث للأقدم
        backups.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        backups.forEach(backup => {
            const date = new Date(backup.timestamp);
            const timeString = date.toLocaleString('ar-SY');
            
            const item = document.createElement('div');
            item.className = 'backup-item';
            item.innerHTML = `
                <div>
                    <div style="font-weight: 600; color: #333;">${backup.id}</div>
                    <div style="font-size: 12px; color: #666;">${timeString}</div>
                </div>
                <div class="backup-actions-small">
                    <button class="backup-action-btn" onclick="backupUI.restoreSpecificBackup('${backup.id}')" title="استعادة">
                        <i class="fas fa-history"></i>
                    </button>
                    <button class="backup-action-btn" onclick="backupUI.deleteBackup('${backup.id}')" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="backup-action-btn" onclick="backupUI.exportSpecificBackup('${backup.id}')" title="تصدير">
                        <i class="fas fa-download"></i>
                    </button>
                </div>
            `;
            
            container.appendChild(item);
        });

        // تحديث العداد
        document.getElementById('backupCount').textContent = backups.length;
    }

    // تحديث الحالة
    updateStatus() {
        const lastBackup = this.backupSystem.getLastBackupDate();
        
        if (lastBackup) {
            const date = new Date(lastBackup);
            document.getElementById('lastBackupTime').textContent = date.toLocaleString('ar-SY');
        } else {
            document.getElementById('lastBackupTime').textContent = 'لا توجد نسخ';
        }
    }

    // إنشاء نسخة جديدة
    createBackup() {
        const backupId = this.backupSystem.createBackup('manual');
        if (backupId) {
            this.updateBackupList();
            this.updateStatus();
            this.showMessage('تم إنشاء نسخة احتياطية جديدة', 'success');
        }
    }

    // استعادة نسخة
    restoreBackup() {
        const backups = this.backupSystem.getBackupsList();
        
        if (backups.length === 0) {
            this.showMessage('لا توجد نسخ احتياطية للاستعادة', 'error');
            return;
        }

        // إنشاء قائمة اختيار
        let options = '';
        backups.forEach(backup => {
            const date = new Date(backup.timestamp);
            options += `<option value="${backup.id}">${date.toLocaleString('ar-SY')}</option>`;
        });

        const selected = prompt(`اختر نسخة للاستعادة:\n\n${backups.map(b => 
            `${new Date(b.timestamp).toLocaleString('ar-SY')}`
        ).join('\n')}\n\nأدخل رقم النسخة (الأولى هي الأحدث):`, '1');

        if (selected) {
            const index = parseInt(selected) - 1;
            if (index >= 0 && index < backups.length) {
                const backupId = backups[index].id;
                this.backupSystem.restoreBackup(backupId);
            }
        }
    }

    // استعادة نسخة محددة
    restoreSpecificBackup(backupId) {
        if (confirm(`هل تريد استعادة النسخة ${backupId}؟`)) {
            this.backupSystem.restoreBackup(backupId);
        }
    }

    // تصدير نسخة
    exportBackup() {
        this.backupSystem.exportBackupToFile();
    }

    // تصدير نسخة محددة
    exportSpecificBackup(backupId) {
        this.backupSystem.exportBackupToFile(backupId);
    }

    // حذف نسخة
    deleteBackup(backupId) {
        if (confirm(`هل تريد حذف النسخة ${backupId}؟`)) {
            if (this.backupSystem.deleteBackup(backupId)) {
                this.updateBackupList();
                this.updateStatus();
                this.showMessage('تم حذف النسخة الاحتياطية', 'success');
            }
        }
    }

    // عرض الإعدادات
    showSettings() {
        const settings = `
            <div style="padding: 20px;">
                <h3 style="color: #2A7F62; margin-bottom: 20px;">إعدادات النسخ الاحتياطي</h3>
                
                <div style="margin-bottom: 15px;">
                    <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                        <input type="checkbox" id="autoBackupCheckbox" ${this.backupSystem.autoBackupEnabled ? 'checked' : ''}>
                        <span>النسخ التلقائي</span>
                    </label>
                </div>
                
                <div style="margin-bottom: 15px;">
                    <label>الحد الأقصى للنسخ:</label>
                    <input type="number" id="maxBackupsInput" value="${this.backupSystem.maxBackups}" min="1" max="50" style="width: 100%; padding: 8px; margin-top: 5px;">
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label>التكرار:</label>
                    <select id="backupFrequencySelect" style="width: 100%; padding: 8px; margin-top: 5px;">
                        <option value="3600000" ${this.backupSystem.backupFrequency === 3600000 ? 'selected' : ''}>كل ساعة</option>
                        <option value="21600000" ${this.backupSystem.backupFrequency === 21600000 ? 'selected' : ''}>كل 6 ساعات</option>
                        <option value="43200000" ${this.backupSystem.backupFrequency === 43200000 ? 'selected' : ''}>كل 12 ساعة</option>
                        <option value="86400000" ${this.backupSystem.backupFrequency === 86400000 ? 'selected' : ''}>يومياً</option>
                        <option value="604800000" ${this.backupSystem.backupFrequency === 604800000 ? 'selected' : ''}>أسبوعياً</option>
                    </select>
                </div>
                
                <div style="display: flex; gap: 10px;">
                    <button onclick="backupUI.saveSettings()" style="background: #2A7F62; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">
                        حفظ
                    </button>
                    <button onclick="backupUI.closeSettings()" style="background: #666; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">
                        إلغاء
                    </button>
                </div>
            </div>
        `;

        this.showModal('إعدادات النسخ الاحتياطي', settings);
    }

    // حفظ الإعدادات
    saveSettings() {
        this.backupSystem.autoBackupEnabled = document.getElementById('autoBackupCheckbox').checked;
        this.backupSystem.maxBackups = parseInt(document.getElementById('maxBackupsInput').value);
        this.backupSystem.backupFrequency = parseInt(document.getElementById('backupFrequencySelect').value);
        
        this.backupSystem.saveSettings();
        
        if (this.backupSystem.autoBackupEnabled) {
            this.backupSystem.startAutoBackup();
        } else {
            this.backupSystem.stopAutoBackup();
        }
        
        this.closeModal();
        this.showMessage('تم حفظ الإعدادات', 'success');
    }

    // عرض التقرير الصحي
    showHealthReport() {
        const report = this.backupSystem.createHealthReport();
        const integrity = report.integrity;
        
        let healthHTML = `
            <div style="padding: 20px;">
                <h3 style="color: #2A7F62; margin-bottom: 20px;">التقرير الصحي للنظام</h3>
                
                <div style="background: #f8f9fa; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                    <h4 style="color: #666; margin-bottom: 15px;">سلامة البيانات</h4>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
        `;
        
        Object.entries(integrity).forEach(([key, value]) => {
            healthHTML += `
                <div style="display: flex; justify-content: space-between; padding: 8px; background: white; border-radius: 5px;">
                    <span>${this.getDataTypeName(key)}:</span>
                    <span style="color: ${value ? '#27AE60' : '#E74C3C'};">
                        ${value ? '✅' : '❌'}
                    </span>
                </div>
            `;
        });
        
        healthHTML += `
                    </div>
                </div>
                
                <div style="background: #f8f9fa; padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                    <h4 style="color: #666; margin-bottom: 15px;">معلومات التخزين</h4>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                        <div style="display: flex; justify-content: space-between; padding: 8px; background: white; border-radius: 5px;">
                            <span>الحجم الإجمالي:</span>
                            <span>${report.storage.totalSizeMB.toFixed(2)} MB</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 8px; background: white; border-radius: 5px;">
                            <span>عدد العناصر:</span>
                            <span>${report.storage.itemsCount}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 8px; background: white; border-radius: 5px;">
                            <span>النسخ الاحتياطية:</span>
                            <span>${report.backups}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 8px; background: white; border-radius: 5px;">
                            <span>آخر نسخة:</span>
                            <span>${report.lastBackup ? new Date(report.lastBackup).toLocaleString('ar-SY') : 'لا يوجد'}</span>
                        </div>
                    </div>
                </div>
                
                <div style="display: flex; gap: 10px;">
                    <button onclick="backupSystem.repairCorruptedData(); backupUI.showMessage('تم إصلاح البيانات', 'success')" 
                            style="background: #E74C3C; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">
                        إصلاح البيانات
                    </button>
                    <button onclick="backupSystem.exportHealthReport()" 
                            style="background: #4A90E2; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">
                        تصدير التقرير
                    </button>
                </div>
            </div>
        `;
        
        this.showModal('التقرير الصحي', healthHTML);
    }

    // الحصول على اسم نوع البيانات
    getDataTypeName(key) {
        const names = {
            'settings': 'الإعدادات',
            'products': 'المنتجات',
            'orders': 'الطلبات',
            'customers': 'العملاء',
            'categories': 'الفئات'
        };
        
        return names[key] || key;
    }

    // عرض رسالة
    showMessage(message, type = 'info') {
        const colors = {
            success: '#27AE60',
            error: '#E74C3C',
            info: '#4A90E2',
            warning: '#F39C12'
        };
        
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${colors[type] || colors.info};
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.2);
            z-index: 9999;
            animation: slideIn 0.3s ease;
        `;
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // عرض نافذة منبثقة
    showModal(title, content) {
        // إزالة أي نافذة سابقة
        this.closeModal();
        
        const modal = document.createElement('div');
        modal.id = 'backupModal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            animation: fadeIn 0.3s ease;
        `;
        
        modal.innerHTML = `
            <div style="background: white; border-radius: 15px; max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto;">
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 1px solid #eee;">
                    <h3 style="margin: 0; color: #2A7F62;">${title}</h3>
                    <button onclick="backupUI.closeModal()" style="background: none; border: none; color: #666; cursor: pointer; font-size: 20px;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div id="modalContent">
                    ${content}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    // إغلاق النافذة المنبثقة
    closeModal() {
        const modal = document.getElementById('backupModal');
        if (modal) {
            document.body.removeChild(modal);
        }
    }

    // إغلاق إعدادات
    closeSettings() {
        this.closeModal();
    }
}

// ==============================================
// تهيئة النظام
// ==============================================

// إنشاء مثيل من نظام النسخ الاحتياطي
const backupSystem = new AlhanoshBackupSystem();
const backupUI = new BackupUI(backupSystem);

// تهيئة النظام عند تحميل الصفحة
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        backupSystem.init();
    });
} else {
    backupSystem.init();
}

// إضافة زر النسخ الاحتياطي للواجهة
function addBackupButton() {
    // التحقق إذا كان الزر موجود مسبقاً
    if (document.getElementById('backupFloatingButton')) {
        return;
    }
    
    const button = document.createElement('button');
    button.id = 'backupFloatingButton';
    button.style.cssText = `
        position: fixed;
        bottom: 30px;
        left: 30px;
        width: 60px;
        height: 60px;
        background: linear-gradient(135deg, #2A7F62, #1ABC9C);
        color: white;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        font-size: 24px;
        box-shadow: 0 5px 20px rgba(42, 127, 98, 0.3);
        z-index: 9997;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s;
    `;
    
    button.innerHTML = '<i class="fas fa-database"></i>';
    button.title = 'نظام النسخ الاحتياطي';
    
    button.addEventListener('click', () => {
        backupUI.openPanel();
    });
    
    document.body.appendChild(button);
}

// إضافة زر النسخ الاحتياطي بعد تحميل الصفحة
setTimeout(addBackupButton, 1000);

// تصدير المتغيرات للاستخدام العام
window.backupSystem = backupSystem;
window.backupUI = backupUI;
window.AlhanoshBackupSystem = AlhanoshBackupSystem;

console.log('🚀 نظام النسخ الاحتياطي جاهز للاستخدام!');