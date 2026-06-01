import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { exportOrdersToCSV } from './AdminHelpers';
import { 
  Package, Download, AlertTriangle, ShieldCheck, 
  RotateCw, Trash2, Power 
} from 'lucide-react';

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [maintenance, setMaintenance] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    // جلب الطلبات
    const { data: ords } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    // جلب وضع الصيانة
    const { data: settings } = await supabase.from('store_settings').select('is_maintenance_mode').single();
    
    setOrders(ords || []);
    setMaintenance(settings?.is_maintenance_mode || false);
    setLoading(false);
  };

  // تغيير حالة الطلب
  const updateStatus = async (orderId, newStatus) => {
    await supabase.from('orders').update({ order_status: newStatus }).eq('id', orderId);
    fetchAdminData();
  };

  // تبديل وضع الصيانة
  const handleToggleMaintenance = async () => {
    const { error } = await supabase.from('store_settings').update({ is_maintenance_mode: !maintenance }).eq('id', '1'); // تأكد من الـ ID في جدولك
    if (!error) {
      setMaintenance(!maintenance);
      alert(maintenance ? "تم إيقاف وضع الصيانة" : "تم تفعيل وضع الصيانة (الموقع مغلق)");
    }
  };

  return (
    <div className="p-8 bg-neutral-50 min-h-screen" dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black uppercase tracking-tighter">لوحة التحكم الإدارية</h1>
        <div className="flex gap-4">
          <button onClick={handleToggleMaintenance} className={`flex items-center gap-2 px-4 py-2 text-xs font-black border-2 ${maintenance ? 'bg-red-600 text-white border-red-800' : 'bg-white border-black'}`}>
            <Power className="w-4 h-4" /> {maintenance ? 'الموقع مغلق (صيانة)' : 'إغلاق الموقع'}
          </button>
          <button onClick={exportOrdersToCSV} className="flex items-center gap-2 bg-black text-white px-4 py-2 text-xs font-black border-2 border-black">
            <Download className="w-4 h-4" /> تصدير الطلبات
          </button>
        </div>
      </div>

      {/* جدول الطلبات */}
      <div className="bg-white border-2 border-black p-6" style={{ boxShadow: '6px 6px 0px #000' }}>
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="border-b-2 border-black text-xs font-black uppercase">
              <th className="p-4">الطلب</th>
              <th className="p-4">العميل</th>
              <th className="p-4">الهاتف</th>
              <th className="p-4">الحالة</th>
              <th className="p-4">الإجراء</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} className="border-b border-neutral-200 text-xs font-bold">
                <td className="p-4">#{order.order_number}</td>
                <td className="p-4">{order.customer_name}</td>
                <td className="p-4">{order.phone_primary}</td>
                <td className="p-4">
                  <select 
                    value={order.order_status} 
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="border border-black p-1 font-black"
                  >
                    <option value="pending">قيد المراجعة</option>
                    <option value="confirmed">تم التأكيد</option>
                    <option value="shipping">جاري الشحن</option>
                    <option value="delivered">تم التوصيل</option>
                    <option value="cancelled">ملغي</option>
                  </select>
                </td>
                <td className="p-4">
                  <button onClick={() => updateStatus(order.id, 'cancelled')} className="text-red-600 hover:text-red-800"><Trash2 className="w-4 h-4"/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}