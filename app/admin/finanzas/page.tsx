"use client";

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { Sale } from '@/lib/types/sale';
import AuthGate from '@/components/AuthGate';
import { format } from 'date-fns';

const StatCard = ({ title, value, change }: { title: string, value: string, change?: string }) => (
  <div className="card p-6">
    <h3 className="text-sm font-medium text-gray-500">{title}</h3>
    <p className="mt-2 text-3xl font-bold text-[#2B2A28]">{value}</p>
    {change && <p className="text-sm text-gray-500 mt-1">{change}</p>}
  </div>
);

export default function FinanzasPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'sales'), where('status', 'in', ['pagado', 'entregado']));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const salesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale));
      setSales(salesData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const totalRevenue = sales.reduce((acc, sale) => acc + sale.price, 0);
  
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  
  const monthlyRevenue = sales
    .filter(sale => sale.saleDate.toDate() >= startOfMonth)
    .reduce((acc, sale) => acc + sale.price, 0);
    
  const monthlySalesCount = sales.filter(sale => sale.saleDate.toDate() >= startOfMonth).length;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC' }).format(amount);
  };

  if (loading) {
    return <p>Cargando datos financieros...</p>;
  }

  return (
    <AuthGate>
      <div className="space-y-6">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-[#8B5E34]">Dashboard Financiero</h1>
          <p className="text-md text-[#6B625B] mt-1">
            Un resumen de los ingresos y el rendimiento de tus ventas.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard title="Ingresos Totales" value={formatCurrency(totalRevenue)} />
          <StatCard title="Ingresos de este Mes" value={formatCurrency(monthlyRevenue)} change={`en ${format(today, 'MMMM')}`} />
          <StatCard title="Ventas de este Mes" value={String(monthlySalesCount)} change={`en ${format(today, 'MMMM')}`} />
        </div>
        
        <div className="card p-4">
          <h2 className="font-semibold mb-2">Próximamente: Gráfico de Ingresos</h2>
          <p className="text-sm text-gray-600">
            Visualiza tus ingresos mes a mes para identificar tendencias.
          </p>
        </div>
      </div>
    </AuthGate>
  );
}