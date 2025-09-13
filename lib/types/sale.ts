import { Timestamp } from "firebase/firestore";

export const saleStatuses = ['consulta', 'reservado', 'pagado', 'entregado', 'cancelado'] as const;
export type SaleStatus = typeof saleStatuses[number];

export type Sale = {
  id?: string;
  pigId: string;
  pigName: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  saleDate: Timestamp;
  price: number;
  status: SaleStatus;
  notes?: string;
  createdAt?: Timestamp;
};