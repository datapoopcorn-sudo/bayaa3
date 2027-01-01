<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>بياع — لوحة التحكم الاحترافية</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #0b1120;
      --panel: #131c31;
      --panel-2: #0e172a;
      --panel-3: #1e293b;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #22c55e;
      --accent-2: #38bdf8;
      --danger: #ef4444;
      --warn: #f59e0b;
      --border: #26334d;
      --radius: 14px;
    }
    * { box-sizing: border-box; font-family: 'Cairo', sans-serif; }
    body { margin: 0; background: var(--bg); color: var(--text); }
    .hidden { display: none !important; }

    /* Login */
    .login-wrap {
      min-height: 100vh; display: grid; place-items: center; padding: 20px;
      background: radial-gradient(circle at top, #172554 0%, #0b1120 60%);
    }
    .login-card {
      width: 100%; max-width: 410px; background: var(--panel);
      border: 1px solid var(--border); border-radius: 18px; padding: 30px;
      box-shadow: 0 20px 50px rgba(0,0,0,.45);
    }
    .login-card h1 { margin: 0 0 6px; font-size: 26px; color: var(--accent); }
    .login-card p { margin: 0 0 22px; color: var(--muted); font-size: 14px; }

    /* Layout */
    .app { display: flex; min-height: 100vh; position: relative; }
    aside {
      width: 260px; background: var(--panel-2); border-left: 1px solid var(--border);
      padding: 20px 14px; display: flex; flex-direction: column; gap: 6px;
      flex-shrink: 0; z-index: 40;
    }
    .brand {
      font-size: 21px; font-weight: 800; padding: 6px 10px 18px;
      color: var(--accent); display: flex; align-items: center; justify-content: space-between;
    }
    .nav-btn {
      width: 100%; text-align: right; background: transparent; color: var(--text);
      border: 0; border-radius: 10px; padding: 11px 14px; cursor: pointer; font-size: 14px;
      display: flex; justify-content: space-between; align-items: center; transition: .15s;
    }
    .nav-btn:hover { background: var(--panel); }
    .nav-btn.active { background: var(--panel); color: var(--accent-2); font-weight: 700; border: 1px solid var(--border); }
    .badge {
      background: var(--danger); color: #fff; font-size: 11px;
      padding: 2px 8px; border-radius: 999px; font-weight: 700;
    }
    .badge.info { background: var(--accent-2); color: #0b1120; }

    main { flex: 1; padding: 22px; overflow-x: hidden; min-width: 0; }
    .topbar {
      display: flex; justify-content: space-between; align-items: center;
      margin-bottom: 20px; gap: 12px; flex-wrap: wrap;
      background: var(--panel); border: 1px solid var(--border);
      padding: 12px 16px; border-radius: var(--radius);
    }
    .topbar-left { display: flex; align-items: center; gap: 10px; }
    .menu-btn { display: none; padding: 6px 10px; font-size: 18px; }

    /* Cards & Grids */
    .stats-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 14px; margin-bottom: 20px;
    }
    .card {
      background: var(--panel); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 18px; margin-bottom: 18px;
      overflow-x: auto;
    }
    .card-header {
      display: flex; justify-content: space-between; align-items: center;
      gap: 12px; flex-wrap: wrap; margin-bottom: 14px;
    }
    .card-header h3 { margin: 0; }
    .stat-label { color: var(--muted); font-size: 13px; }
    .stat-val { font-size: 24px; font-weight: 800; margin-top: 6px; color: var(--text); }

    /* Forms & Buttons */
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
    .filters { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 4px; }
    input, select, textarea {
      width: 100%; background: var(--panel-2); color: var(--text);
      border: 1px solid var(--border); border-radius: 10px; padding: 10px 12px; font-size: 14px;
      outline: none;
    }
    input:focus, select:focus, textarea:focus { border-color: var(--accent-2); }
    textarea { min-height: 90px; resize: vertical; }
    .preview-box {
      background: var(--panel-2); border: 1px dashed var(--accent-2);
      border-radius: 10px; padding: 10px 14px; font-size: 13px; color: var(--accent-2);
      display: flex; gap: 18px; flex-wrap: wrap; align-items: center;
    }
    button {
      background: var(--accent); color: #052e16; border: 0; border-radius: 10px;
      padding: 10px 16px; font-weight: 700; cursor: pointer; font-size: 14px; transition: .15s;
    }
    button:hover { opacity: .92; }
    button.secondary { background: var(--panel-3); color: var(--text); border: 1px solid var(--border); }
    button.danger { background: var(--danger); color: #fff; }
    button.warn { background: var(--warn); color: #111827; }
    button.sm { padding: 6px 10px; font-size: 12px; }

    /* Tables */
    table { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 680px; }
    th, td { padding: 11px 10px; border-bottom: 1px solid var(--border); text-align: right; vertical-align: middle; }
    th { color: var(--muted); font-weight: 700; background: var(--panel-2); }
    .proof-img {
      width: 66px; height: 66px; object-fit: cover; border-radius: 8px;
      border: 1px solid var(--border); cursor: zoom-in;
    }
    .actions { display: flex; gap: 6px; flex-wrap: wrap; }
    .pill {
      display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700;
      background: var(--panel-3); color: var(--text);
    }
    .pill.green { background: rgba(34,197,94,.2); color: #4ade80; }
    .pill.red { background: rgba(239,68,68,.2); color: #f87171; }
    .pill.yellow { background: rgba(245,158,11,.2); color: #fbbf24; }
    .pill.blue { background: rgba(56,189,248,.2); color: #38bdf8; }

    /* Modals & Lightbox */
    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(0,0,0,.72); z-index: 90;
      display: grid; place-items: center; padding: 16px;
    }
    .modal {
      width: 100%; max-width: 520px; background: var(--panel);
      border: 1px solid var(--border); border-radius: 16px; padding: 22px;
      max-height: 90vh; overflow-y: auto;
    }
    .lightbox-img {
      max-width: 100%; max-height: 70vh; border-radius: 12px; display: block; margin: 0 auto 14px;
    }
    .toast {
      position: fixed; bottom: 20px; left: 20px; background: var(--panel-2);
      border: 1px solid var(--accent); color: var(--text); padding: 12px 18px;
      border-radius: 12px; z-index: 120; box-shadow: 0 10px 25px rgba(0,0,0,.45);
    }

    /* Mobile */
    .drawer-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 30;
    }
    @media (max-width: 900px) {
      .menu-btn { display: inline-flex; }
      aside {
        position: fixed; top: 0; right: -270px; bottom: 0; transition: right .2s ease;
      }
      aside.open { right: 0; }
      main { padding: 14px; }
    }
  </style>
</head>
<body>
  <!-- تسجيل الدخول -->
  <section id="loginView" class="login-wrap">
    <form id="loginForm" class="login-card">
      <h1>🛒 بياع — Admin</h1>
      <p>سجّل دخول الأدمن لإدارة المنتجات، المدفوعات، الطلبات، والأسعار</p>
      <div style="margin-bottom:12px;">
        <label>البريد الإلكتروني</label>
        <input type="email" id="emailInput" required placeholder="admin@bayaa.local" />
      </div>
      <div style="margin-bottom:16px;">
        <label>كلمة المرور</label>
        <input type="password" id="passwordInput" required placeholder="••••••••" />
      </div>
      <button type="submit" style="width:100%;">دخول للوحة التحكم</button>
    </form>
  </section>

  <!-- التطبيق الرئيسي -->
  <section id="appView" class="app hidden">
    <div id="drawerOverlay" class="drawer-overlay hidden"></div>
    <aside id="sidebar">
      <div class="brand">
        <span>🛒 بياع — Admin</span>
        <button id="closeDrawerBtn" class="secondary sm menu-btn" type="button">✕</button>
      </div>
      <button class="nav-btn active" data-tab="stats">📊 الإحصائيات</button>
      <button class="nav-btn" data-tab="payments">
        💳 مراجعة الدفع <span id="pendingPaymentsBadge" class="badge">0</span>
      </button>
      <button class="nav-btn" data-tab="orders">📦 جميع الطلبات</button>
      <button class="nav-btn" data-tab="products">🛍️ المنتجات والأقسام</button>
      <button class="nav-btn" data-tab="alerts">
        ⚠️ تنبيهات الأسعار <span id="alertsBadge" class="badge">0</span>
      </button>
      <button class="nav-btn" data-tab="broadcast">📣 المراسلات والفلترة</button>
      <button class="nav-btn" data-tab="settings">⚙️ الإعدادات والمندوبين</button>
      <div style="margin-top:auto;">
        <button id="logoutBtn" class="secondary" style="width:100%;">تسجيل الخروج</button>
      </div>
    </aside>

    <main>
      <div class="topbar">
        <div class="topbar-left">
          <button id="openDrawerBtn" class="secondary menu-btn" type="button">☰</button>
          <h2 id="pageTitle" style="margin:0;font-size:20px;">الإحصائيات</h2>
        </div>
        <div class="filters">
          <button id="refreshBtn" class="secondary sm">🔄 تحديث البيانات</button>
        </div>
      </div>

      <!-- 1. الإحصائيات -->
      <div id="tab-stats" class="tab-panel">
        <div id="statsCards" class="stats-grid"></div>
        <div class="card">
          <div class="card-header"><h3>أكثر المنتجات مبيعاً</h3></div>
          <table>
            <thead>
              <tr><th>الكود</th><th>المنتج</th><th>الطلبات</th><th>الإجمالي</th><th>الربح التقديري</th></tr>
            </thead>
            <tbody id="topProductsBody"></tbody>
          </table>
        </div>
      </div>

      <!-- 2. مراجعة الدفع -->
      <div id="tab-payments" class="tab-panel hidden">
        <div class="card">
          <div class="card-header">
            <h3>مراجعة إيصالات الدفع</h3>
            <div class="filters">
              <select id="paymentFilter" style="width:auto;min-width:150px;">
                <option value="all">كل الحالات</option>
                <option value="pending" selected>بانتظار المراجعة (pending)</option>
                <option value="approved">مقبول (approved)</option>
                <option value="rejected">مرفوض (rejected)</option>
              </select>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>الفاتورة</th><th>العميل</th><th>المنتج</th><th>المبلغ</th>
                <th>الإيصال</th><th>الحالة</th><th>المندوب</th><th>إجراء</th>
              </tr>
            </thead>
            <tbody id="paymentsBody"></tbody>
          </table>
        </div>
      </div>

      <!-- 3. الطلبات -->
      <div id="tab-orders" class="tab-panel hidden">
        <div class="card">
          <div class="card-header">
            <h3>سجل الطلبات الكامل</h3>
            <div class="filters">
              <input id="orderSearch" placeholder="بحث برقم الفاتورة أو اسم/رقم العميل..." style="width:240px;" />
              <select id="orderStatusFilter" style="width:auto;min-width:150px;">
                <option value="all">كل الحالات</option>
                <option value="pending_payment">pending_payment</option>
                <option value="under_review">under_review</option>
                <option value="approved">approved</option>
                <option value="assigned_courier">assigned_courier</option>
                <option value="delivered">delivered</option>
                <option value="rejected">rejected</option>
              </select>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>الفاتورة</th><th>العميل</th><th>المنتج</th><th>الكمية</th>
                <th>الإجمالي</th><th>الحالة</th><th>المندوب</th><th>تحكم</th>
              </tr>
            </thead>
            <tbody id="ordersBody"></tbody>
          </table>
        </div>
      </div>

      <!-- 4. المنتجات والأقسام -->
      <div id="tab-products" class="tab-panel hidden">
        <div class="card">
          <div class="card-header"><h3>إضافة قسم جديد</h3></div>
          <form id="categoryForm" class="grid-2">
            <input id="catName" placeholder="اسم القسم (مثال: إكسسوارات)" required />
            <input id="catSlug" placeholder="Slug (مثال: accessories)" required />
            <button type="submit">إضافة قسم</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><h3>إضافة / تحديث منتج</h3></div>
          <form id="productForm" class="grid-2">
            <input id="prodCode" placeholder="الكود (مثال: PRD102)" required />
            <select id="prodCategory"></select>
            <input id="prodTitle" placeholder="اسم المنتج" required />
            <input id="prodAmazonUrl" placeholder="رابط أمازون (اختياري)" />
            <input id="prodImageUrl" placeholder="رابط صورة المنتج" />
            <input id="prodBasePrice" type="number" step="0.01" placeholder="السعر الأساسي" required />
            <select id="prodProfitType">
              <option value="fixed">ربح ثابت (EGP)</option>
              <option value="percent">نسبة مئوية (%)</option>
            </select>
            <input id="prodProfitValue" type="number" step="0.01" placeholder="قيمة الربح" required />
            <select id="prodStatus">
              <option value="active">active (نشر تلقائي)</option>
              <option value="paused">paused (متوقف)</option>
            </select>
            <button type="submit">حفظ المنتج</button>
          </form>
          <div id="pricePreview" class="preview-box" style="margin-top:12px;">
            <span>السعر النهائي المتوقع: <strong>0.00 EGP</strong></span>
            <span>صافي الربح للقطعة: <strong>0.00 EGP</strong></span>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3>قائمة المنتجات</h3>
            <input id="productSearch" placeholder="بحث بالكود أو اسم المنتج..." style="width:240px;" />
          </div>
          <table>
            <thead>
              <tr><th>الكود</th><th>المنتج</th><th>القسم</th><th>الأساسي</th><th>النهائي</th><th>الحالة</th><th>تحكم</th></tr>
            </thead>
            <tbody id="productsBody"></tbody>
          </table>
        </div>
      </div>

      <!-- 5. تنبيهات الأسعار -->
      <div id="tab-alerts" class="tab-panel hidden">
        <div class="card">
          <div class="card-header"><h3>تنبيهات تغير أسعار أمازون</h3></div>
          <table>
            <thead>
              <tr><th>المنتج</th><th>الأساسي</th><th>النهائي</th><th>الفرق</th><th>واتساب</th><th>تحكم</th></tr>
            </thead>
            <tbody id="alertsBody"></tbody>
          </table>
        </div>
      </div>

      <!-- 6. المراسلات والفلترة -->
      <div id="tab-broadcast" class="tab-panel hidden">
        <div class="card">
          <div class="card-header"><h3>إرسال رسالة / حملة</h3></div>
          <form id="broadcastForm" class="grid-2">
            <select id="broadcastTarget">
              <option value="group">الجروب الموحد</option>
              <option value="all_customers">كل العملاء (خاص)</option>
              <option value="product_buyers">مشتروا منتج محدد</option>
              <option value="single">عميل محدد (JID أو رقم)</option>
            </select>
            <select id="broadcastProduct"></select>
            <input id="broadcastRecipient" placeholder="رقم أو JID للعميل (للفردي فقط)" />
            <div style="grid-column: 1 / -1;">
              <textarea id="broadcastMessage" placeholder="اكتب نص الرسالة هنا..." required></textarea>
            </div>
            <button type="submit">إضافة لقائمة الإرسال (Broadcast Log)</button>
          </form>
        </div>
        <div class="card">
          <div class="card-header"><h3>سجل المراسلات</h3></div>
          <table>
            <thead><tr><th>النوع</th><th>الرسالة</th><th>الحالة</th><th>التاريخ</th></tr></thead>
            <tbody id="broadcastsBody"></tbody>
          </table>
        </div>
      </div>

      <!-- 7. الإعدادات والمندوبين -->
      <div id="tab-settings" class="tab-panel hidden">
        <div class="card">
          <div class="card-header"><h3>إعدادات النظام</h3></div>
          <form id="settingsForm" class="grid-2">
            <input id="setBrand" placeholder="اسم البراند" />
            <input id="setGroupJid" placeholder="Group JID" />
            <input id="setAdminPhone" placeholder="رقم تنبيه المدير (201...)" />
            <input id="setDelivery" placeholder="مدة التوصيل الافتراضية" />
            <input id="setThreshold" type="number" step="0.01" placeholder="حد تغير السعر" />
            <div style="grid-column:1 / -1;">
              <textarea id="setPayInstructions" placeholder="تعليمات الدفع"></textarea>
            </div>
            <button type="submit">حفظ الإعدادات</button>
          </form>
        </div>
        <div class="card">
          <div class="card-header"><h3>إضافة مندوب توصيل</h3></div>
          <form id="courierForm" class="grid-2">
            <input id="courierName" placeholder="اسم المندوب" required />
            <input id="courierPhone" placeholder="رقم المندوب" required />
            <input id="courierZone" placeholder="المنطقة" />
            <button type="submit">إضافة مندوب</button>
          </form>
        </div>
      </div>
    </main>
  </section>

  <!-- Lightbox لعرض الإيصال -->
  <div id="lightboxModal" class="modal-backdrop hidden">
    <div class="modal" style="max-width:680px;text-align:center;">
      <img id="lightboxImg" class="lightbox-img" src="" alt="إيصال الدفع" />
      <div class="filters" style="justify-content:center;">
        <a id="lightboxDownload" href="#" target="_blank" rel="noopener"><button type="button" class="secondary sm">فتح بالحجم الكامل</button></a>
        <button id="closeLightboxBtn" type="button" class="danger sm">إغلاق</button>
      </div>
    </div>
  </div>

  <!-- Modal رفض الدفع -->
  <div id="rejectModal" class="modal-backdrop hidden">
    <div class="modal">
      <h3 style="margin-top:0;">رفض إيصال الدفع</h3>
      <label>اختر سبب جاهز</label>
      <select id="rejectPreset" style="margin-bottom:10px;">
        <option value="المبلغ المحول غير مطابق لقيمة الفاتورة.">المبلغ غير مطابق للفاتورة</option>
        <option value="صورة الإيصال غير واضحة، يرجى إعادة الإرسال.">صورة الإيصال غير واضحة</option>
        <option value="تم استخدام هذا الإيصال مسبقاً.">إيصال مكرر</option>
        <option value="">سبب آخر (اكتبه بالأسفل)</option>
      </select>
      <label>تفاصيل السبب</label>
      <textarea id="rejectReasonInput" placeholder="اكتب سبب الرفض للعميل..."></textarea>
      <div class="filters" style="margin-top:14px;justify-content:flex-end;">
        <button id="cancelRejectBtn" type="button" class="secondary">إلغاء</button>
        <button id="confirmRejectBtn" type="button" class="danger">تأكيد الرفض</button>
      </div>
    </div>
  </div>

  <!-- Modal تعديل منتج -->
  <div id="editProductModal" class="modal-backdrop hidden">
    <div class="modal" style="max-width:600px;">
      <h3 style="margin-top:0;">تعديل المنتج</h3>
      <form id="editProductForm" class="grid-2">
        <input type="hidden" id="editProdId" />
        <div>
          <label>الكود</label>
          <input id="editProdCode" disabled />
        </div>
        <div>
          <label>القسم</label>
          <select id="editProdCategory"></select>
        </div>
        <div style="grid-column:1 / -1;">
          <label>اسم المنتج</label>
          <input id="editProdTitle" required />
        </div>
        <div>
          <label>السعر الأساسي</label>
          <input id="editProdBasePrice" type="number" step="0.01" required />
        </div>
        <div>
          <label>نوع الربح</label>
          <select id="editProdProfitType">
            <option value="fixed">ربح ثابت (EGP)</option>
            <option value="percent">نسبة مئوية (%)</option>
          </select>
        </div>
        <div>
          <label>قيمة الربح</label>
          <input id="editProdProfitValue" type="number" step="0.01" required />
        </div>
        <div>
          <label>الحالة</label>
          <select id="editProdStatus">
            <option value="active">active</option>
            <option value="paused">paused</option>
            <option value="out_of_stock">out_of_stock</option>
          </select>
        </div>
        <div>
          <label>رابط أمازون</label>
          <input id="editProdAmazonUrl" />
        </div>
        <div>
          <label>رابط الصورة</label>
          <input id="editProdImageUrl" />
        </div>
        <div style="grid-column:1 / -1;">
          <label style="display:flex;gap:8px;align-items:center;cursor:pointer;">
            <input type="checkbox" id="editProdAutoPause" style="width:auto;" />
            إيقاف المنتج تلقائياً عند تغير السعر (auto_pause_on_change)
          </label>
        </div>
        <div id="editPricePreview" class="preview-box" style="grid-column:1 / -1;"></div>
        <div class="filters" style="grid-column:1 / -1;justify-content:flex-end;">
          <button type="button" id="cancelEditProdBtn" class="secondary">إلغاء</button>
          <button type="submit">حفظ التعديلات</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal تنبيه منتج مع Anti-Ban Delay -->
  <div id="alertProductModal" class="modal-backdrop hidden">
    <div class="modal" style="max-width:560px;">
      <h3 style="margin-top:0;">إرسال تنبيه للمنتج: <span id="alertProdTitle" style="color:var(--accent-2);"></span></h3>
      <form id="alertProductForm" class="grid-2">
        <input type="hidden" id="alertProdId" />
        <div style="grid-column:1 / -1;">
          <label>الجمهور المستهدف</label>
          <select id="alertTargetType">
            <option value="product_buyers">مشتروا هذا المنتج فقط (خاص)</option>
            <option value="all_customers">كل العملاء في الخاص</option>
            <option value="group">الجروب الموحد فقط</option>
          </select>
        </div>
        <div>
          <label>أقل تأخير بين الرسائل (ثانية)</label>
          <input id="alertDelayMin" type="number" min="3" value="8" required />
        </div>
        <div>
          <label>أقصى تأخير بين الرسائل (ثانية)</label>
          <input id="alertDelayMax" type="number" min="5" value="18" required />
        </div>
        <div>
          <label>حجم الدفعة (Batch Size)</label>
          <input id="alertBatchSize" type="number" min="1" value="15" required />
        </div>
        <div>
          <label>راحة بعد كل دفعة (ثانية)</label>
          <input id="alertBatchPause" type="number" min="10" value="90" required />
        </div>
        <div style="grid-column:1 / -1;">
          <label>نص التنبيه</label>
          <textarea id="alertMessageText" required></textarea>
        </div>
        <div class="filters" style="grid-column:1 / -1;justify-content:flex-end;">
          <button type="button" id="cancelAlertProdBtn" class="secondary">إلغاء</button>
          <button type="submit">جدولة الإرسال الآمن</button>
        </div>
      </form>
    </div>
  </div>

  <div id="toast" class="toast hidden"></div>
  <script type="module" src="./app.js"></script>
</body>
</html>
