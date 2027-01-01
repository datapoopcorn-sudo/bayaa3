import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://saoexdvoziihgyrnacts.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNhb2V4ZHZvemlpaGd5cm5hY3RzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzgwMTEsImV4cCI6MjExMjkxNDAxMX0.NlvACA0rbVV4Z50MGPqL2byxVQZhYwxeH6vLQ4RwjKM';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let customersCache = [];
let couriersCache = [];
let categoriesCache = [];
let productsCache = [];
let paymentsCache = [];
let ordersCache = [];
let pendingReject = null;

let autoRefreshTimer = null;
let autoRefreshEnabled = true;
let realtimeChannel = null;
let isLoadingAll = false;

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('hidden'), 3200);
}

function statusPill(status) {
  const map = {
    pending: 'yellow',
    pending_payment: 'yellow',
    under_review: 'blue',
    approved: 'green',
    assigned_courier: 'blue',
    delivered: 'green',
    active: 'green',
    paused: 'yellow',
    rejected: 'red',
    out_of_stock: 'red',
    sent: 'green',
    failed: 'red',
  };
  return `<span class="pill ${map[status] || ''}">${status || '-'}</span>`;
}

// Drawer (Mobile)
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('drawerOverlay');
const toggleDrawer = (open) => {
  sidebar.classList.toggle('open', open);
  overlay.classList.toggle('hidden', !open);
};
document.getElementById('openDrawerBtn').addEventListener('click', () => toggleDrawer(true));
document.getElementById('closeDrawerBtn').addEventListener('click', () => toggleDrawer(false));
overlay.addEventListener('click', () => toggleDrawer(false));

// Auto-refresh toggle button in topbar
const refreshBtn = document.getElementById('refreshBtn');
const topbarFilters = refreshBtn?.parentElement;
let autoBtn = document.getElementById('autoRefreshBtn');
if (!autoBtn && topbarFilters) {
  autoBtn = document.createElement('button');
  autoBtn.id = 'autoRefreshBtn';
  autoBtn.type = 'button';
  autoBtn.className = 'secondary sm';
  autoBtn.textContent = '⏱️ تلقائي: ON';
  topbarFilters.appendChild(autoBtn);
}

function startAutoRefresh() {
  stopAutoRefresh();
  if (!autoRefreshEnabled) return;
  autoRefreshTimer = setInterval(() => {
    if (document.visibilityState === 'visible') {
      loadAll({ silent: true });
    }
  }, 30_000);
}

function stopAutoRefresh() {
  if (autoRefreshTimer) {
    clearInterval(autoRefreshTimer);
    autoRefreshTimer = null;
  }
}

autoBtn?.addEventListener('click', () => {
  autoRefreshEnabled = !autoRefreshEnabled;
  autoBtn.textContent = autoRefreshEnabled ? '⏱️ تلقائي: ON' : '⏱️ تلقائي: OFF';
  if (autoRefreshEnabled) {
    startAutoRefresh();
    toast('تم تشغيل التحديث التلقائي');
  } else {
    stopAutoRefresh();
    toast('تم إيقاف التحديث التلقائي');
  }
});

function setupRealtime() {
  if (realtimeChannel) {
    supabase.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }
  realtimeChannel = supabase
    .channel('bayaa-admin-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'payments' }, () => loadPayments())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
      loadOrders();
      loadStats();
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => loadProducts())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'price_alerts' }, () => loadAlerts())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'broadcast_logs' }, () => loadBroadcasts())
    .subscribe();
}

// Auth
const loginView = document.getElementById('loginView');
const appView = document.getElementById('appView');

async function syncAuth() {
  const { data: { session } } = await supabase.auth.getSession();
  if (session) {
    loginView.classList.add('hidden');
    appView.classList.remove('hidden');
    await loadAll();
    setupRealtime();
    startAutoRefresh();
  } else {
    stopAutoRefresh();
    if (realtimeChannel) {
      supabase.removeChannel(realtimeChannel);
      realtimeChannel = null;
    }
    appView.classList.add('hidden');
    loginView.classList.remove('hidden');
  }
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('emailInput').value.trim();
  const password = document.getElementById('passwordInput').value;
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return toast('فشل الدخول: ' + error.message);
  await syncAuth();
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
  await supabase.auth.signOut();
  await syncAuth();
});

// Tabs
const titles = {
  tracker: 'تتبع أمازون',
  stats: 'الإحصائيات',
  customers: 'العملاء',
  payments: 'مراجعة الدفع',
  orders: 'جميع الطلبات',
  products: 'المنتجات والأقسام',
  alerts: 'تنبيهات الأسعار',
  broadcast: 'المراسلات والفلترة',
  settings: 'الإعدادات والمندوبين',
};

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.tab;
    document.getElementById('pageTitle').textContent = titles[tab] || '';
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
    document.getElementById(`tab-${tab}`).classList.remove('hidden');
    toggleDrawer(false);
  });
});

let loadingStartedAt = 0;

async function loadAll({ silent = false } = {}) {
  // فك القفل تلقائياً لو مرّ أكثر من 15 ثانية (حماية من تعليق سابق)
  if (isLoadingAll && Date.now() - loadingStartedAt < 15000) {
    return;
  }

  isLoadingAll = true;
  loadingStartedAt = Date.now();

  try {
    const results = await Promise.allSettled([
      loadStats(),
      loadCouriersAndCategories(),
      loadProducts(),
      loadPayments(),
      loadOrders(),
      loadAlerts(),
      loadBroadcasts(),
      loadSettings(),
      loadCustomers(),
    ]);

    const failed = results.filter((r) => r.status === 'rejected');
    if (failed.length) {
      console.warn('Some loaders rejected:', failed);
    }

    if (!silent) toast('تم تحديث البيانات');
  } catch (err) {
    console.error('loadAll error:', err);
    if (!silent) toast('حصل خطأ أثناء التحديث');
  } finally {
    isLoadingAll = false;
  }
}

async function loadStats() {
  const { data: stats, error } = await supabase.from('v_dashboard_stats').select('*').maybeSingle();
  if (error) console.error('v_dashboard_stats error:', error);

  const cards = [
    ['إجمالي الطلبات', stats?.total_orders ?? 0],
    ['بانتظار المراجعة', stats?.pending_review_orders ?? 0],
    ['المبيعات المؤكدة', `${Number(stats?.confirmed_revenue ?? 0).toFixed(2)} EGP`],
    ['الربح التقديري', `${Number(stats?.estimated_profit ?? 0).toFixed(2)} EGP`],
  ];
  document.getElementById('statsCards').innerHTML = cards
    .map(([l, v]) => `<div class="card" style="margin:0;"><div class="stat-label">${l}</div><div class="stat-val">${v}</div></div>`)
    .join('');

  const { data: top } = await supabase.from('v_top_products').select('*').limit(10);
  document.getElementById('topProductsBody').innerHTML = (top || [])
    .map((r) => `<tr><td><code>${r.code}</code></td><td>${r.title}</td><td>${r.orders_count}</td><td>${r.total_sales}</td><td>${r.total_profit}</td></tr>`)
    .join('') || '<tr><td colspan="5">لا توجد مبيعات مسجلة بعد</td></tr>';
}

async function loadCouriersAndCategories() {
  const [{ data: couriers }, { data: cats }] = await Promise.all([
    supabase.from('couriers').select('*').eq('is_active', true),
    supabase.from('categories').select('*').order('sort_order'),
  ]);
  couriersCache = couriers || [];
  categoriesCache = cats || [];
  bulkCategory = cats || [];

  document.getElementById('prodCategory').innerHTML = categoriesCache
    .map((c) => `<option value="${c.id}">${c.name}</option>`)
    .join('');
}

function extractAsinCode(url) {
  const m = String(url || '').match(/\/(?:dp|gp\/product)\/([A-Z0-9]{8,12})/i);
  return m ? `AMZ-${m[1].toUpperCase()}` : `AMZ-${Date.now().toString().slice(-6)}`;
}

async function fetchAmazonMeta(url) {
  const res = await fetch(`/api/amazon-price?url=${encodeURIComponent(url)}`);
  if (!res.ok) throw new Error('تعذر جلب بيانات أمازون');
  return res.json();
}

function renderTracker() {
  const body = document.getElementById('trackerBody');
  if (!body) return;
  const q = (document.getElementById('trackerSearch')?.value || '').trim().toLowerCase();

  const list = productsCache.filter(
    (p) =>
      (p.amazon_url || p.monitor_enabled) &&
      (!q || (p.code || '').toLowerCase().includes(q) || (p.title || '').toLowerCase().includes(q))
  );

  body.innerHTML =
    list
      .map((p) => {
        const amzPrice = p.last_amazon_price ?? '-';
        return `
          <tr>
            <td><code>${p.code}</code></td>
            <td>${p.title || '-'}</td>
            <td>${amzPrice}</td>
            <td>${p.base_price ?? 0}</td>
            <td><strong>${p.final_price ?? 0}</strong></td>
            <td>
              <button class="sm secondary" data-toggle-monitor="${p.id}" data-mon="${p.monitor_enabled ? '1' : '0'}">
                ${p.monitor_enabled ? '✅ مفعّل' : '⏸️ متوقف'}
              </button>
            </td>
            <td>${statusPill(p.status)}</td>
            <td class="actions">
              <button class="sm secondary" data-sync-amazon="${p.id}">تحديث من أمازون</button>
              <button class="sm secondary" data-edit-prod="${p.id}">تعديل</button>
              <button class="sm" data-alert-prod="${p.id}">تنبيه</button>
            </td>
          </tr>
        `;
      })
      .join('') || '<tr><td colspan="8">لا توجد منتجات متابعة بعد</td></tr>';
}

document.getElementById('trackerSearch')?.addEventListener('input', renderTracker);

document.getElementById('bulkAmazonForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const urls = document
    .getElementById('bulkAmazonUrls')
    .value.split(/\r?\n/)
    .map((u) => u.trim())
    .filter(Boolean);

  if (!urls.length) return toast('اكتب رابطاً واحداً على الأقل');

  const categoryId = document.getElementById('bulkCategory').value || null;
  const profitType = document.getElementById('bulkProfitType').value;
  const profitValue = Number(document.getElementById('bulkProfitValue').value || 0);
  const status = document.getElementById('bulkStatus').value;
  const monitorEnabled = document.getElementById('bulkMonitorEnabled').checked;

  const rows = urls.map((url) => {
    const code = extractAsinCode(url);
    return {
      code,
      title: code,
      amazon_url: url,
      category_id: categoryId,
      base_price: 0,
      profit_type: profitType,
      profit_value: profitValue,
      status,
      monitor_enabled: monitorEnabled,
      silent_import: true,
      // مهم: لا نضع last_published_at = null إذا كنت لا تريد نشره تلقائياً
      last_published_at: new Date().toISOString(),
    };
  });

  const { error } = await supabase.from('products').upsert(rows, { onConflict: 'code' });
  if (error) return toast('فشل الإضافة: ' + error.message);

  e.target.reset();
  toast(`تمت إضافة ${rows.length} منتج في قائمة البوت بدون تنبيه الجروب`);
  await loadProducts();
  renderTracker();
});

document.getElementById('trackerBody')?.addEventListener('click', async (e) => {
  const syncId = e.target.dataset.syncAmazon;
  const monId = e.target.dataset.toggleMonitor;

  if (monId) {
    const next = e.target.dataset.mon !== '1';
    await supabase.from('products').update({ monitor_enabled: next }).eq('id', monId);
    toast(next ? 'تم تفعيل المراقبة' : 'تم إيقاف المراقبة');
    await loadProducts();
    renderTracker();
    return;
  }

  if (syncId) {
    const prod = productsCache.find((p) => p.id === syncId);
    if (!prod?.amazon_url) return toast('المنتج ليس له رابط أمازون');
    try {
      const meta = await fetchAmazonMeta(prod.amazon_url);
      if (meta.blocked || meta.price == null) {
        return toast('أمازون حجب القراءة التلقائية؛ عدّل السعر من زر تعديل');
      }
      await supabase
        .from('products')
        .update({
          title: meta.title || prod.title,
          image_url: meta.imageUrl || prod.image_url,
          last_amazon_price: meta.price,
          last_checked_at: new Date().toISOString(),
        })
        .eq('id', prod.id);
      toast(`تم تحديث ${prod.code} (سعر أمازون: ${meta.price})`);
      await loadProducts();
      renderTracker();
    } catch (err) {
      toast(err.message);
    }
  }
});

document.getElementById('checkAllAmazonBtn')?.addEventListener('click', async () => {
  const targets = productsCache.filter((p) => p.monitor_enabled && p.amazon_url);
  if (!targets.length) return toast('لا توجد منتجات مفعّلة للمراقبة');

  let updated = 0;
  for (const prod of targets) {
    try {
      const meta = await fetchAmazonMeta(prod.amazon_url);
      if (meta.price != null) {
        await supabase
          .from('products')
          .update({
            title: meta.title || prod.title,
            image_url: meta.imageUrl || prod.image_url,
            last_amazon_price: meta.price,
            last_checked_at: new Date().toISOString(),
          })
          .eq('id', prod.id);
        updated++;
      }
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 1500));
  }
  toast(`تم تحديث ${updated} من ${targets.length} منتج`);
  await loadProducts();
  renderTracker();
});

const priceReportModal = document.getElementById('priceReportModal');
document.getElementById('closePriceReportBtn')?.addEventListener('click', () => priceReportModal.classList.add('hidden'));

document.getElementById('openPriceReportBtn')?.addEventListener('click', () => {
  const changed = productsCache.filter(
    (p) =>
      p.last_amazon_price != null &&
      Number(p.last_amazon_price) !== Number(p.base_price)
  );

  document.getElementById('priceReportBody').innerHTML =
    changed
      .map((p) => {
        const diff = (Number(p.last_amazon_price) - Number(p.base_price)).toFixed(2);
        return `
          <tr>
            <td>${p.title} (<code>${p.code}</code>)</td>
            <td>${p.base_price}</td>
            <td><strong>${p.last_amazon_price}</strong></td>
            <td>${diff > 0 ? `+${diff}` : diff}</td>
            <td class="actions">
              <button class="sm" data-apply-amz-price="${p.id}" data-price="${p.last_amazon_price}">تعديل سعر أمازون</button>
              <button class="sm secondary" data-alert-prod="${p.id}">تنبيه</button>
            </td>
          </tr>
        `;
      })
      .join('') || '<tr><td colspan="5">لا توجد فروقات أسعار حالياً</td></tr>';

  priceReportModal.classList.remove('hidden');
});

document.getElementById('priceReportBody')?.addEventListener('click', async (e) => {
  const id = e.target.dataset.applyAmzPrice;
  if (!id) return;
  const newPrice = Number(e.target.dataset.price);
  const { error } = await supabase.from('products').update({ base_price: newPrice }).eq('id', id);
  if (error) return toast('فشل التحديث: ' + error.message);
  toast('تم تحديث السعر الأساسي بسعر أمازون');
  await loadProducts();
  renderTracker();
  document.getElementById('openPriceReportBtn').click();
});

// Live Price Preview (إضافة منتج جديد)
function updatePricePreview() {
  const base = Number(document.getElementById('prodBasePrice').value || 0);
  const type = document.getElementById('prodProfitType').value;
  const val = Number(document.getElementById('prodProfitValue').value || 0);
  const profit = type === 'percent' ? (base * val) / 100 : val;
  const finalPrice = base + profit;
  document.getElementById('pricePreview').innerHTML = `
    <span>السعر النهائي المتوقع: <strong>${finalPrice.toFixed(2)} EGP</strong></span>
    <span>صافي الربح للقطعة: <strong>${profit.toFixed(2)} EGP</strong></span>
  `;
}
['prodBasePrice', 'prodProfitType', 'prodProfitValue'].forEach((id) => {
  document.getElementById(id).addEventListener('input', updatePricePreview);
});

// Live Price Preview (تعديل منتج)
function updateEditPricePreview() {
  const base = Number(document.getElementById('editProdBasePrice').value || 0);
  const type = document.getElementById('editProdProfitType').value;
  const val = Number(document.getElementById('editProdProfitValue').value || 0);
  const profit = type === 'percent' ? (base * val) / 100 : val;
  document.getElementById('editPricePreview').innerHTML = `
    <span>السعر النهائي: <strong>${(base + profit).toFixed(2)} EGP</strong></span>
    <span>الربح للقطعة: <strong>${profit.toFixed(2)} EGP</strong></span>
  `;
}
['editProdBasePrice', 'editProdProfitType', 'editProdProfitValue'].forEach((id) => {
  document.getElementById(id).addEventListener('input', updateEditPricePreview);
});

async function loadProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(name)')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('loadProducts error:', error);
    return;
  }
  productsCache = data || [];
  renderProducts();

  document.getElementById('broadcastProduct').innerHTML =
    '<option value="">اختر منتج (للفلاتر)</option>' +
    productsCache.map((p) => `<option value="${p.id}">${p.code} - ${p.title}</option>`).join('');
}

function renderProducts() {
  const q = document.getElementById('productSearch').value.trim().toLowerCase();
  const list = productsCache.filter((p) =>
    !q || p.code.toLowerCase().includes(q) || (p.title || '').toLowerCase().includes(q)
  );
  document.getElementById('productsBody').innerHTML = list
    .map((p) => `
      <tr>
        <td><code>${p.code}</code></td>
        <td>${p.title}</td>
        <td>${p.categories?.name || '-'}</td>
        <td>${p.base_price}</td>
        <td><strong>${p.final_price}</strong></td>
        <td>${statusPill(p.status)}</td>
        <td class="actions">
          <button class="sm secondary" data-edit-prod="${p.id}">تعديل</button>
          <button class="sm" data-alert-prod="${p.id}">تنبيه</button>
          <button class="sm secondary" data-toggle-prod="${p.id}" data-status="${p.status}">
            ${p.status === 'active' ? 'إيقاف' : 'تفعيل'}
          </button>
          <button class="sm warn" data-republish="${p.id}">إعادة نشر</button>
        </td>
      </tr>
    `)
    .join('') || '<tr><td colspan="7">لا توجد منتجات مطابقة</td></tr>';
}
document.getElementById('productSearch').addEventListener('input', renderProducts);

// Modals: تعديل المنتج وتنبيه المنتج
const editProdModal = document.getElementById('editProductModal');
const alertProdModal = document.getElementById('alertProductModal');

document.getElementById('cancelEditProdBtn').addEventListener('click', () => editProdModal.classList.add('hidden'));
document.getElementById('cancelAlertProdBtn').addEventListener('click', () => alertProdModal.classList.add('hidden'));

document.getElementById('productsBody').addEventListener('click', async (e) => {
  const editId = e.target.dataset.editProd;
  const alertId = e.target.dataset.alertProd;
  const toggleId = e.target.dataset.toggleProd;
  const republishId = e.target.dataset.republish;

  if (editId) {
    const prod = productsCache.find((p) => p.id === editId);
    if (!prod) return;
    document.getElementById('editProdId').value = prod.id;
    document.getElementById('editProdCode').value = prod.code;
    document.getElementById('editProdCategory').innerHTML = categoriesCache
      .map((c) => `<option value="${c.id}" ${prod.category_id === c.id ? 'selected' : ''}>${c.name}</option>`)
      .join('');
    document.getElementById('editProdTitle').value = prod.title || '';
    document.getElementById('editProdBasePrice').value = prod.base_price ?? 0;
    document.getElementById('editProdProfitType').value = prod.profit_type || 'fixed';
    document.getElementById('editProdProfitValue').value = prod.profit_value ?? 0;
    document.getElementById('editProdStatus').value = prod.status || 'active';
    document.getElementById('editProdAmazonUrl').value = prod.amazon_url || '';
    document.getElementById('editProdImageUrl').value = prod.image_url || '';
    document.getElementById('editProdAutoPause').checked = Boolean(prod.auto_pause_on_change);
    updateEditPricePreview();
    editProdModal.classList.remove('hidden');
    return;
  }

  if (alertId) {
    const prod = productsCache.find((p) => p.id === alertId);
    if (!prod) return;
    document.getElementById('alertProdId').value = prod.id;
    document.getElementById('alertProdTitle').textContent = `${prod.code} - ${prod.title}`;
    document.getElementById('alertMessageText').value =
      `🔔 تنبيه بخصوص *${prod.title}* (\`${prod.code}\`)\nالسعر الحالي: *${prod.final_price} EGP*`;
    alertProdModal.classList.remove('hidden');
    return;
  }

  if (toggleId) {
    const next = e.target.dataset.status === 'active' ? 'paused' : 'active';
    await supabase.from('products').update({ status: next }).eq('id', toggleId);
    toast('تم تحديث حالة المنتج');
    await loadProducts();
  }
  if (republishId) {
    await supabase.from('products').update({ status: 'active', last_published_at: null }).eq('id', republishId);
    toast('تمت جدولة إعادة النشر في الجروب');
    await loadProducts();
  }
});

document.getElementById('editProductForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('editProdId').value;
  const { error } = await supabase.from('products').update({
    category_id: document.getElementById('editProdCategory').value || null,
    title: document.getElementById('editProdTitle').value.trim(),
    base_price: Number(document.getElementById('editProdBasePrice').value),
    profit_type: document.getElementById('editProdProfitType').value,
    profit_value: Number(document.getElementById('editProdProfitValue').value),
    status: document.getElementById('editProdStatus').value,
    amazon_url: document.getElementById('editProdAmazonUrl').value.trim() || null,
    image_url: document.getElementById('editProdImageUrl').value.trim() || null,
    auto_pause_on_change: document.getElementById('editProdAutoPause').checked,
  }).eq('id', id);
  if (error) return toast('فشل التعديل: ' + error.message);
  editProdModal.classList.add('hidden');
  toast('تم تحديث المنتج بنجاح');
  await loadProducts();
});

document.getElementById('alertProductForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const productId = document.getElementById('alertProdId').value;
  const targetType = document.getElementById('alertTargetType').value;
  const delayMin = Math.max(3, Number(document.getElementById('alertDelayMin').value || 8));
  const delayMax = Math.max(delayMin, Number(document.getElementById('alertDelayMax').value || 18));
  const batchSize = Math.max(1, Number(document.getElementById('alertBatchSize').value || 15));
  const batchPause = Math.max(10, Number(document.getElementById('alertBatchPause').value || 90));
  const messageText = document.getElementById('alertMessageText').value.trim();

  const { error } = await supabase.from('broadcast_logs').insert({
    target_type: targetType,
    product_id: productId,
    target_filter: {
      delay_min_sec: delayMin,
      delay_max_sec: delayMax,
      batch_size: batchSize,
      batch_pause_sec: batchPause,
    },
    message_text: messageText,
    status: 'pending',
  });
  if (error) return toast('فشل جدولة التنبيه: ' + error.message);
  alertProdModal.classList.add('hidden');
  toast('تمت جدولة التنبيه بالإعدادات الآمنة');
  await loadBroadcasts();
});

async function loadCustomers() {
  const [{ data: custs, error: cErr }, { data: ords, error: oErr }] = await Promise.all([
    supabase.from('customers').select('*').order('updated_at', { ascending: false }),
    supabase.from('orders').select('id, order_number, customer_jid, qty, total_amount, status, created_at, products(title, code)').order('created_at', { ascending: false }),
  ]);
  if (cErr || oErr) {
    console.error('loadCustomers error:', cErr || oErr);
    return;
  }

  const ordersByJid = new Map();
  for (const o of ords || []) {
    if (!o.customer_jid) continue;
    if (!ordersByJid.has(o.customer_jid)) ordersByJid.set(o.customer_jid, []);
    ordersByJid.get(o.customer_jid).push(o);
  }

  customersCache = (custs || []).map((c) => {
    const list = ordersByJid.get(c.jid) || [];
    const totalSpent = list
      .filter((x) => ['approved', 'assigned_courier', 'delivered'].includes(x.status))
      .reduce((sum, x) => sum + Number(x.total_amount || 0), 0);
    return { ...c, orders: list, ordersCount: list.length, totalSpent };
  });

  renderCustomers();
}

function renderCustomers() {
  const q = (document.getElementById('customerSearch')?.value || '').trim().toLowerCase();
  const filter = document.getElementById('customerOrdersFilter')?.value || 'all';

  const rows = customersCache.filter((c) => {
    const matchFilter =
      filter === 'all' ||
      (filter === 'has_orders' && c.ordersCount > 0) ||
      (filter === 'no_orders' && c.ordersCount === 0);
    const matchQ =
      !q ||
      (c.full_name || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.jid || '').toLowerCase().includes(q) ||
      (c.default_address || '').toLowerCase().includes(q);
    return matchFilter && matchQ;
  });

  document.getElementById('customersBody').innerHTML =
    rows.map((c) => `
      <tr>
        <td><strong>${c.full_name || 'بدون اسم'}</strong></td>
        <td>${c.phone || '-'}<br><small style="color:var(--muted)">${c.jid}</small></td>
        <td>${c.default_address || '-'}</td>
        <td>${c.ordersCount}</td>
        <td><strong>${c.totalSpent.toFixed(2)} EGP</strong></td>
        <td><button class="sm secondary" data-view-customer="${c.jid}">عرض الطلبات</button></td>
      </tr>
    `).join('') || '<tr><td colspan="6">لا يوجد عملاء مطابقون</td></tr>';
}

document.getElementById('customerSearch')?.addEventListener('input', renderCustomers);
document.getElementById('customerOrdersFilter')?.addEventListener('change', renderCustomers);

const customerModal = document.getElementById('customerModal');
document.getElementById('closeCustomerModalBtn')?.addEventListener('click', () => customerModal.classList.add('hidden'));

document.getElementById('customersBody')?.addEventListener('click', (e) => {
  const jid = e.target.dataset.viewCustomer;
  if (!jid) return;
  const c = customersCache.find((x) => x.jid === jid);
  if (!c) return;

  document.getElementById('customerModalTitle').textContent = `طلبات: ${c.full_name || c.jid}`;
  document.getElementById('customerMeta').innerHTML = `
    <span>الاسم: <strong>${c.full_name || '-'}</strong></span>
    <span>الرقم: <strong>${c.phone || '-'}</strong></span>
    <span>العنوان: <strong>${c.default_address || '-'}</strong></span>
  `;
  document.getElementById('customerOrdersBody').innerHTML =
    (c.orders || []).map((o) => `
      <tr>
        <td><code>${o.order_number}</code></td>
        <td>${o.products?.title || '-'}</td>
        <td>${o.qty}</td>
        <td>${o.total_amount}</td>
        <td>${statusPill(o.status)}</td>
        <td>${new Date(o.created_at).toLocaleDateString('ar-EG')}</td>
      </tr>
    `).join('') || '<tr><td colspan="6">لا توجد طلبات لهذا العميل</td></tr>';

  customerModal.classList.remove('hidden');
});

// Payments & Proof Images
async function resolveProofUrl(pay) {
  let raw = (pay.screenshot_path || pay.screenshot_url || '').trim();
  if (!raw) return { url: null, reason: 'لا يوجد مسار صورة' };
  if (/^https?:\/\//i.test(raw)) return { url: raw, reason: null };

  const candidates = [
    raw,
    raw.replace(/^payment-proofs\//, '').replace(/^\/+/, ''),
    raw.replace(/^public\//, '').replace(/^\/+/, ''),
  ];
  const unique = [...new Set(candidates.filter(Boolean))];

  for (const candidate of unique) {
    const { data, error } = await supabase.storage
      .from('payment-proofs')
      .createSignedUrl(candidate, 300);
    if (!error && data?.signedUrl) {
      return { url: data.signedUrl, reason: null };
    }
  }

  return { url: null, reason: `Object not found (${raw})` };
}

async function loadPayments() {
  const { data, error } = await supabase
    .from('payments')
    .select('*, orders(id, order_number, customer_name, customer_phone, total_amount, courier_id, products(title, code))')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('loadPayments error:', error);
    toast('خطأ في جلب المدفوعات: ' + error.message);
    return;
  }

  paymentsCache = data || [];
  const pendingCount = paymentsCache.filter((r) => r.status === 'pending').length;
  document.getElementById('pendingPaymentsBadge').textContent = pendingCount;
  await renderPayments();
}

async function renderPayments() {
  const filter = document.getElementById('paymentFilter').value;
  const rows = filter === 'all' ? paymentsCache : paymentsCache.filter((r) => r.status === filter);

  const html = await Promise.all(
    rows.map(async (pay) => {
      const proof = await resolveProofUrl(pay);
      const imgTag = proof.url
        ? `<img class="proof-img" data-lightbox="${proof.url}" src="${proof.url}" alt="proof" />`
        : `<small style="color:var(--warn)">${proof.reason}</small>`;

      const courierOptions =
        '<option value="">اختر مندوب</option>' +
        couriersCache
          .map((c) => `<option value="${c.id}" ${pay.orders?.courier_id === c.id ? 'selected' : ''}>${c.name} (${c.phone})</option>`)
          .join('');

      const actions = pay.status === 'pending'
        ? `<button class="sm" data-approve="${pay.id}" data-order="${pay.orders?.id}">موافقة</button>
           <button class="sm danger" data-reject="${pay.id}" data-order="${pay.orders?.id}">رفض</button>`
        : `<small style="color:var(--muted)">${pay.reject_reason || 'تمت المراجعة'}</small>`;

      return `
        <tr>
          <td><code>${pay.orders?.order_number || ''}</code></td>
          <td>${pay.orders?.customer_name || ''}<br><small>${pay.orders?.customer_phone || ''}</small></td>
          <td>${pay.orders?.products?.title || ''}</td>
          <td><strong>${pay.claimed_amount}</strong></td>
          <td>${imgTag}</td>
          <td>${statusPill(pay.status)}</td>
          <td><select id="courier-${pay.orders?.id}">${courierOptions}</select></td>
          <td class="actions">${actions}</td>
        </tr>
      `;
    })
  );

  document.getElementById('paymentsBody').innerHTML = html.join('') || '<tr><td colspan="8">لا توجد مدفوعات في هذا التصنيف</td></tr>';
}
document.getElementById('paymentFilter').addEventListener('change', renderPayments);

// Orders
async function loadOrders() {
  const { data, error } = await supabase
    .from('orders')
    .select('*, products(title, code), couriers(name, phone)')
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) {
    console.error('loadOrders error:', error);
    return;
  }
  ordersCache = data || [];
  renderOrders();
}

function renderOrders() {
  const q = document.getElementById('orderSearch').value.trim().toLowerCase();
  const st = document.getElementById('orderStatusFilter').value;
  const rows = ordersCache.filter((o) => {
    const matchSt = st === 'all' || o.status === st;
    const matchQ = !q ||
      (o.order_number || '').toLowerCase().includes(q) ||
      (o.customer_name || '').toLowerCase().includes(q) ||
      (o.customer_phone || '').toLowerCase().includes(q);
    return matchSt && matchQ;
  });

  document.getElementById('ordersBody').innerHTML = rows
    .map((o) => `
      <tr>
        <td><code>${o.order_number}</code></td>
        <td>${o.customer_name || '-'}<br><small>${o.customer_phone || ''}</small></td>
        <td>${o.products?.title || '-'}</td>
        <td>${o.qty}</td>
        <td><strong>${o.total_amount}</strong></td>
        <td>${statusPill(o.status)}</td>
        <td>${o.couriers ? `${o.couriers.name}` : '-'}</td>
        <td>
          <select class="sm" data-order-status="${o.id}" style="width:auto;padding:5px 8px;font-size:12px;">
            ${['pending_payment','under_review','approved','assigned_courier','delivered','rejected']
              .map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </td>
      </tr>
    `)
    .join('') || '<tr><td colspan="8">لا توجد طلبات مطابقة</td></tr>';
}
document.getElementById('orderSearch').addEventListener('input', renderOrders);
document.getElementById('orderStatusFilter').addEventListener('change', renderOrders);

document.getElementById('ordersBody').addEventListener('change', async (e) => {
  const orderId = e.target.dataset.orderStatus;
  if (!orderId) return;
  const { error } = await supabase.from('orders').update({ status: e.target.value }).eq('id', orderId);
  if (error) return toast(error.message);
  toast('تم تحديث حالة الطلب');
  await loadOrders();
});

// Price Alerts
async function loadAlerts() {
  const { data } = await supabase
    .from('price_alerts')
    .select('*, products(id, code, title, status)')
    .order('created_at', { ascending: false })
    .limit(40);

  const rows = data || [];
  document.getElementById('alertsBadge').textContent = rows.filter((r) => !r.is_read_dashboard).length;

  document.getElementById('alertsBody').innerHTML = rows
    .map((a) => `
      <tr>
        <td>${a.products?.title || ''} (<code>${a.products?.code || ''}</code>)</td>
        <td>${a.old_base_price} ← ${a.new_base_price}</td>
        <td>${a.old_final_price} ← ${a.new_final_price}</td>
        <td>${a.diff_amount}</td>
        <td>${a.whatsapp_sent ? '✅' : '⏳'}</td>
        <td class="actions">
          ${a.is_read_dashboard ? 'مقروء' : `<button class="sm secondary" data-read-alert="${a.id}">تحديد كمقروء</button>`}
          ${a.products?.status === 'paused' ? `<button class="sm" data-activate-prod="${a.products.id}">تفعيل المنتج</button>` : ''}
        </td>
      </tr>
    `)
    .join('') || '<tr><td colspan="6">لا توجد تنبيهات أسعار</td></tr>';
}

// Broadcasts
async function loadBroadcasts() {
  const { data, error } = await supabase
    .from('broadcast_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.warn('loadBroadcasts error:', error.message);
    document.getElementById('broadcastsBody').innerHTML =
      `<tr><td colspan="4" style="color:var(--warn)">تحقق من أعمدة broadcast_logs: ${error.message}</td></tr>`;
    return;
  }

  document.getElementById('broadcastsBody').innerHTML = (data || [])
    .map((b) => `<tr><td>${b.target_type}</td><td>${b.message_text}</td><td>${statusPill(b.status || 'sent')}</td><td>${new Date(b.created_at).toLocaleString('ar-EG')}</td></tr>`)
    .join('') || '<tr><td colspan="4">لا توجد مراسلات سابقة</td></tr>';
}

// Settings
async function loadSettings() {
  const { data } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();
  if (!data) return;
  document.getElementById('setVodafoneCash').value = data.vodafone_cash_number || '';
  document.getElementById('setBrand').value = data.brand_name || '';
  document.getElementById('setGroupJid').value = data.group_jid || '';
  document.getElementById('setAdminPhone').value = data.admin_alert_phone || '';
  document.getElementById('setDelivery').value = data.default_delivery_window || '';
  document.getElementById('setThreshold').value = data.price_change_threshold ?? 0;
  document.getElementById('setPayInstructions').value = data.payment_instructions || '';
}

const lightboxModal = document.getElementById('lightboxModal');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxDownload = document.getElementById('lightboxDownload');

document.addEventListener('click', (e) => {
  const trigger = e.target.closest?.('[data-lightbox]');
  if (!trigger) return;

  const imgUrl = trigger.dataset.lightbox;
  if (!imgUrl || !lightboxModal || !lightboxImg) return;

  lightboxImg.src = imgUrl;
  if (lightboxDownload) lightboxDownload.href = imgUrl;
  lightboxModal.classList.remove('hidden');
});

document.getElementById('closeLightboxBtn')?.addEventListener('click', () => {
  lightboxModal?.classList.add('hidden');
  if (lightboxImg) lightboxImg.src = '';
});

lightboxModal?.addEventListener('click', (e) => {
  if (e.target === lightboxModal) {
    lightboxModal.classList.add('hidden');
    if (lightboxImg) lightboxImg.src = '';
  }
});

refreshBtn.addEventListener('click', () => loadAll());

// Category & Product Create
document.getElementById('categoryForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const { error } = await supabase.from('categories').insert({
    name: document.getElementById('catName').value.trim(),
    slug: document.getElementById('catSlug').value.trim(),
  });
  if (error) return toast(error.message);
  e.target.reset();
  toast('تمت إضافة القسم');
  await loadCouriersAndCategories();
});

document.getElementById('productForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    code: document.getElementById('prodCode').value.trim().toUpperCase(),
    category_id: document.getElementById('prodCategory').value || null,
    title: document.getElementById('prodTitle').value.trim(),
    amazon_url: document.getElementById('prodAmazonUrl').value.trim() || null,
    image_url: document.getElementById('prodImageUrl').value.trim() || null,
    base_price: Number(document.getElementById('prodBasePrice').value),
    profit_type: document.getElementById('prodProfitType').value,
    profit_value: Number(document.getElementById('prodProfitValue').value),
    status: document.getElementById('prodStatus').value,
    last_published_at: null,
  };
  const { error } = await supabase.from('products').upsert(payload, { onConflict: 'code' });
  if (error) return toast(error.message);
  e.target.reset();
  updatePricePreview();
  toast('تم حفظ المنتج وسيتم نشره تلقائياً إن كان active');
  await loadProducts();
});

// Approve / Reject Modal
const rejectModal = document.getElementById('rejectModal');
const rejectPreset = document.getElementById('rejectPreset');
const rejectReasonInput = document.getElementById('rejectReasonInput');

rejectPreset.addEventListener('change', () => {
  if (rejectPreset.value) rejectReasonInput.value = rejectPreset.value;
});
document.getElementById('cancelRejectBtn').addEventListener('click', () => {
  pendingReject = null;
  rejectModal.classList.add('hidden');
});

document.getElementById('paymentsBody').addEventListener('click', async (e) => {
  const approveId = e.target.dataset.approve;
  const rejectId = e.target.dataset.reject;
  const orderId = e.target.dataset.order;

  if (approveId) {
    const courierId = document.getElementById(`courier-${orderId}`)?.value || null;
    if (courierId) {
      await supabase.from('orders').update({ courier_id: courierId }).eq('id', orderId);
    }
    await supabase
      .from('payments')
      .update({ status: 'approved', reviewed_at: new Date().toISOString(), customer_notified: false })
      .eq('id', approveId);
    toast('تمت الموافقة وسيتم إشعار العميل بالمندوب');
    await Promise.allSettled([loadPayments(), loadOrders(), loadStats()]);
  }

  if (rejectId) {
    pendingReject = { rejectId };
    rejectReasonInput.value = rejectPreset.value;
    rejectModal.classList.remove('hidden');
  }
});

document.getElementById('confirmRejectBtn').addEventListener('click', async () => {
  if (!pendingReject) return;
  const reason = rejectReasonInput.value.trim() || 'تعذر التحقق من الإيصال';
  await supabase
    .from('payments')
    .update({ status: 'rejected', reject_reason: reason, reviewed_at: new Date().toISOString(), customer_notified: false })
    .eq('id', pendingReject.rejectId);
  pendingReject = null;
  rejectModal.classList.add('hidden');
  toast('تم الرفض وسيتم إشعار العميل');
  await Promise.allSettled([loadPayments(), loadOrders(), loadStats()]);
});

document.getElementById('alertsBody').addEventListener('click', async (e) => {
  const id = e.target.dataset.readAlert;
  const prodId = e.target.dataset.activateProd;
  if (id) {
    await supabase.from('price_alerts').update({ is_read_dashboard: true }).eq('id', id);
    await loadAlerts();
  }
  if (prodId) {
    await supabase.from('products').update({ status: 'active' }).eq('id', prodId);
    toast('تم تفعيل المنتج');
    await Promise.allSettled([loadAlerts(), loadProducts()]);
  }
});

document.getElementById('broadcastForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const targetType = document.getElementById('broadcastTarget').value;
  const productId = document.getElementById('broadcastProduct').value || null;
  const recipient = document.getElementById('broadcastRecipient').value.trim() || null;
  const messageText = document.getElementById('broadcastMessage').value.trim();

  const { error } = await supabase.from('broadcast_logs').insert({
    target_type: targetType,
    product_id: productId,
    target_filter: recipient ? { recipient } : {},
    message_text: messageText,
    status: 'pending',
  });
  if (error) return toast(error.message);
  e.target.reset();
  toast('تم تسجيل الرسالة في سجل المراسلات');
  await loadBroadcasts();
});

document.getElementById('settingsForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const { error } = await supabase.from('settings').update({
    brand_name: document.getElementById('setBrand').value.trim(),
    group_jid: document.getElementById('setGroupJid').value.trim(),
    admin_alert_phone: document.getElementById('setAdminPhone').value.trim(),
    default_delivery_window: document.getElementById('setDelivery').value.trim(),
    price_change_threshold: Number(document.getElementById('setThreshold').value || 0),
    payment_instructions: document.getElementById('setPayInstructions').value.trim(),
  }).eq('id', 1);
  if (error) return toast(error.message);
  toast('تم حفظ الإعدادات');
});

document.getElementById('refreshBtn')?.addEventListener('click', async () => {
  isLoadingAll = false;
  await loadAll({ silent: false });
});

document.getElementById('courierForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const { error } = await supabase.from('couriers').insert({
    name: document.getElementById('courierName').value.trim(),
    phone: document.getElementById('courierPhone').value.trim(),
    zone: document.getElementById('courierZone').value.trim() || null,
  });
  if (error) return toast(error.message);
  e.target.reset();
  toast('تمت إضافة المندوب');
  await loadCouriersAndCategories();
});

syncAuth();
