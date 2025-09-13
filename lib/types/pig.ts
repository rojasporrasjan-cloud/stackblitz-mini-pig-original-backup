import { Timestamp } from "firebase/firestore";
// ... (otras funciones como createPig, listPigsPublic, etc.)

import { doc, deleteDoc } from "firebase/firestore";
import { db } from "./client";

// ...

// Eliminar
export async function deletePigById(id: string) {
  if (!id) return;
  const ref = doc(db, "pigs", id);
  await deleteDoc(ref);
}

export type PigStatus = 'disponible' | 'reservado' | 'vendido';

export type Pig = {
  id?: string;
  name: string;
  ageMonths: number;
  priceCRC: number;
  description?: string;
  status: PigStatus;
  visibility: 'public' | 'private';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
};