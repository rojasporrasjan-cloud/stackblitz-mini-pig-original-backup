"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import BackButton from "@/components/BackButton";
import AuthGate from "@/components/AuthGate";
import { PigStatus } from "@/lib/types/pig";

export default function NewPigPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    priceCRC: 0,
    ageMonths: 2,
    sex: "", // <-- CAMPO DE SEXO AÑADIDO
    description: "",
    status: 'disponible' as PigStatus,
    visibility: 'public' as 'public' | 'private',
    images: [] as any[],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumber = name === 'priceCRC' || name === 'ageMonths';
    setForm(prev => ({ ...prev, [name]: isNumber ? Number(value) : value }));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const previews = files.map((file) => ({ file, url: URL.createObjectURL(file) }));
    setForm((prev) => ({ ...prev, images: [...prev.images, ...previews] }));
  };

  const removeImage = (index: number) => {
    setForm(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.sex) {
      setError("Por favor, selecciona si el cerdito es macho o hembra.");
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      const imageUrls = form.images.map(img => img.url);
      await addDoc(collection(db, "pigs"), {
        ...form,
        images: imageUrls,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      router.push("/admin/pigs");
    } catch (err: any) {
      setError("Hubo un error al guardar. Revisa tus reglas de seguridad.");
      setIsSaving(false);
    }
  };

  return (
    <AuthGate>
      <div className="max-w-2xl mx-auto">
        <div className="mb-4"><BackButton href="/admin/pigs" label="← Volver a Cerditos" /></div>
        <header className="mb-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#8B5E34]">Nuevo Cerdito 🐷</h1>
        </header>
        {error && <p className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">{error}</p>}
        <form onSubmit={handleSubmit} className="card p-6 space-y-6">
          <div><label className="block text-sm font-medium text-gray-700">Nombre</label><input type="text" name="name" value={form.name} onChange={handleChange} className="mt-1 input-style" required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700">Precio (₡)</label><input type="number" name="priceCRC" value={form.priceCRC} onChange={handleChange} className="mt-1 input-style" required /></div>
            <div><label className="block text-sm font-medium text-gray-700">Edad (meses)</label><input type="number" name="ageMonths" value={form.ageMonths} onChange={handleChange} className="mt-1 input-style" required /></div>
          </div>
          {/* CAMPO DE SEXO RESTAURADO */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Sexo</label>
            <select name="sex" value={form.sex} onChange={handleChange} className="mt-1 input-style" required>
              <option value="">Seleccionar...</option>
              <option value="hembra">Hembra</option>
              <option value="macho">Macho</option>
            </select>
          </div>
          <div><label className="block text-sm font-medium text-gray-700">Descripción</label><textarea name="description" value={form.description} onChange={handleChange} className="mt-1 input-style" rows={4} /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Imágenes</label><button type="button" onClick={() => fileInputRef.current?.click()} className="btn-primary mb-4">📁 Elegir imágenes</button><input type="file" accept="image/*" multiple ref={fileInputRef} onChange={handleImageSelect} className="hidden" /><div className="grid grid-cols-2 sm:grid-cols-3 gap-4">{form.images.map((img, index) => (<div key={index} className="relative group"><img src={img.url} alt={`Preview ${index + 1}`} className="w-full aspect-[4/3] object-cover rounded border" /><button type="button" onClick={() => removeImage(index)} className="absolute top-1 right-1 bg-white/80 text-red-600 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition">Quitar</button></div>))}</div></div>
          <div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700">Estado Inicial</label><select name="status" value={form.status} className="mt-1 input-style bg-gray-100" disabled><option value="disponible">Disponible</option></select></div><div><label className="block text-sm font-medium text-gray-700">Visibilidad</label><select name="visibility" value={form.visibility} onChange={handleChange} className="mt-1 input-style"><option value="public">Público</option><option value="private">Privado</option></select></div></div>
          <div className="text-right"><button type="submit" disabled={isSaving} className="btn-primary">{isSaving ? 'Guardando...' : 'Guardar Cerdito'}</button></div>
        </form>
      </div>
    </AuthGate>
  );
}