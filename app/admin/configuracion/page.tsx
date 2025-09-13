"use client";

import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import AuthGate from '@/components/AuthGate';

type SiteSettings = {
  whatsappNumber: string;
  contactEmail: string;
  homepageHeroText: string;
};

export default function ConfiguracionAdminPage() {
  const [settings, setSettings] = useState<SiteSettings>({
    whatsappNumber: '',
    contactEmail: '',
    homepageHeroText: '',
  });
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      const docRef = doc(db, 'settings', 'global');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setSettings(docSnap.data() as SiteSettings);
      }
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccess('');
    try {
      const docRef = doc(db, 'settings', 'global');
      await setDoc(docRef, settings, { merge: true });
      setSuccess('¡Configuración guardada con éxito!');
    } catch (error) {
      console.error("Error saving settings:", error);
    }
    setIsSaving(false);
  };

  if (loading) return <p>Cargando configuración...</p>;

  return (
    <AuthGate>
      <div className="space-y-6 max-w-2xl">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-[#8B5E34]">Configuración del Sitio</h1>
          <p className="text-md text-[#6B625B] mt-1">
            Modifica datos clave que se usan en toda la página web.
          </p>
        </header>

        {success && <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md">{success}</div>}

        <form onSubmit={handleSave} className="card p-6 space-y-6">
          <div>
            <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700">Número de WhatsApp</label>
            <input
              id="whatsapp"
              value={settings.whatsappNumber}
              onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
              className="mt-1 input-style"
              placeholder="Ej: 50612345678"
            />
            <p className="text-xs text-gray-500 mt-1">Este número se usará en todos los botones de contacto.</p>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email de Contacto</label>
            <input
              id="email"
              type="email"
              value={settings.contactEmail}
              onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
              className="mt-1 input-style"
              placeholder="tu@email.com"
            />
          </div>
          
          <div>
            <label htmlFor="hero" className="block text-sm font-medium text-gray-700">Texto Principal (Página de Inicio)</label>
            <textarea
              id="hero"
              rows={3}
              value={settings.homepageHeroText}
              onChange={(e) => setSettings({ ...settings, homepageHeroText: e.target.value })}
              className="mt-1 input-style"
            />
          </div>

          <div className="text-right">
            <button type="submit" disabled={isSaving} className="btn-primary">
              {isSaving ? 'Guardando...' : 'Guardar Configuración'}
            </button>
          </div>
        </form>
      </div>
    </AuthGate>
  );
}