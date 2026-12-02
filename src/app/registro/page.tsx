'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/supabase';
import Image from 'next/image';

interface CareerOption {
  id: number;
  name: string;
}

interface SkillOption {
  id: number;
  name: string;
}

export default function EditarPerfilPage() {
  const router = useRouter();
  const { user, isLoading, updateProfile } = useAuth();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState('');
  const [careerId, setCareerId] = useState<number>(1);
  const [semester, setSemester] = useState<number>(1);
  const [graduationDate, setGraduationDate] = useState('');
  const [avatarPath, setAvatarPath] = useState('');
  const [cvPath, setCvPath] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [showProjectHistory, setShowProjectHistory] = useState(true);

  const [careers, setCareers] = useState<CareerOption[]>([]);
  const [availableSkills, setAvailableSkills] = useState<SkillOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function initForm() {
      const currentUser = user!;

      await Promise.resolve();
      if (!active) return;

      setFullName(currentUser.full_name ?? '');
      setCareerId(Number(currentUser.career_id ?? 1));
      setSemester(Number(currentUser.semester ?? 1));
      setShowProjectHistory(currentUser.show_project_history ?? true);
      setGraduationDate(
        currentUser.expected_graduation_date
          ? currentUser.expected_graduation_date.slice(0, 7)
          : ''
      );
      setAvatarPath(currentUser.profile_photo_storage_path ?? '');
      setCvPath(currentUser.cv_storage_path ?? '');

      try {
        const [careersRes, skillsRes, userSkillsRes] = await Promise.all([
          fetch('/api/careers'),
          fetch('/api/skills'),
          fetch(`/api/skills?user_id=${encodeURIComponent(currentUser.id)}`),
        ]);

        if (!active) return;

        if (careersRes.ok) {
          const data = await careersRes.json();
          const list = Array.isArray(data) ? data : (data?.data ?? []);
          setCareers(list);
        }

        if (skillsRes.ok) {
          const data = await skillsRes.json();
          const list = Array.isArray(data) ? data : (data?.data ?? []);
          setAvailableSkills(list);
        }

        if (userSkillsRes.ok) {
          const data = await userSkillsRes.json();
          const list = Array.isArray(data) ? data : (data?.data ?? []);
          if (Array.isArray(list)) {
            setSkills(
              list.map((s: Record<string, unknown>) => String(s.name ?? s))
            );
          }
        }
      } catch {
        // Mantiene inputs editables aunque falle catálogo
      }
    }

    void initForm();
    return () => {
      active = false;
    };
  }, [user]);

  function handleAddSkill(skillName: string) {
    const clean = skillName.trim();
    if (!clean) return;
    if (!skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSkills((prev) => [...prev, clean]);
    }
    setSkillInput('');
  }

  function handleRemoveSkill(skillName: string) {
    setSkills((prev) => prev.filter((s) => s !== skillName));
  }

  async function handleFileUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    bucket: 'avatars' | 'cvs'
  ) {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploadingFile(true);
    setErrorMsg(null);

    try {
      const ext =
        file.name.split('.').pop() || (bucket === 'cvs' ? 'pdf' : 'png');
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error } = await db.storage
        .from(bucket)
        .upload(path, file, { upsert: true });

      if (error) {
        setErrorMsg(
          `No se pudo subir el archivo a ${bucket}. Puedes pegar una URL directa.`
        );
        return;
      }

      const { data } = db.storage.from(bucket).getPublicUrl(path);
      if (bucket === 'avatars') {
        setAvatarPath(data.publicUrl);
      } else {
        setCvPath(data.publicUrl);
        localStorage.setItem(
          'synergylab_profile_cv',
          JSON.stringify({ nombre: file.name, url: data.publicUrl })
        );
      }
    } catch {
      setErrorMsg('Error al subir el archivo.');
    } finally {
      setUploadingFile(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    if (!fullName.trim()) {
      setErrorMsg('El nombre completo es obligatorio.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    const formattedGraduationDate = graduationDate.trim()
      ? graduationDate.trim().length === 7
        ? `${graduationDate.trim()}-01`
        : graduationDate.trim()
      : null;

    const cleanCv = cvPath.trim() || null;

    const result = await updateProfile({
      full_name: fullName.trim(),
      career_id: Number(careerId),
      semester: Number(semester),
      expected_graduation_date: formattedGraduationDate,
      profile_photo_storage_path: avatarPath.trim() || null,
      cv_storage_path: cleanCv,
      show_project_history: showProjectHistory,
    });

    setSaving(false);

    if (!result.ok) {
      setErrorMsg(result.error ?? 'No se pudieron guardar los cambios.');
      return;
    }

    if (cleanCv) {
      const fileName = cleanCv.split('/').pop() || 'CV_Perfil.pdf';
      localStorage.setItem(
        'synergylab_profile_cv',
        JSON.stringify({ nombre: fileName, url: cleanCv })
      );
    }

    router.push('/perfil');
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-indigo-300">
        Cargando editor de perfil...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center flex flex-col items-center gap-4">
        <h1 className="text-3xl font-['Lalezar'] uppercase tracking-wider text-amber-50">
          Inicia sesión para editar tu perfil
        </h1>
        <Button href="/login" variant="primary" size="md">
          Ir a Iniciar Sesión
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 pb-20 flex flex-col gap-8">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <span className="text-indigo-300 text-xs font-semibold uppercase tracking-widest">
            Configuración del Estudiante
          </span>
          <h1 className="text-3xl sm:text-4xl font-normal font-['Lalezar'] uppercase tracking-wider text-amber-50">
            Editar Perfil
          </h1>
        </div>

        <Button href="/perfil" variant="ghost" size="sm">
          ← Volver a Mi Perfil
        </Button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-500/15 border border-red-400/40 text-red-200 text-sm">
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="p-6 sm:p-10 bg-[#09064a] rounded-3xl border border-indigo-300/25 flex flex-col gap-8"
      >
        {/* FOTO / AVATAR */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pb-6 border-b border-indigo-300/15">
          <div className="w-20 h-20 rounded-2xl bg-[#130e66] border border-purple-500/50 overflow-hidden flex items-center justify-center shrink-0">
            {avatarPath ? (
              <Image
                src={avatarPath}
                alt="Vista previa avatar"
                width={80}
                height={80}
                unoptimized
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-['Lalezar'] text-2xl text-indigo-300">
                {fullName.slice(0, 2).toUpperCase() || 'SL'}
              </span>
            )}
          </div>

          <div className="flex-1 flex flex-col gap-2 w-full">
            <label
              htmlFor="avatarPath"
              className="text-amber-50 text-sm font-semibold"
            >
              Foto de perfil / Avatar
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="avatarPath"
                type="url"
                value={avatarPath}
                onChange={(e) => setAvatarPath(e.target.value)}
                placeholder="https://... URL de imagen o sube un archivo"
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#130e66] border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500"
              />
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'avatars')}
                disabled={uploadingFile}
                className="hidden"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={uploadingFile}
                onClick={() => avatarInputRef.current?.click()}
              >
                {uploadingFile ? 'Subiendo...' : 'Subir imagen'}
              </Button>
            </div>
          </div>
        </div>

        {/* DATOS PERSONALES Y ACADÉMICOS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="fullName"
              className="text-amber-50 text-sm font-semibold"
            >
              Nombre completo
            </label>
            <input
              id="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[#130e66] border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="careerId"
              className="text-amber-50 text-sm font-semibold"
            >
              Carrera
            </label>
            <select
              id="careerId"
              value={careerId}
              onChange={(e) => setCareerId(Number(e.target.value))}
              className="px-4 py-2.5 rounded-xl bg-[#130e66] border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500"
            >
              {careers.length > 0 ? (
                careers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))
              ) : (
                <option value={careerId}>Carrera #{careerId}</option>
              )}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="semester"
              className="text-amber-50 text-sm font-semibold"
            >
              Semestre actual
            </label>
            <input
              id="semester"
              type="number"
              min={1}
              max={14}
              required
              value={semester}
              onChange={(e) => setSemester(Number(e.target.value))}
              className="px-4 py-2.5 rounded-xl bg-[#130e66] border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="graduationDate"
              className="text-amber-50 text-sm font-semibold"
            >
              Fecha aproximada de graduación
            </label>
            <input
              id="graduationDate"
              type="month"
              value={graduationDate}
              onChange={(e) => setGraduationDate(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[#130e66] border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {/* SKILLS */}
        <div id="skills" className="flex flex-col gap-3">
          <label
            htmlFor="skillInput"
            className="text-amber-50 text-sm font-semibold"
          >
            Skills y tecnologías
          </label>

          <div className="flex gap-2">
            <input
              id="skillInput"
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill(skillInput);
                }
              }}
              placeholder="Ej. React, Python, Figma, Análisis de Datos..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#130e66] border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => handleAddSkill(skillInput)}
            >
              Agregar
            </Button>
          </div>

          {availableSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {availableSkills.slice(0, 12).map((sk) => (
                <Button
                  key={sk.id}
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleAddSkill(sk.name)}
                >
                  + {sk.name}
                </Button>
              ))}
            </div>
          )}

          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 rounded-xl bg-purple-600/25 border border-purple-400/40 text-amber-50 text-xs flex items-center gap-2"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    aria-label={`Quitar ${skill}`}
                    className="text-indigo-300 hover:text-red-300 font-bold"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* CURRÍCULUM VITAE (CV) */}
        <div
          id="cv"
          className="p-5 rounded-2xl bg-[#130e66] border border-indigo-300/25 flex flex-col gap-3"
        >
          <label
            htmlFor="cvPath"
            className="text-amber-50 text-sm font-semibold"
          >
            Currículum Vitae (PDF o enlace compartido)
          </label>
          <p className="text-amber-50/70 text-xs">
            Este CV se seleccionará automáticamente cuando te postules a
            vacantes.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="cvPath"
              type="url"
              value={cvPath}
              onChange={(e) => setCvPath(e.target.value)}
              placeholder="https://drive.google.com/... o sube tu PDF"
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#09064a] border border-indigo-300/25 text-amber-50 text-sm focus:outline-none focus:border-purple-500"
            />
            <input
              ref={cvInputRef}
              type="file"
              accept="application/pdf"
              onChange={(e) => handleFileUpload(e, 'cvs')}
              disabled={uploadingFile}
              className="hidden"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={uploadingFile}
              onClick={() => cvInputRef.current?.click()}
            >
              {uploadingFile ? 'Subiendo PDF...' : 'Subir archivo PDF'}
            </Button>
          </div>
        </div>

        {/* PRIVACIDAD */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={showProjectHistory}
            onChange={(e) => setShowProjectHistory(e.target.checked)}
            className="w-4 h-4 accent-purple-600"
          />
          <span className="text-amber-50/85 text-sm">
            Hacer público mi historial de proyectos en mi perfil
          </span>
        </label>

        {/* BOTONES DE GUARDADO */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-indigo-300/15">
          <Button href="/perfil" variant="ghost" size="md">
            Cancelar
          </Button>
          <Button type="submit" variant="primary" size="md" disabled={saving}>
            {saving ? 'Guardando cambios...' : 'Guardar Perfil'}
          </Button>
        </div>
      </form>
    </div>
  );
}