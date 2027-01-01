import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// ضع بيانات مشروعك من Supabase Dashboard -> Settings -> API
const SUPABASE_URL = 'https://saoexdvoziihgyrnacts.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNhb2V4ZHZvemlpaGd5cm5hY3RzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMzgwMTEsImV4cCI6MjExMjkxNDAxMX0.NlvACA0rbVV4Z50MGPqL2byxVQZhYwxeH6vLQ4RwjKM';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let couriersCache = [];
let categoriesCache = [];
let productsCache = [];

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('hidden'), 3200);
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
  } else {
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
  stats: 'الإحصائيات',
  payments: 'مراجعة الدفع',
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
  });
});

async function loadAll() {
  await Promise.all([
    loadStats(),
    loadCouriersAndCategories(),
    loadProducts(),
    loadPayments(),
    loadAlerts(),
    loadBroadcasts(),
    loadSettings(),
  ]);
}

async function loadStats() {
  const { data: stats } = await supabase.from('v_dashboard_stats').select('*').maybeSingle();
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
    .map((r) => `<tr><td>${r.code}</td><td>${r.title}</td><td>${r.orders_count}</td><td>${r.total_sales}</td><td>${r.total_profit}</td></tr>`)
    .join('');
}

async function loadCouriersAndCategories() {
  const [{ data: couriers }, { data: cats }] = await Promise.all([
    supabase.from('couriers').select('*').eq('is_active', true),
    supabase.from('categories').select('*').order('sort_order'),
  ]);
  couriersCache = couriers || [];
  categoriesCache = cats || [];

  document.getElementById('prodCategory').innerHTML = categoriesCache
    .map((c) => `<option value="${c.id}">${c.name}</option>`)
    .join('');
}

async function loadProducts() {
  const { data } = await supabase
    .from('products')
    .select('*, categories(name)')
    .order('created_at', { ascending: false });
  productsCache = data || [];

  document.getElementById('broadcastProduct').innerHTML =
    '<option value="">اختر منتج (للفلاتر)</option>' +
    productsCache.map((p) => `<option value="${p.id}">${p.code} - ${p.title}</option>`).join('');

  document.getElementById('productsBody').innerHTML = productsCache
    .map((p) => `
      <tr>
        <td><code>${p.code}</code></td>
        <td>${p.title}</td>
        <td>${p.categories?.name || '-'}</td>
        <td>${p.base_price}</td>
        <td><strong>${p.final_price}</strong></td>
        <td>${p.status}</td>
        <td class="actions">
          <button class="sm secondary" data-toggle-prod="${p.id}" data-status="${p.status}">
            ${p.status === 'active' ? 'إيقاف' : 'تفعيل'}
          </button>
          <button class="sm warn" data-republish="${p.id}">إعادة نشر</button>
        </td>
      </tr>
    `)
    .join('');
}

async function loadPayments() {
  const { data } = await supabase
    .from('payments')
    .select('*, orders(id, order_number, customer_name, customer_phone, total_amount, courier_id, products(title, code))')
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  const rows = data || [];
  document.getElementById('pendingPaymentsBadge').textContent = rows.length;

  const html = await Promise.all(
    rows.map(async (pay) => {
      let imgTag = '-';
      if (pay.screenshot_path) {
        const { data: signed } = await supabase.storage
          .from('payment-proofs')
          .createSignedUrl(pay.screenshot_path, 300);
        if (signed?.signedUrl) {
          imgTag = `<a href="${signed.signedUrl}" target="_blank"><img class="proof-img" src="${signed.signedUrl}" /></a>`;
        }
      }

      const courierOptions =
        '<option value="">اختر مندوب</option>' +
        couriersCache
          .map((c) => `<option value="${c.id}" ${pay.orders?.courier_id === c.id ? 'selected' : ''}>${c.name} (${c.phone})</option>`)
          .join('');

      return `
        <tr>
          <td><code>${pay.orders?.order_number || ''}</code></td>
          <td>${pay.orders?.customer_name || ''}<br><small>${pay.orders?.customer_phone || ''}</small></td>
          <td>${pay.orders?.products?.title || ''}</td>
          <td><strong>${pay.claimed_amount}</strong></td>
          <td>${imgTag}</td>
          <td><select id="courier-${pay.orders?.id}">${courierOptions}</select></td>
          <td class="actions">
            <button class="sm" data-approve="${pay.id}" data-order="${pay.orders?.id}">موافقة</button>
            <button class="sm danger" data-reject="${pay.id}" data-order="${pay.orders?.id}">رفض</button>
          </td>
        </tr>
      `;
    })
  );

  document.getElementById('paymentsBody').innerHTML = html.join('') || '<tr><td colspan="7">لا توجد مدفوعات معلقة</td></tr>';
}

async function loadAlerts() {
  const { data } = await supabase
    .from('price_alerts')
    .select('*, products(code, title, status)')
    .order('created_at', { ascending: false })
    .limit(30);

  const rows = data || [];
  const unread = rows.filter((r) => !r.is_read_dashboard).length;
  document.getElementById('alertsBadge').textContent = unread;

  document.getElementById('alertsBody').innerHTML = rows
    .map((a) => `
      <tr>
        <td>${a.products?.title || ''} (<code>${a.products?.code || ''}</code>)</td>
        <td>${a.old_base_price} ← ${a.new_base_price}</td>
        <td>${a.old_final_price} ← ${a.new_final_price}</td>
        <td>${a.diff_amount}</td>
        <td>${a.whatsapp_sent ? '✅' : '⏳'}</td>
        <td>${a.is_read_dashboard ? 'مقروء' : `<button class="sm secondary" data-read-alert="${a.id}">تحديد كمقروء</button>`}</td>
      </tr>
    `)
    .join('');
}

async function loadBroadcasts() {
  const { data } = await supabase
    .from('broadcast_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20);

  document.getElementById('broadcastsBody').innerHTML = (data || [])
    .map((b) => `<tr><td>${b.target_type}</td><td>${b.message_text}</td><td>${b.status}</td><td>${new Date(b.created_at).toLocaleString('ar-EG')}</td></tr>`)
    .join('');
}

async function loadSettings() {
  const { data } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle();
  if (!data) return;
  document.getElementById('setBrand').value = data.brand_name || '';
  document.getElementById('setGroupJid').value = data.group_jid || '';
  document.getElementById('setAdminPhone').value = data.admin_alert_phone || '';
  document.getElementById('setDelivery').value = data.default_delivery_window || '';
  document.getElementById('setThreshold').value = data.price_change_threshold ?? 0;
  document.getElementById('setPayInstructions').value = data.payment_instructions || '';
}

// Events
document.getElementById('refreshBtn').addEventListener('click', loadAll);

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
  toast('تم حفظ المنتج وسيتم نشره تلقائياً إن كان active');
  await loadProducts();
});

document.getElementById('productsBody').addEventListener('click', async (e) => {
  const toggleId = e.target.dataset.toggleProd;
  const republishId = e.target.dataset.republish;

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
    await Promise.all([loadPayments(), loadStats()]);
  }

  if (rejectId) {
    const reason = prompt('سبب الرفض (اختياري):') || 'تعذر التحقق من الإيصال';
    await supabase
      .from('payments')
      .update({ status: 'rejected', reject_reason: reason, reviewed_at: new Date().toISOString(), customer_notified: false })
      .eq('id', rejectId);
    toast('تم الرفض وسيتم إشعار العميل');
    await Promise.all([loadPayments(), loadStats()]);
  }
});

document.getElementById('alertsBody').addEventListener('click', async (e) => {
  const id = e.target.dataset.readAlert;
  if (!id) return;
  await supabase.from('price_alerts').update({ is_read_dashboard: true }).eq('id', id);
  await loadAlerts();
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
