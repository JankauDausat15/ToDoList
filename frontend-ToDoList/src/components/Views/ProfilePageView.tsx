/**
 * ============================================================================
 * HALAMAN PROFIL PENGGUNA (MY PROFILE VIEW)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Views/ProfilePageView.tsx
 * Fungsi Utama:
 * Menampilkan biodata lengkap akun yang sedang aktif login:
 * - Kartu 1: Upload / Ubah Foto Profil (Avatar) & Tombol Edit cepat
 * - Kartu 2: Personal Information (Nama Depan, Nama Belakang, Email, Telepon, Alamat)
 * - Kartu 3: Professional Information (Sekolah/Instansi, Jurusan/Peran, Website)
 * - Kartu 4: Tombol Keluar Akun (Logout) di paling bawah
 * ============================================================================
 */
import React, { useState, useRef, useEffect } from 'react'
import { Edit2, Check, Camera, LogOut, KeyRound, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react'
import type { AppTheme } from '../../types'
import { CURRENT_USER } from '../../data/mockData'
import { changeAccountPassword } from '../../services/authService'

interface ProfilePageViewProps {
  theme?: AppTheme
  onUpdateProfile?: (data: { firstName: string; lastName: string; email: string; avatarUrl?: string }) => void
  onPasswordChanged?: (message: string) => void
  onLogout?: () => void
  userId?: string
  userName?: string
  userEmail?: string
  isNewUser?: boolean
}

export const ProfilePageView: React.FC<ProfilePageViewProps> = ({
  theme = 'light',
  onUpdateProfile,
  onPasswordChanged,
  onLogout,
  userId = 'user-isat',
  userName = 'Muhammad Jankau Dausat Al Amin',
  userEmail = 'Isatdausat@gmail.com',
  isNewUser = false,
}) => {
  const isDark = theme === 'dark'

  // Derive initial values based on user status
  const nameParts = (userName || '').trim().split(' ')
  const initialFirst = isNewUser ? (nameParts[0] || 'User') : 'Muhammad Jankau'
  const initialLast = isNewUser ? (nameParts.slice(1).join(' ') || '') : 'Dausat Al Amin'
  const initialEmail = userEmail || (isNewUser ? `${(nameParts[0] || 'user').toLowerCase()}@workspace.io` : 'Isatdausat@gmail.com')

  // Editable fields state
  const [firstName, setFirstName] = useState(initialFirst)
  const [lastName, setLastName] = useState(initialLast)
  const [email, setEmail] = useState(initialEmail)
  const [phone, setPhone] = useState(isNewUser ? '' : '+62 812-3456-7890')
  const [address, setAddress] = useState(isNewUser ? '' : 'Jalan Pendidikan No. 45')
  const [company, setCompany] = useState(isNewUser ? 'Personal Workspace' : 'Industri Mitra PKL & Sekolah Kejuruan')
  const [jobTitle, setJobTitle] = useState(isNewUser ? 'Workspace Owner' : 'Siswa Kejuruan / Calon Ahli TI (PSAJ, PKL, UKK)')
  const [website, setWebsite] = useState(isNewUser ? '' : 'https://isat-portfolio.dev')
  const [avatarUrl, setAvatarUrl] = useState(isNewUser ? '' : CURRENT_USER.avatarUrl)

  // Keep in sync when user logs in with new account
  useEffect(() => {
    if (isNewUser) {
      const parts = (userName || '').trim().split(' ')
      setFirstName(parts[0] || 'User')
      setLastName(parts.slice(1).join(' ') || '')
      setEmail(userEmail || '')
      setPhone('')
      setAddress('')
      setCompany('Personal Workspace')
      setJobTitle('Workspace Owner')
      setWebsite('')
      setAvatarUrl('')
    } else {
      setFirstName('Muhammad Jankau')
      setLastName('Dausat Al Amin')
      setEmail('Isatdausat@gmail.com')
      setPhone('+62 812-3456-7890')
      setAddress('Jalan Pendidikan No. 45')
      setCompany('Industri Mitra PKL & Sekolah Kejuruan')
      setJobTitle('Siswa Kejuruan / Calon Ahli TI (PSAJ, PKL, UKK)')
      setWebsite('https://isat-portfolio.dev')
      setAvatarUrl(CURRENT_USER.avatarUrl)
    }
  }, [userName, userEmail, isNewUser])

  const [isEditingPersonal, setIsEditingPersonal] = useState(false)
  const [isEditingProfessional, setIsEditingProfessional] = useState(false)
  const [isSavedNotice, setIsSavedNotice] = useState(false)

  // State Kartu Ganti Password (tersinkron ke database MySQL)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswordFields, setShowPasswordFields] = useState<Record<'current' | 'new' | 'confirm', boolean>>({
    current: false,
    new: false,
    confirm: false,
  })
  const [isSavingPassword, setIsSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const resetPasswordForm = () => {
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setShowPasswordFields({ current: false, new: false, confirm: false })
  }

  // KATA KUNCI: FUNGSI SUBMIT GANTI PASSWORD - Validasi input & kirim perubahan password ke MySQL via Backend Express
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSavingPassword) return

    setPasswordError(null)
    setPasswordSuccess(null)
    setIsSavingPassword(true)

    const result = await changeAccountPassword({
      userId,
      email: userEmail || email,
      currentPassword,
      newPassword,
      confirmPassword,
    })

    setIsSavingPassword(false)

    if (!result.success) {
      setPasswordError(result.message)
      return
    }

    resetPasswordForm()
    setIsChangingPassword(false)
    setPasswordSuccess(result.message)
    onPasswordChanged?.(result.message)
    setTimeout(() => setPasswordSuccess(null), 5000)
  }

  const triggerSaveNotice = () => {
    setIsSavedNotice(true)
    if (onUpdateProfile) {
      onUpdateProfile({ firstName, lastName, email, avatarUrl })
    }
    setTimeout(() => setIsSavedNotice(false), 2500)
  }

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result as string
        if (result) {
          setAvatarUrl(result)
          if (onUpdateProfile) {
            onUpdateProfile({ firstName, lastName, email, avatarUrl: result })
          }
          triggerSaveNotice()
        }
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div
      className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-8 select-none transition-colors ${
        isDark ? 'bg-[#151518] text-white' : 'bg-[#FAFAFA] text-gray-900'
      }`}
    >
      <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
        {/* Page Title */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-100 dark:border-white/5">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            My Profile
          </h2>
          {isSavedNotice && (
            <span className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5 animate-in fade-in">
              <Check size={14} /> Profile updated successfully!
            </span>
          )}
        </div>

        {/* Card 1: User Avatar & Basic Info */}
        <div
          className={`rounded-2xl p-4 sm:p-6 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 ${
            isDark
              ? 'bg-[#18181B] border-white/10 shadow-sm'
              : 'bg-white border-gray-100 shadow-sm'
          }`}
        >
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            {/* Avatar with circular frame */}
            <div className="relative group shrink-0">
              {/* KATA KUNCI: INPUT FOTO PROFIL - Input upload file foto profil baru */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarFileChange}
                accept="image/*"
                className="hidden"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-16 h-16 rounded-full overflow-hidden bg-zinc-100 dark:bg-white/10 p-0.5 ring-2 ring-gray-100 dark:ring-white/10 cursor-pointer flex items-center justify-center"
                title="Klik untuk ubah foto profil"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={firstName}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full rounded-full flex items-center justify-center font-bold text-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 select-none">
                    {(firstName.charAt(0) || 'U').toUpperCase()}
                  </div>
                )}
              </div>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                title="Unggah Foto Profil"
              >
                <Camera size={16} className="text-white" />
              </div>
            </div>

            {/* Name, email, address */}
            <div className="min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white leading-snug truncate">
                {firstName} {lastName}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5 truncate">{email || 'user@workspace.io'}</p>
              <p className="text-xs text-gray-400 mt-0.5 truncate">{address || 'Indonesia'}</p>
            </div>
          </div>

          {/* KATA KUNCI: BUTTON EDIT PROFIL KARTU - Tombol Edit di kartu avatar atas */}
          <button
            type="button"
            onClick={() => setIsEditingPersonal((prev) => !prev)}
            className={`self-start sm:self-auto shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
              isDark
                ? 'border-white/10 text-gray-300 hover:text-white hover:bg-white/5'
                : 'border-gray-200 text-gray-700 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <span>Edit</span>
            <Edit2 size={12} />
          </button>
        </div>

        {/* Kartu 2: Informasi Pribadi (Personal Information) */}
        <div
          className={`rounded-2xl p-4 sm:p-6 border transition-all space-y-5 ${
            isDark
              ? 'bg-[#18181B] border-white/10 shadow-sm'
              : 'bg-white border-gray-100 shadow-sm'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-base font-bold text-gray-900 dark:text-white">
              Personal Information
            </h4>
            {/* KATA KUNCI: BUTTON EDIT SAVE PERSONAL - Tombol Edit / Save untuk mengubah & simpan biodata pribadi */}
            <button
              type="button"
              onClick={() => {
                if (isEditingPersonal) triggerSaveNotice()
                setIsEditingPersonal((prev) => !prev)
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                isEditingPersonal
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 border-transparent'
                  : isDark
                  ? 'border-white/10 text-gray-300 hover:text-white hover:bg-white/5'
                  : 'border-gray-200 text-gray-700 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span>{isEditingPersonal ? 'Save' : 'Edit'}</span>
              {isEditingPersonal ? <Check size={12} /> : <Edit2 size={12} />}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* First Name */}
            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-1.5">
                First Name
              </label>
              {/* KATA KUNCI: INPUT PROFIL NAMA DEPAN - Kolom edit First Name pengguna */}
              <input
                type="text"
                disabled={!isEditingPersonal}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Nama Depan"
                className={`w-full rounded-xl px-3.5 py-2.5 text-sm transition-all focus:outline-hidden ${
                  isEditingPersonal
                    ? 'bg-[#F9FAFB] dark:bg-white/5 border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white focus:border-gray-900'
                    : 'bg-transparent border border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-200'
                }`}
              />
            </div>

            {/* Last Name */}
            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-1.5">
                Last Name
              </label>
              {/* KATA KUNCI: INPUT PROFIL NAMA BELAKANG - Kolom edit Last Name pengguna */}
              <input
                type="text"
                disabled={!isEditingPersonal}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Nama Belakang"
                className={`w-full rounded-xl px-3.5 py-2.5 text-sm transition-all focus:outline-hidden ${
                  isEditingPersonal
                    ? 'bg-[#F9FAFB] dark:bg-white/5 border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white focus:border-gray-900'
                    : 'bg-transparent border border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-200'
                }`}
              />
            </div>

            {/* Email Address */}
            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-1.5">
                Email Address
              </label>
              {/* KATA KUNCI: INPUT PROFIL EMAIL - Kolom edit alamat email */}
              <input
                type="email"
                disabled={!isEditingPersonal}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@example.com"
                className={`w-full rounded-xl px-3.5 py-2.5 text-sm transition-all focus:outline-hidden ${
                  isEditingPersonal
                    ? 'bg-[#F9FAFB] dark:bg-white/5 border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white focus:border-gray-900'
                    : 'bg-transparent border border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-200'
                }`}
              />
            </div>

            {/* Phone Number */}
            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-1.5">
                Phone Number
              </label>
              {/* KATA KUNCI: INPUT PROFIL TELEPON - Kolom edit nomor HP */}
              <input
                type="tel"
                disabled={!isEditingPersonal}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+62 8xx-xxxx-xxxx"
                className={`w-full rounded-xl px-3.5 py-2.5 text-sm transition-all focus:outline-hidden ${
                  isEditingPersonal
                    ? 'bg-[#F9FAFB] dark:bg-white/5 border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white focus:border-gray-900'
                    : 'bg-transparent border border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-200'
                }`}
              />
            </div>

            {/* Address */}
            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-1.5">
                Street Address
              </label>
              {/* KATA KUNCI: INPUT PROFIL ALAMAT - Kolom edit alamat rumah */}
              <input
                type="text"
                disabled={!isEditingPersonal}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Alamat domisili Anda"
                className={`w-full rounded-xl px-3.5 py-2.5 text-sm transition-all focus:outline-hidden ${
                  isEditingPersonal
                    ? 'bg-[#F9FAFB] dark:bg-white/5 border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white focus:border-gray-900'
                    : 'bg-transparent border border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-200'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Professional Information */}
        <div
          className={`rounded-2xl p-4 sm:p-6 border transition-all space-y-5 ${
            isDark
              ? 'bg-[#18181B] border-white/10 shadow-sm'
              : 'bg-white border-gray-100 shadow-sm'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-base font-bold text-gray-900 dark:text-white">
              Professional Information
            </h4>
            {/* KATA KUNCI: BUTTON EDIT SAVE PROFESSIONAL - Tombol Edit / Save informasi perusahaan & jabatan */}
            <button
              type="button"
              onClick={() => {
                if (isEditingProfessional) triggerSaveNotice()
                setIsEditingProfessional((prev) => !prev)
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                isEditingProfessional
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 border-transparent'
                  : isDark
                  ? 'border-white/10 text-gray-300 hover:text-white hover:bg-white/5'
                  : 'border-gray-200 text-gray-700 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span>{isEditingProfessional ? 'Save' : 'Edit'}</span>
              {isEditingProfessional ? <Check size={12} /> : <Edit2 size={12} />}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Company */}
            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-1.5">
                Company
              </label>
              {/* KATA KUNCI: INPUT PROFIL PERUSAHAAN - Kolom edit nama perusahaan/sekolah */}
              <input
                type="text"
                disabled={!isEditingProfessional}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className={`w-full rounded-xl px-3.5 py-2.5 text-sm transition-all focus:outline-hidden ${
                  isEditingProfessional
                    ? 'bg-[#F9FAFB] dark:bg-white/5 border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white focus:border-gray-900'
                    : 'bg-transparent border border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-200'
                }`}
              />
            </div>

            {/* Job Title */}
            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-1.5">
                Job Title
              </label>
              {/* KATA KUNCI: INPUT PROFIL JABATAN - Kolom edit posisi/kelas */}
              <input
                type="text"
                disabled={!isEditingProfessional}
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className={`w-full rounded-xl px-3.5 py-2.5 text-sm transition-all focus:outline-hidden ${
                  isEditingProfessional
                    ? 'bg-[#F9FAFB] dark:bg-white/5 border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white focus:border-gray-900'
                    : 'bg-transparent border border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-200'
                }`}
              />
            </div>

            {/* Website */}
            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-1.5">
                Website
              </label>
              {/* KATA KUNCI: INPUT PROFIL WEBSITE - Kolom edit tautan situs/portofolio */}
              <input
                type="url"
                disabled={!isEditingProfessional}
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className={`w-full rounded-xl px-3.5 py-2.5 text-sm transition-all focus:outline-hidden ${
                  isEditingProfessional
                    ? 'bg-[#F9FAFB] dark:bg-white/5 border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white focus:border-gray-900'
                    : 'bg-transparent border border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-200'
                }`}
              />
            </div>
          </div>
        </div>

        {/* KATA KUNCI: KARTU GANTI PASSWORD PROFIL - Form ubah password akun langsung ke tabel users MySQL */}
        <div
          className={`rounded-2xl p-4 sm:p-6 border transition-all space-y-5 ${
            isDark
              ? 'bg-[#18181B] border-white/10 shadow-sm'
              : 'bg-white border-gray-100 shadow-sm'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isDark ? 'bg-white/10 text-white' : 'bg-zinc-100 text-zinc-900'
                }`}
              >
                <KeyRound size={16} />
              </div>
              <div>
                <h4 className="text-base font-bold text-gray-900 dark:text-white">
                  Security &amp; Change Password
                </h4>
                <p className="text-xs text-gray-400 mt-0.5">
                  Perbarui kata sandi akun Anda secara langsung di database MySQL
                </p>
              </div>
            </div>

            {/* KATA KUNCI: BUTTON BUKA FORM GANTI PASSWORD - Buka/tutup form ganti kata sandi di halaman profil */}
            <button
              type="button"
              onClick={() => {
                setPasswordError(null)
                if (isChangingPassword) {
                  resetPasswordForm()
                }
                setIsChangingPassword((prev) => !prev)
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer shrink-0 ${
                isChangingPassword
                  ? isDark
                    ? 'bg-zinc-800 border-white/15 text-zinc-200 hover:bg-zinc-700'
                    : 'bg-zinc-100 border-zinc-200 text-zinc-800 hover:bg-zinc-200'
                  : isDark
                  ? 'border-white/10 text-gray-300 hover:text-white hover:bg-white/5'
                  : 'border-gray-200 text-gray-700 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span>{isChangingPassword ? 'Tutup' : 'Ubah Password'}</span>
            </button>
          </div>

          {passwordSuccess && !isChangingPassword && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2 animate-in fade-in ${
                isDark
                  ? 'bg-white/5 border-white/15 text-zinc-100'
                  : 'bg-zinc-50 border-zinc-200 text-zinc-900'
              }`}
            >
              <CheckCircle2 size={15} className="shrink-0" />
              <span>{passwordSuccess} Gunakan password baru Anda saat login berikutnya.</span>
            </div>
          )}

          {isChangingPassword && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4 pt-1 animate-in fade-in duration-150">
              {passwordError && (
                <div
                  className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                    isDark
                      ? 'bg-red-500/10 border-red-500/30 text-red-300'
                      : 'bg-red-50 border-red-200 text-red-600'
                  }`}
                >
                  <AlertCircle size={14} className="shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(
                  [
                    {
                      key: 'current' as const,
                      label: 'Kata Sandi Saat Ini',
                      value: currentPassword,
                      onChange: setCurrentPassword,
                      placeholder: 'Masukkan password lama',
                      autoComplete: 'current-password',
                    },
                    {
                      key: 'new' as const,
                      label: 'Kata Sandi Baru',
                      value: newPassword,
                      onChange: setNewPassword,
                      placeholder: 'Minimal 4 karakter',
                      autoComplete: 'new-password',
                    },
                    {
                      key: 'confirm' as const,
                      label: 'Konfirmasi Password Baru',
                      value: confirmPassword,
                      onChange: setConfirmPassword,
                      placeholder: 'Ulangi password baru',
                      autoComplete: 'new-password',
                    },
                  ]
                ).map((field) => {
                  const isVisible = showPasswordFields[field.key]
                  return (
                    <div key={field.key}>
                      <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 block mb-1.5">
                        {field.label}
                      </label>
                      <div className="relative">
                        {/* KATA KUNCI: INPUT GANTI PASSWORD - Input kata sandi lama / baru / konfirmasi */}
                        <input
                          type={isVisible ? 'text' : 'password'}
                          value={field.value}
                          onChange={(e) => {
                            field.onChange(e.target.value)
                            setPasswordError(null)
                          }}
                          placeholder={field.placeholder}
                          autoComplete={field.autoComplete}
                          className={`w-full rounded-xl pl-3.5 pr-9 py-2.5 text-sm transition-all focus:outline-hidden ${
                            isDark
                              ? 'bg-white/5 border border-white/15 text-white focus:border-white'
                              : 'bg-[#F9FAFB] border border-gray-300 text-gray-900 focus:border-gray-900'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowPasswordFields((prev) => ({
                              ...prev,
                              [field.key]: !prev[field.key],
                            }))
                          }
                          aria-label={isVisible ? 'Sembunyikan password' : 'Lihat password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-white cursor-pointer"
                        >
                          {isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    resetPasswordForm()
                    setPasswordError(null)
                    setIsChangingPassword(false)
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    isDark
                      ? 'border-white/10 text-zinc-300 hover:bg-white/5'
                      : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  Batal
                </button>

                {/* KATA KUNCI: BUTTON SIMPAN PASSWORD BARU - Simpan password baru ke database MySQL */}
                <button
                  type="submit"
                  disabled={isSavingPassword}
                  className={`px-5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 active:scale-95 ${
                    isDark
                      ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                      : 'bg-[#1C1D22] text-white hover:bg-black'
                  }`}
                >
                  <Check size={13} />
                  <span>{isSavingPassword ? 'Menyimpan...' : 'Simpan Password Baru'}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Kartu 4: Aksi Sesi & Tombol Logout */}
        {onLogout && (
          <div className="pt-2 pb-6 flex justify-end">
            {/* KATA KUNCI: BUTTON LOGOUT PROFIL - Tombol Keluar Akun (Logout) di halaman profil */}
            <button
              type="button"
              onClick={onLogout}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shadow-xs active:scale-95 ${
                isDark
                  ? 'border-white/10 bg-zinc-900/60 hover:bg-zinc-800 text-zinc-300 hover:text-white hover:border-white/20'
                  : 'border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 hover:border-zinc-300'
              }`}
            >
              <LogOut size={14} className="rotate-180" />
              <span>Keluar Akun (Logout)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
