import { supabase } from '../supabaseClient';

// 1. دالة تصدير الطلبات إلى ملف CSV (يمكن فتحه كـ Excel)
export const exportOrdersToCSV = async () => {
  const { data, error } = await supabase
    .from('orders')
    .select('*');

  if (error) {
    console.error("خطأ في جلب البيانات:", error);
    return;
  }

  // تحويل البيانات إلى تنسيق CSV
  const headers = ["رقم الطلب", "الاسم", "الهاتف", "العنوان", "الإجمالي", "الحالة"];
  const csvRows = [headers.join(',')];

  for (const order of data) {
    const row = [order.order_number, order.customer_name, order.phone_primary, order.shipping_address, order.total_amount, order.order_status];
    csvRows.push(row.join(','));
  }

  // تحميل الملف للمستخدم
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', 'TOR-STORE-Orders.csv');
  a.click();
};

// 2. دالة تفعيل/إلغاء وضع الصيانة (زر الطوارئ)
export const toggleMaintenanceMode = async (currentState) => {
  const { error } = await supabase
    .from('store_settings')
    .update({ is_maintenance_mode: !currentState })
    .eq('id', '...'); // ضع هنا الـ ID الخاص بسطر إعدادات المتجر في جدول store_settings

  if (error) alert("فشل تغيير وضع الصيانة!");
};