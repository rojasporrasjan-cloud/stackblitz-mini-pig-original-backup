import { db } from './client';
import { collection, addDoc, doc, updateDoc, Timestamp, writeBatch, getDoc, deleteDoc } from 'firebase/firestore';
import { Sale, SaleStatus } from '../types/sale';
import { PigStatus } from '../types/pig';

const salesCollection = collection(db, 'sales');

// Mapea el estado de una venta al estado del cerdito correspondiente
const mapSaleStatusToPigStatus = (status: SaleStatus): PigStatus | null => {
  if (status === 'reservado') return 'reservado';
  if (status === 'pagado' || status === 'entregado') return 'vendido';
  if (status === 'consulta' || status === 'cancelado') return 'disponible';
  return null;
};

/**
 * Crea un nuevo registro de venta y actualiza el estado del cerdito.
 * No modifica la visibilidad del cerdito.
 */
export async function addSale(saleData: Omit<Sale, 'id'>) {
  const batch = writeBatch(db);
  const newSaleRef = doc(salesCollection);
  batch.set(newSaleRef, { ...saleData, createdAt: Timestamp.now() });

  const newPigStatus = mapSaleStatusToPigStatus(saleData.status);
  if (newPigStatus) {
    const pigRef = doc(db, 'pigs', saleData.pigId);
    batch.update(pigRef, { status: newPigStatus });
  }

  await batch.commit();
  return newSaleRef.id;
}

/**
 * Actualiza una venta y sincroniza el estado del cerdito.
 * No modifica la visibilidad.
 */
export async function updateSale(saleId: string, updates: Partial<Sale>) {
  const batch = writeBatch(db);
  const saleRef = doc(db, 'sales', saleId);

  const saleSnap = await getDoc(saleRef);
  if (!saleSnap.exists()) throw new Error("Venta no encontrada");
  const currentSaleData = saleSnap.data() as Sale;
  
  batch.update(saleRef, updates);

  if (updates.status) {
    const newPigStatus = mapSaleStatusToPigStatus(updates.status);
    if (newPigStatus) {
      const pigRef = doc(db, 'pigs', currentSaleData.pigId);
      batch.update(pigRef, { status: newPigStatus });
    }
  }

  await batch.commit();
}

/**
 * Elimina permanentemente una venta y revierte el estado del cerdito a "disponible".
 * Solo debe ser accesible para el rol "owner".
 */
export async function deleteSale(saleId: string) {
  const batch = writeBatch(db);
  const saleRef = doc(db, 'sales', saleId);

  const saleSnap = await getDoc(saleRef);
  if (!saleSnap.exists()) throw new Error("Venta no encontrada para eliminar");
  const saleData = saleSnap.data() as Sale;

  // 1. Poner el cerdito como "disponible" nuevamente
  const pigRef = doc(db, 'pigs', saleData.pigId);
  batch.update(pigRef, { status: 'disponible' });

  // 2. Eliminar el documento de la venta
  batch.delete(saleRef);

  await batch.commit();
}