"use client";

import { useCallback, useEffect, useState } from "react";
import { collection, getDocs, query, where, orderBy, limit, startAfter, DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import PigCard from "@/components/PigCard";
import { Pig } from "@/lib/types/pig";

const PAGE_SIZE = 9;

export default function AdopcionesPage() {
    const [pigs, setPigs] = useState<Pig[]>([]);
    const [loading, setLoading] = useState(true);
    // ... (El resto del código de la página de adopciones es el mismo)
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPigs = useCallback(async (lastVisible: QueryDocumentSnapshot<DocumentData> | null = null) => {
    if (!lastVisible) setLoading(true);
    setError(null);
    try {
      let q = query(
        collection(db, "pigs"),
        where("visibility", "==", "public"),
        orderBy("createdAt", "desc"),
        limit(PAGE_SIZE)
      );
      if (lastVisible) {
        q = query(q, startAfter(lastVisible));
      }
      const snap = await getDocs(q);
      const newPigs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Pig));
      setPigs(prev => lastVisible ? [...prev, ...newPigs] : newPigs);
      setLastDoc(snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null);
      setHasMore(snap.docs.length === PAGE_SIZE);
    } catch (e: any) {
      console.error("Error fetching pigs:", e);
      setError("No se pudieron cargar los cerditos. Revisa tus reglas de Firestore.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPigs();
  }, [fetchPigs]);
  
  // ... (el resto de la página se mantiene igual)


  const loadMore = () => {
    if (hasMore && !loading) {
      fetchPigs(lastDoc);
    }
  };

  if (loading && pigs.length === 0) {
    return <div className="text-center py-20">Cargando cerditos...</div>;
  }
  
  if (error) {
    return <div className="text-center py-20 text-red-500">{error}</div>
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Adopciones</h1>
        <p className="text-[var(--muted,#6B625B)] mt-1">
          Conoce a nuestros mini pigs. ¡Encuentra a tu nuevo mejor amigo!
        </p>
      </header>

      {pigs.length > 0 ? (
        <>
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {pigs.map((pig) => (
              <PigCard key={pig.id} pig={pig} />
            ))}
          </div>
          {hasMore && (
            <div className="mt-8 flex justify-center">
              <button onClick={loadMore} disabled={loading} className="btn-primary">
                {loading ? 'Cargando...' : 'Cargar más'}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20">
          <p className="text-lg font-semibold text-gray-700">¡Oh, no!</p>
          <p className="text-gray-500">Parece que no hay cerditos públicos en este momento.</p>
          <p className="text-sm text-gray-500 mt-2">Asegúrate de haber creado cerditos y que su visibilidad sea "Público" en el panel de control.</p>
        </div>
      )}
    </main>
  );
}