"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import BackButton from "@/components/BackButton";
import AuthGate from "@/components/AuthGate";
import { Pig, PigStatus } from "@/lib/types/pig";

export default function EditPigPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState<Partial<Pig>>({
    images: [] // Inicializar images como un array vacío
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPig = async () => {
      if (!id) return;
      const snap = await getDoc(doc(db, "pigs", id));
      if (!snap.exists()) {
        router.push("/admin/pigs");
        return;
      }
      const data = snap.data();
      // Mapeamos las URLs de las imágenes a un formato que el formulario pueda usar
      const existingImages = (data.images || []).map((url: string) => ({ url }));
      setForm({ id: snap.id, ...data, images: existingImages });
      setLoading(false);
    };
    fetchPig();
  }, [id, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumber = name === 'priceCRC' || name === 'ageMonths';
    setForm(prev => ({ ...prev, [name]: isNumber ? Number(value) : value }));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const previews = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setForm((prev) => ({
      ...prev,
      images: [...(prev.images || []), ...previews],
    }));
  };

  const removeImage = (indexToRemove: number) => {
    setForm(prev => ({
        ...prev,
        images: (prev.images || []).filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const pigRef = doc(db, "pigs", id);
      
      // En una app real, aquí subirías los nuevos archivos a Storage
      // y combinarías las URLs nuevas con las existentes.
      const imageUrls = (form.images || []).map(img => img.url);

      await updateDoc(pigRef, {
        name: form.name,
        priceCRC: form.priceCRC,
        ageMonths: form.ageMonths,
        sex: form.sex,
        description: form.description,
        status: form.status,
        visibility: form.visibility,
        images: imageUrls,
        updatedAt: serverTimestamp(),
      });
      router.push("/admin/pigs");
    } catch (err) {
      console.error("Error al actualizar cerdito:", err);
      setError("No se pudo guardar los cambios.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <p className="p-8">Cargando datos del cerdito...</p>;

  return (
    <AuthGate>
      <div className="max-w-2xl mx-auto">
        <div className="mb-4"><BackButton href="/admin/pigs" label="← Volver a Cerditos" /></div>
        <header className="mb-4"><h1 className="text-3xl font-extrabold tracking-tight text-[#8B5E34]">Editar Cerdito 🐷</h1></header>
        {error && <p className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">{error}</p>}
        <form onSubmit={handleSubmit} className="card p-6 space-y-6">
          <div><label className="block text-sm font-medium text-gray-700">Nombre</label><input type="text" name="name" value={form.name || ''} onChange={handleChange} className="mt-1 input-style" required /></div>
          <div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700">Precio (₡)</label><input type="number" name="priceCRC" value={form.priceCRC || 0} onChange={handleChange} className="mt-1 input-style" required /></div><div><label className="block text-sm font-medium text-gray-700">Edad (meses)</label><input type="number" name="ageMonths" value={form.ageMonths || 0} onChange={handleChange} className="mt-1 input-style" required /></div></div>
          <div><label className="block text-sm font-medium text-gray-700">Sexo</label><select name="sex" value={form.sex || ''} onChange={handleChange} className="mt-1 input-style" required><option value="">Seleccionar...</option><option value="hembra">Hembra</option><option value="macho">Macho</option></select></div>
          <div><label className="block text-sm font-medium text-gray-700">Descripción</label><textarea name="description" value={form.description || ''} onChange={handleChange} className="mt-1 input-style" rows={4} /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Imágenes</label><button type="button" onClick={() => fileInputRef.current?.click()} className="btn-primary mb-4">📁 Añadir imágenes</button><input type="file" accept="image/*" multiple ref={fileInputRef} onChange={handleImageSelect} className="hidden" /><div className="grid grid-cols-2 sm:grid-cols-3 gap-4">{form.images?.map((img, index) => (<div key={index} className="relative group"><img src={img.url} alt={`Preview ${index + 1}`} className="w-full aspect-[4/3] object-cover rounded border" /><button type="button" onClick={() => removeImage(index)} className="absolute top-1 right-1 bg-white/80 text-red-600 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition">Quitar</button></div>))}</div></div>
          <div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700">Estado</label><select name="status" value={form.status} onChange={handleChange} className="mt-1 input-style bg-gray-100" disabled><option value="disponible">Disponible</option><option value="reservado">Reservado</option><option value="vendido">Vendido</option></select><p className="text-xs text-gray-500 mt-1">El estado cambia desde Ventas.</p></div><div><label className="block text-sm font-medium text-gray-700">Visibilidad</label><select name="visibility" value={form.visibility} onChange={handleChange} className="mt-1 input-style"><option value="public">Público</option><option value="private">Privado</option></select></div></div>
          <div className="text-right"><button type="submit" disabled={isSaving} className="btn-primary">{isSaving ? 'Guardando...' : 'Guardar Cambios'}</button></div>
        </form>
      </div>
    </AuthGate>
  );
}