"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import Link from "next/link";
import { Pig, PigStatus } from "@/lib/types/pig";
import { useAdminGate } from "@/hooks/useAdmins";
import AuthGate from "@/components/AuthGate";
// CORRECCIÓN DEFINITIVA: La ruta ahora apunta al archivo correcto 'pig.ts' (singular)
import { deletePigById } from "@/lib/firebase/pigs"; 

// Componente de insignia de estado a prueba de errores
const StatusBadge = ({ status }: { status?: PigStatus }) => {
    const statusStyles: { [key in PigStatus]: string } = {
        disponible: 'bg-green-100 text-green-800',
        reservado: 'bg-yellow-100 text-yellow-800',
        vendido: 'bg-indigo-100 text-indigo-800',
    };
    const text = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Desconocido';
    const style = status ? statusStyles[status] : 'bg-gray-200 text-gray-800';
    return (
        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${style}`}>
            {text}
        </span>
    );
};

export default function AdminPigsPage() {
    const { loading: authLoading, allowed } = useAdminGate();
    const [pigs, setPigs] = useState<Pig[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        if (!authLoading && !allowed) { router.push("/"); return; }
        if (allowed) {
            const unsub = onSnapshot(collection(db, "pigs"), (snapshot) => {
                const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Pig));
                setPigs(docs);
                setLoading(false);
            });
            return () => unsub();
        }
    }, [authLoading, allowed, router]);

    const toggleVisibility = async (pig: Pig) => {
        const newVisibility = pig.visibility === 'public' ? 'private' : 'public';
        await updateDoc(doc(db, "pigs", pig.id!), { visibility: newVisibility });
    };

    const handleDelete = async (pigId: string) => {
        if (window.confirm("¿Estás seguro de que quieres eliminar este cerdito? Esta acción es irreversible.")) {
            try {
                await deletePigById(pigId);
            } catch (error) {
                console.error("Error al eliminar el cerdito:", error);
                alert("No se pudo eliminar el cerdito.");
            }
        }
    };

    if (loading || authLoading) return <p className="p-8">Cargando cerditos...</p>;

    return (
        <AuthGate>
            <div className="space-y-6">
                <header className="flex items-center justify-between">
                    <div><h1 className="text-3xl font-bold tracking-tight text-[#8B5E34]">Gestión de Cerditos</h1></div>
                    <Link href="/admin/pigs/new" className="btn-primary">+ Nuevo Cerdito</Link>
                </header>
                <div className="card p-0 overflow-hidden">
                    <table className="min-w-full text-sm">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Nombre</th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Estado</th>
                                <th className="px-4 py-3 text-left font-semibold text-gray-600">Visibilidad</th>
                                <th className="px-4 py-3 text-right font-semibold text-gray-600">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {pigs.map((pig) => (
                                <tr key={pig.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-800">{pig.name}</td>
                                    <td className="px-4 py-3"><StatusBadge status={pig.status} /></td>
                                    <td className="px-4 py-3">
                                        <button onClick={() => toggleVisibility(pig)} className={`text-xs font-bold py-1 px-2 rounded-full ${pig.visibility === 'public' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'}`}>
                                            {pig.visibility === 'public' ? 'PÚBLICO' : 'PRIVADO'}
                                        </button>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center justify-end gap-4">
                                            <Link href={`/admin/pigs/edit/${pig.id}`} className="font-medium text-pink-600 hover:text-pink-800 transition">Editar</Link>
                                            <button onClick={() => handleDelete(pig.id!)} className="text-red-500 hover:text-red-700" title="Eliminar Cerdito">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthGate>
    );
}