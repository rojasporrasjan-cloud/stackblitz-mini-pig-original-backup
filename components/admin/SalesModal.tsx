"use client";

import { useEffect, useState } from 'react';
import { Sale, SaleStatus, saleStatuses } from '@/lib/types/sale';
import { Pig } from '@/lib/types/pig';
import { collection, getDocs, query, where, Timestamp, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';

interface SalesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sale: Omit<Sale, 'id'>, saleId?: string) => Promise<void>;
  saleToEdit?: Sale | null;
}

const initialFormState = {
  pigId: '', customerName: '', customerPhone: '', customerEmail: '',
  price: 0, status: 'consulta' as SaleStatus, notes: ''
};

export default function SalesModal({ isOpen, onClose, onSave, saleToEdit }: SalesModalProps) {
  const [pigs, setPigs] = useState<Pig[]>([]);
  const [formData, setFormData] = useState<any>(initialFormState);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      const fetchPigs = async () => {
        const q = query(collection(db, 'pigs'), where('visibility', '==', 'public'), where('status', '==', 'disponible'));
        const snapshot = await getDocs(q);
        const pigsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Pig));
        setPigs(pigsData);
      };
      fetchPigs();
    }
  }, [isOpen]);

  useEffect(() => {
    if (saleToEdit) {
      setFormData({
        pigId: saleToEdit.pigId, customerName: saleToEdit.customerName, customerPhone: saleToEdit.customerPhone,
        customerEmail: saleToEdit.customerEmail || '', price: saleToEdit.price, status: saleToEdit.status,
        notes: saleToEdit.notes || ''
      });
    } else {
      setFormData(initialFormState);
    }
  }, [saleToEdit, isOpen]);
  
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    let pigName = saleToEdit?.pigName;
    if (!pigName) {
        const pigDocRef = doc(db, 'pigs', formData.pigId);
        const pigData = await getDoc(pigDocRef);
        if (!pigData.exists()) {
            setError("El cerdito seleccionado ya no existe.");
            return;
        }
        pigName = pigData.data().name;
    }

    setIsSaving(true);
    const saleData: Omit<Sale, 'id'> = {
        ...formData,
        pigName,
        price: Number(formData.price),
        saleDate: saleToEdit?.saleDate || Timestamp.now(),
    };
    await onSave(saleData, saleToEdit?.id);
    setIsSaving(false);
    onClose();
  };
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 z-50 flex justify-center items-center p-4 transition-opacity duration-300">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg transform transition-all duration-300 scale-100">
        <h2 className="text-2xl font-bold text-[#8B5E34] mb-4">
          {saleToEdit ? 'Editar Venta' : 'Registrar Nueva Venta'}
        </h2>
        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Cerdito</label>
              <select value={formData.pigId} onChange={(e) => { const selected = pigs.find(p => p.id === e.target.value); setFormData({ ...formData, pigId: e.target.value, price: selected?.priceCRC || 0 }); }} className="mt-1 input-style" required disabled={!!saleToEdit}>
                <option value="">Selecciona un mini pig disponible</option>
                {saleToEdit && <option value={saleToEdit.pigId}>{saleToEdit.pigName}</option>}
                {pigs.map(pig => <option key={pig.id} value={pig.id}>{pig.name} - ₡{pig.priceCRC.toLocaleString()}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Nombre del Cliente</label>
              <input type="text" value={formData.customerName} onChange={e => setFormData({...formData, customerName: e.target.value})} className="mt-1 input-style" required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Teléfono</label>
                    <input type="tel" value={formData.customerPhone} onChange={e => setFormData({...formData, customerPhone: e.target.value})} className="mt-1 input-style" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Email (Opcional)</label>
                    <input type="email" value={formData.customerEmail} onChange={e => setFormData({...formData, customerEmail: e.target.value})} className="mt-1 input-style" />
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Precio Acordado (CRC)</label>
                    <input type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="mt-1 input-style" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Estado</label>
                    <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as SaleStatus})} className="mt-1 input-style" required>
                        {saleStatuses.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Notas Adicionales</label>
                <textarea rows={3} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="mt-1 input-style" />
            </div>
            <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">Cancelar</button>
                <button type="submit" disabled={isSaving} className="btn-primary">{isSaving ? 'Guardando...' : (saleToEdit ? 'Guardar Cambios' : 'Crear Venta')}</button>
            </div>
        </form>
      </div>
    </div>
  );
}