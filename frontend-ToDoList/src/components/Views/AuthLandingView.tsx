/**
 * ============================================================================
 * HALAMAN LOGIN & REGISTRASI UTAMA (AUTH LANDING VIEW)
 * ============================================================================
 * File: frontend-ToDoList/src/components/Views/AuthLandingView.tsx
 * Fungsi Utama:
 * Merupakan halaman pertama yang muncul saat website dibuka. Berisi form
 * Sign In (Masuk) & Create Account (Daftar Akun Baru), lengkap dengan animasi
 * orbit tata surya di sisi kanan dan background garis geometris.
 *
 * Panduan Cepat Ubah Tampilan / Logika (Jika Diminta Guru/Asesor):
 * - Ubah judul besar hero: cari teks "Master Your Workflow" / "Elevate Your Focus"
 * - Ubah validasi minimal panjang password: cari "trimmedPass.length < 4"
 * - Ubah gambar background: import "authBg" dari "../../assets/auth-bg.jpg"
 * ============================================================================
 */
import React, { useState } from 'react'
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react'
import { soundFX } from '../../utils/soundEffects'
import authBg from '../../assets/auth-bg.jpg'
import { authenticateUser, registerAccount } from '../../services/authService'

interface AuthLandingViewProps {
  onEnterWorkspace: () => void
  onLoginSuccess?: (email: string, name?: string, isNewUser?: boolean, userId?: string) => void
}

export const AuthLandingView: React.FC<AuthLandingViewProps> = ({
  onEnterWorkspace,
  onLoginSuccess,
}) => {
  // State mode form: 'signin' (Masuk) atau 'signup' (Daftar Baru)
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  // State input form (dimulai kosong agar tidak auto-fill)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  // State toggle tampilkan/sembunyikan karakter password (ikon mata)
  const [showPassword, setShowPassword] = useState(false)
  // State checkbox "Remember me"
  const [rememberMe, setRememberMe] = useState(true)
  // State animasi transisi loading saat berhasil login/daftar
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  // State pesan error (kotak merah) & pesan sukses (kotak hijau) + efek getar (shake)
  const [authError, setAuthError] = useState<string | null>(null)
  const [authSuccess, setAuthSuccess] = useState<string | null>(null)
  const [shakeError, setShakeError] = useState(false)

  // Daftar kecepatan putaran animasi orbit kanan (dalam detik per putaran)
  const speeds = [40, 20, 10, 60]
  const [speedIndex, setSpeedIndex] = useState(0)
  const currentSpeed = speeds[speedIndex]

  // Fungsi tombol bulat pada cincin orbit untuk mengganti kecepatan putaran animasi
  const handleCycleSpeed = () => {
    soundFX.click()
    setSpeedIndex((prev) => (prev + 1) % speeds.length)
  }

  // Fungsi tombol tab "Sign In" / "Create Account" untuk mengganti mode form & mereset input
  const handleSwitchMode = (targetMode: 'signin' | 'signup') => {
    soundFX.click()
    setMode(targetMode)
    setAuthError(null)
    setAuthSuccess(null)
    setShakeError(false)
    setUsername('')
    setEmail('')
    setPassword('')
  }

  const triggerLoginAnimation = (targetEmail: string, targetName: string, isNew: boolean, userId?: string) => {
    setIsLoggingIn(true)
    soundFX.complete()
    setTimeout(() => {
      if (onLoginSuccess) {
        onLoginSuccess(targetEmail, targetName, isNew, userId)
      } else {
        onEnterWorkspace()
      }
    }, 450)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoggingIn) return

    setAuthError(null)
    setAuthSuccess(null)

    const trimmedUser = username.trim()
    const trimmedEmail = email.trim()
    const trimmedPass = password.trim()

    if (mode === 'signup') {
      if (!trimmedUser) {
        setAuthError('Username wajib diisi.')
        soundFX.playError()
        return
      }
      if (!trimmedEmail) {
        setAuthError('Email address wajib diisi.')
        soundFX.playError()
        return
      }
      if (!trimmedPass) {
        setAuthError('Password wajib diisi.')
        soundFX.playError()
        return
      }
      if (trimmedPass.length < 4) {
        setAuthError('Password minimal 4 karakter.')
        soundFX.playError()
        return
      }

      setIsLoggingIn(true)
      const res = await registerAccount(trimmedUser, trimmedEmail, trimmedPass)
      if (!res.success) {
        setIsLoggingIn(false)
        setAuthError(res.message)
        soundFX.playError()
        setShakeError(true)
        setTimeout(() => setShakeError(false), 500)
        return
      }

      // Successful registration! Log directly into new clean workspace
      triggerLoginAnimation(res.user!.email, res.user!.username, true, res.user!.id)
    } else {
      // Sign In mode with strict password validation
      const ident = trimmedUser || trimmedEmail
      if (!ident) {
        setAuthError('Masukkan Username atau Email Anda.')
        soundFX.playError()
        return
      }
      if (!trimmedPass) {
        setAuthError('Masukkan kata sandi Anda.')
        soundFX.playError()
        return
      }

      setIsLoggingIn(true)
      const res = await authenticateUser(ident, trimmedPass)
      if (!res.success) {
        setIsLoggingIn(false)
        setAuthError(res.message)
        soundFX.playError()
        setShakeError(true)
        setTimeout(() => setShakeError(false), 500)
        return
      }

      // Password matches! Enter workspace (sign in to existing account)
      triggerLoginAnimation(
        res.user!.email,
        res.user!.name || res.user!.username,
        false,
        res.user!.id
      )
    }
  }

  const handleGoogleAuth = () => {
    if (isLoggingIn) return
    triggerLoginAnimation('Isatdausat@gmail.com', 'Muhammad Jankau Dausat Al Amin', false, 'user-isat')
  }

  return (
    <div
      className={`relative w-full min-h-dvh bg-[#09090B] text-white flex flex-col justify-between font-sans antialiased select-none overflow-x-hidden transition-all duration-500 ease-in-out ${
        isLoggingIn ? 'scale-[0.98] opacity-0 blur-[1px]' : 'scale-100 opacity-100'
      }`}
    >
      {/* 1. Geometric Wave Line Background from uploaded reference */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <img
          src={authBg}
          alt="Geometric Flow Wave"
          className="w-full h-full object-cover object-center opacity-85 select-none"
        />
        {/* Subtle radial blend into workspace dark theme */}
        <div className="absolute inset-0 bg-radial from-transparent via-[#09090B]/35 to-[#09090B]/85" />
      </div>

      {/* Ambient Celestial Glows */}
      <div className="fixed -top-40 -left-40 w-[500px] h-[500px] bg-zinc-800/15 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="fixed top-1/2 -right-40 -translate-y-1/2 w-[600px] h-[600px] bg-zinc-700/10 rounded-full blur-[140px] pointer-events-none z-0" />

      {/* 2. BAR NAVIGASI ATAS (HEADER MENU) */}
      <header className="h-16 sm:h-20 px-4 sm:px-8 lg:px-12 flex items-center justify-between shrink-0 relative z-20">
        {/* Tautan Menu Kiri: FEATURES dan WORKFLOW */}
        <div className="hidden sm:flex items-center gap-6 lg:gap-12">
          {/* KATA KUNCI: BUTTON HEADER FEATURES - Menu navigasi atas "FEATURES" di halaman login (memutar suara klik) */}
          <button
            type="button"
            onClick={() => soundFX.click()}
            className="text-[11px] font-medium tracking-[0.25em] text-zinc-400 hover:text-white uppercase transition-colors cursor-pointer"
          >
            FEATURES
          </button>
          {/* KATA KUNCI: BUTTON HEADER WORKFLOW - Menu navigasi atas WORKFLOW di halaman login (putar efek suara klik) */}
          <button
            type="button"
            onClick={() => soundFX.click()}
            className="text-[11px] font-medium tracking-[0.25em] text-zinc-400 hover:text-white uppercase transition-colors cursor-pointer"
          >
            WORKFLOW
          </button>
        </div>

        {/* KATA KUNCI: HEADER LOGO LOGIN - Emblem Bulan Sabit & Sinar Bintang (SVG) */}
        <div className="flex items-center justify-center cursor-pointer group mx-auto sm:mx-0" onClick={() => soundFX.click()}>
          <svg
            width="38"
            height="38"
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="stroke-zinc-300 group-hover:stroke-white transition-all duration-300"
          >
            {/* Central Radiating Star Rays */}
            <line x1="20" y1="2" x2="20" y2="10" strokeWidth="1" strokeLinecap="round" />
            <line x1="20" y1="30" x2="20" y2="38" strokeWidth="1" strokeLinecap="round" />
            <line x1="2" y1="20" x2="10" y2="20" strokeWidth="1" strokeLinecap="round" />
            <line x1="30" y1="20" x2="38" y2="20" strokeWidth="1" strokeLinecap="round" />
            <line x1="7.5" y1="7.5" x2="13" y2="13" strokeWidth="0.8" strokeLinecap="round" />
            <line x1="27" y1="27" x2="32.5" y2="32.5" strokeWidth="0.8" strokeLinecap="round" />
            <line x1="7.5" y1="32.5" x2="13" y2="27" strokeWidth="0.8" strokeLinecap="round" />
            <line x1="27" y1="13" x2="32.5" y2="7.5" strokeWidth="0.8" strokeLinecap="round" />

            {/* Inner Concentric Ring & Crescent Motif */}
            <circle cx="20" cy="20" r="6" strokeWidth="1" />
            <path
              d="M18 16C16.8 17.2 16.8 22.8 18 24C21 24 23 22 23 20C23 18 21 16 18 16Z"
              fill="white"
              fillOpacity="0.85"
            />
          </svg>
        </div>

        {/* Tautan Menu Kanan: PRICING dan ABOUT */}
        <div className="hidden sm:flex items-center gap-6 lg:gap-12">
          {/* KATA KUNCI: BUTTON HEADER PRICING - Menu navigasi atas PRICING di halaman login */}
          <button
            type="button"
            onClick={() => soundFX.click()}
            className="text-[11px] font-medium tracking-[0.25em] text-zinc-400 hover:text-white uppercase transition-colors cursor-pointer"
          >
            PRICING
          </button>
          {/* KATA KUNCI: BUTTON HEADER ABOUT - Menu navigasi atas ABOUT di halaman login */}
          <button
            type="button"
            onClick={() => soundFX.click()}
            className="text-[11px] font-medium tracking-[0.25em] text-zinc-400 hover:text-white uppercase transition-colors cursor-pointer"
          >
            ABOUT
          </button>
        </div>
      </header>

      {/* Grid Utama: Kolom Kiri (Form Login/Daftar) & Kolom Kanan (Animasi Orbit) */}
      <main className="flex-1 flex flex-col lg:flex-row items-center justify-between px-4 sm:px-8 lg:px-14 py-4 max-w-[1440px] mx-auto w-full relative z-10 gap-8 lg:gap-8">
        {/* 3. Kolom Kiri: Judul Hero + Kartu Form Login / Sign Up */}
        <div className="w-full lg:w-[46%] flex flex-col justify-between z-10 py-2">
          {/* Blok Judul Utama (Berubah sesuai mode signin / signup) */}
          <div>
            <h1 className="text-2xl sm:text-4xl lg:text-[46px] font-light tracking-wide text-white leading-[1.15] uppercase font-sans">
              {mode === 'signin' ? 'Master Your Workflow' : 'Elevate Your Focus'}
            </h1>
            <p className="text-[10px] sm:text-[11px] tracking-[0.18em] sm:tracking-[0.2em] text-zinc-400 mt-2.5 sm:mt-3 uppercase font-medium">
              {mode === 'signin'
                ? 'Organize your tasks, time, and priorities in one workspace'
                : 'Create an account to streamline your academic & project life'}
            </p>
          </div>

          {/* Kartu Form Autentikasi (Glassmorphism Gelap) */}
          <div className="my-5 sm:my-7 bg-zinc-950/80 border border-zinc-800/90 backdrop-blur-md rounded-2xl p-5 sm:p-6 lg:p-7 max-w-md w-full shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
            {/* Tombol Switcher Pil: Pindah antara Sign In & Create Account */}
            <div className="flex items-center bg-zinc-900/90 border border-zinc-800 p-1 rounded-full w-fit mb-5">
              {/* KATA KUNCI: BUTTON TAB SIGN IN - Tab pengubah mode form ke Masuk/Login */}
              <button
                type="button"
                onClick={() => handleSwitchMode('signin')}
                className={`px-4 py-1.5 rounded-full text-xs transition-all cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-white text-zinc-950 font-semibold shadow-xs'
                    : 'text-zinc-400 hover:text-white font-medium'
                }`}
              >
                Sign In
              </button>
              {/* KATA KUNCI: BUTTON TAB CREATE ACCOUNT - Tab pengubah mode form ke Daftar Akun Baru */}
              <button
                type="button"
                onClick={() => handleSwitchMode('signup')}
                className={`px-4 py-1.5 rounded-full text-xs transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-zinc-950 font-semibold shadow-xs'
                    : 'text-zinc-400 hover:text-white font-medium'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Form Input Login / Registrasi (onSubmit memanggil handleSubmit -> authService) */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* KATA KUNCI: MODAL NOTIFIKASI ERROR LOGIN - Kotak pesan error jika username/email/password salah atau kosong */}
              {authError && (
                <div className="bg-red-950/80 border border-red-500/70 text-red-200 text-xs px-3.5 py-2.5 rounded-xl flex items-start gap-2.5 animate-in fade-in slide-in-from-top-1 duration-150">
                  <AlertCircle size={15} className="text-red-400 shrink-0 mt-0.5" />
                  <span className="leading-snug">{authError}</span>
                </div>
              )}

              {/* KATA KUNCI: MODAL NOTIFIKASI SUKSES LOGIN - Kotak pesan sukses setelah registrasi/login */}
              {authSuccess && (
                <div className="bg-emerald-950/80 border border-emerald-500/70 text-emerald-200 text-xs px-3.5 py-2.5 rounded-xl flex items-start gap-2.5 animate-in fade-in slide-in-from-top-1 duration-150">
                  <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-snug">{authSuccess}</span>
                </div>
              )}

              {mode === 'signup' ? (
                <>
                  {/* KATA KUNCI: INPUT SIGNUP USERNAME - Kolom isi username saat daftar akun baru (dipakai untuk sapaan header) */}
                  <div>
                    <label className="block text-[11px] tracking-wider uppercase text-zinc-400 mb-1.5 font-medium">
                      Username
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value)
                        setAuthError(null)
                      }}
                      placeholder="e.g. jankau123 atau username Anda"
                      className={`w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 transition-colors focus:outline-hidden ${
                        shakeError ? 'border-red-500/80 ring-1 ring-red-500/40' : 'border-zinc-800 focus:border-white'
                      }`}
                    />
                  </div>

                  {/* KATA KUNCI: INPUT SIGNUP EMAIL - Kolom isi alamat email saat daftar akun baru */}
                  <div>
                    <label className="block text-[11px] tracking-wider uppercase text-zinc-400 mb-1.5 font-medium">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        setAuthError(null)
                      }}
                      placeholder="nama@example.com"
                      className={`w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 transition-colors focus:outline-hidden ${
                        shakeError ? 'border-red-500/80 ring-1 ring-red-500/40' : 'border-zinc-800 focus:border-white'
                      }`}
                    />
                  </div>
                </>
              ) : (
                <div>
                  {/* KATA KUNCI: INPUT SIGNIN IDENTIFIER - Kolom isi username atau email saat login */}
                  <label className="block text-[11px] tracking-wider uppercase text-zinc-400 mb-1.5 font-medium">
                    Username / Email Address
                  </label>
                  <input
                    type="text"
                    required
                    value={username || email}
                    onChange={(e) => {
                      setUsername(e.target.value)
                      setEmail(e.target.value)
                      setAuthError(null)
                    }}
                    placeholder="e.g. Muhammad Jankau atau Isatdausat@gmail.com"
                    className={`w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-zinc-500 transition-colors focus:outline-hidden ${
                      shakeError ? 'border-red-500/80 ring-1 ring-red-500/40' : 'border-zinc-800 focus:border-white'
                    }`}
                  />
                </div>
              )}

              {/* KATA KUNCI: INPUT PASSWORD - Kolom kata sandi login/daftar */}
              <div>
                <label className="block text-[11px] tracking-wider uppercase text-zinc-400 mb-1.5 font-medium">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setAuthError(null)
                    }}
                    placeholder="••••••••••••"
                    className={`w-full bg-zinc-900/60 border rounded-xl px-4 py-2.5 pr-10 text-sm text-white placeholder-zinc-500 transition-colors focus:outline-hidden ${
                      shakeError ? 'border-red-500/80 ring-1 ring-red-500/40' : 'border-zinc-800 focus:border-white'
                    }`}
                  />
                  {/* KATA KUNCI: BUTTON TOGGLE LIHAT PASSWORD - Ikon mata untuk tampil/sembunyikan teks password */}
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Baris Sekunder: Checkbox Remember me + Tombol Forgot password */}
              <div className="flex items-center justify-between pt-1 pb-1">
                {/* KATA KUNCI: INPUT CHECKBOX REMEMBER ME - Centang untuk mengingat sesi masuk */}
                <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-400 hover:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded-sm border-zinc-700 bg-zinc-900 text-white focus:ring-0 focus:outline-hidden accent-zinc-100 cursor-pointer"
                  />
                  <span>Remember me</span>
                </label>

                {/* KATA KUNCI: BUTTON FORGOT PASSWORD - Tombol lupa password */}
                <button
                  type="button"
                  onClick={() => soundFX.click()}
                  className="text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              {/* KATA KUNCI: BUTTON SUBMIT LOGIN DAFTAR - Tombol utama Sign In to Workspace atau Create Free Account */}
              <button
                type="submit"
                disabled={isLoggingIn}
                className={`w-full py-3 rounded-xl bg-white text-zinc-950 font-bold text-xs tracking-[0.15em] uppercase hover:bg-zinc-200 transition-all shadow-md active:scale-[0.99] cursor-pointer mt-2 flex items-center justify-center gap-2 ${
                  isLoggingIn ? 'opacity-80 cursor-wait' : ''
                }`}
              >
                {isLoggingIn ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-zinc-500 border-t-zinc-950 rounded-full animate-spin" />
                    <span>Entering Workspace...</span>
                  </>
                ) : mode === 'signin' ? (
                  'Sign In to Workspace'
                ) : (
                  'Create Free Account'
                )}
              </button>

              {/* Garis Pemisah "OR" */}
              <div className="flex items-center gap-3 pt-1">
                <div className="h-[1px] bg-zinc-800/80 flex-1" />
                <span className="text-[10px] tracking-widest text-zinc-500 uppercase font-semibold">
                  OR
                </span>
                <div className="h-[1px] bg-zinc-800/80 flex-1" />
              </div>

              {/* KATA KUNCI: BUTTON LOGIN GOOGLE - Shortcut tombol Google masuk cepat sebagai Muhammad Jankau */}
              <button
                type="button"
                onClick={handleGoogleAuth}
                className="w-full border border-zinc-800 bg-zinc-950 hover:bg-zinc-900 hover:border-zinc-700 text-white rounded-xl py-2.5 text-xs font-medium flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xs active:scale-[0.99]"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="shrink-0">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#FFFFFF"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#A1A1AA"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    fill="#71717A"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    fill="#E4E4E7"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            </form>
          </div>

          {/* Bottom Affirmation / Focus System Footer */}
          <div>
            <p className="text-lg font-light tracking-[0.2em] text-zinc-500 uppercase">
              DAILY FOCUS SYSTEM
            </p>
            <p className="text-[11px] tracking-[0.15em] text-zinc-500 mt-1 uppercase font-normal">
              GET PEAK PRODUCTIVITY BASED ON STRUCTURED CYCLES. EVERY DAY.
            </p>
          </div>
        </div>

        {/* 4. Right Column: Rotating Orbital Graphic & Centerpiece */}
        <div className="w-full lg:w-[54%] relative flex items-center justify-center py-4 sm:py-6">
          {/* Outer Orbital Ring Container */}
          <div className="w-[260px] h-[260px] sm:w-[380px] sm:h-[380px] md:w-[440px] md:h-[440px] lg:w-[540px] lg:h-[540px] rounded-full border border-zinc-800/90 relative flex items-center justify-center shrink-0">
            {/* The Outer Orbit Loop (Rotates continuously at speed selected) */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                animation: `spin ${currentSpeed}s linear infinite`,
              }}
            >
              {/* Planetary Dot 1: Solid White Dot */}
              <div
                className="w-4 h-4 sm:w-6 sm:h-6 rounded-full bg-zinc-200 shadow-[0_0_20px_rgba(255,255,255,0.5)] absolute -left-2 sm:-left-3 top-1/2 -translate-y-1/2"
                title="White Node"
              />

              {/* Planetary Dot 2: Dark Zinc Dot with Border */}
              <div
                className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-zinc-800 border border-zinc-700 shadow-md absolute bottom-[13%] left-[17%]"
                title="Dark Node"
              />

              {/* Planetary Dot 3: Medium Grey Dot */}
              <div
                className="w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-zinc-600 shadow-sm absolute top-[14%] right-[16%]"
                title="Grey Node"
              />
            </div>

            {/* KATA KUNCI: BUTTON KECEPATAN ORBIT - Titik putih kanan orbit untuk mengatur kecepatan animasi berputar */}
            <button
              type="button"
              onClick={handleCycleSpeed}
              title={`Cycle Orbit Speed (Current: ${currentSpeed}s/rev)`}
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white text-zinc-950 flex flex-col items-center justify-center shadow-[0_4px_24px_rgba(255,255,255,0.3)] cursor-pointer hover:scale-110 active:scale-95 transition-all z-20 absolute -right-5 sm:-right-6 top-1/2 -translate-y-1/2 group"
            >
              <div className="flex flex-col items-center leading-none text-zinc-950 font-bold text-[8px] sm:text-[9px] -space-y-0.5 group-hover:scale-110 transition-transform">
                <span>▲</span>
                <span>▼</span>
              </div>
              <span className="text-[7px] font-mono font-bold tracking-tighter text-zinc-600">
                {currentSpeed}s
              </span>
            </button>

            {/* Custom SVG Monochrome Kinetic Chronometer & Eclipse Dial */}
            <div className="w-[185px] h-[185px] sm:w-[270px] sm:h-[270px] md:w-[320px] md:h-[320px] lg:w-[360px] lg:h-[360px] relative flex items-center justify-center">
              {/* Counter-rotating Dial Layer */}
              <svg
                viewBox="0 0 340 340"
                className="w-full h-full"
                style={{
                  animation: `spin ${Math.max(15, currentSpeed * 0.6)}s linear infinite reverse`,
                }}
              >
                <defs>
                  {/* Diagonal hatched pattern for crescent outer ring */}
                  <pattern
                    id="dialDiagonalHatch"
                    width="8"
                    height="8"
                    patternTransform="rotate(-45 0 0)"
                    patternUnits="userSpaceOnUse"
                  >
                    <line x1="0" y1="0" x2="0" y2="8" stroke="#27272A" strokeWidth="4" />
                    <line x1="4" y1="0" x2="4" y2="8" stroke="#09090B" strokeWidth="4" />
                  </pattern>

                  {/* Soft Radial Gradient for Moon Body */}
                  <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#3F3F46" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#18181B" stopOpacity="0.8" />
                  </radialGradient>
                </defs>

                {/* Concentric Dashed Ring 1 */}
                <circle
                  cx="170"
                  cy="170"
                  r="158"
                  fill="none"
                  stroke="#3F3F46"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                  strokeOpacity="0.6"
                />

                {/* Outer Hatched Crescent Arc (Eclipse Dial) */}
                <path
                  d="M170 20 A150 150 0 1 1 20 170 A120 120 0 1 0 170 20 Z"
                  fill="url(#dialDiagonalHatch)"
                  stroke="#52525B"
                  strokeWidth="1.2"
                />

                {/* Inner Moon Crescent Shade */}
                <path
                  d="M170 50 A120 120 0 0 1 290 170 A90 90 0 0 0 170 50 Z"
                  fill="url(#moonGlow)"
                  stroke="#27272A"
                  strokeWidth="1"
                />

                {/* Precision Degree Tick Marks (Every 15 degrees) */}
                {Array.from({ length: 24 }).map((_, i) => {
                  const angle = (i * 15 * Math.PI) / 180
                  const r1 = 160
                  const r2 = i % 2 === 0 ? 148 : 153
                  const x1 = 170 + r1 * Math.cos(angle)
                  const y1 = 170 + r1 * Math.sin(angle)
                  const x2 = 170 + r2 * Math.cos(angle)
                  const y2 = 170 + r2 * Math.sin(angle)
                  return (
                    <line
                      key={i}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={i % 4 === 0 ? '#A1A1AA' : '#3F3F46'}
                      strokeWidth={i % 4 === 0 ? '1.5' : '1'}
                    />
                  )
                })}

                {/* Concentric Circle Inner */}
                <circle
                  cx="170"
                  cy="170"
                  r="78"
                  fill="none"
                  stroke="#52525B"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
              </svg>

              {/* Central 3D Isometric Wireframe Cube & Core Emblem */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div
                  className="w-24 h-24 flex items-center justify-center"
                  style={{
                    animation: `spin 25s linear infinite`,
                  }}
                >
                  <svg
                    width="70"
                    height="70"
                    viewBox="0 0 60 60"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                  >
                    {/* Top Diamond Face */}
                    <polygon
                      points="30,8 50,19 30,30 10,19"
                      fill="#FFFFFF"
                      fillOpacity="0.25"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    {/* Left Face */}
                    <polygon
                      points="10,19 30,30 30,52 10,41"
                      fill="#71717A"
                      fillOpacity="0.25"
                      stroke="#A1A1AA"
                      strokeWidth="1.5"
                    />
                    {/* Right Face */}
                    <polygon
                      points="30,30 50,19 50,41 30,52"
                      fill="#27272A"
                      fillOpacity="0.4"
                      stroke="#D4D4D8"
                      strokeWidth="1.5"
                    />
                    {/* Central Wireframe Cross Vertices */}
                    <line x1="30" y1="30" x2="30" y2="52" stroke="#FFFFFF" strokeWidth="1" />
                    <line x1="10" y1="19" x2="30" y2="30" stroke="#FFFFFF" strokeWidth="1" />
                    <line x1="50" y1="19" x2="30" y2="30" stroke="#FFFFFF" strokeWidth="1" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 5. FOOTER KANAN BAWAH: TOMBOL ENTER WORKSPACE -> */}
      <footer className="h-16 sm:h-20 px-4 sm:px-8 lg:px-12 flex items-center justify-center lg:justify-end shrink-0 relative z-20">
        {/* KATA KUNCI: BUTTON ENTER WORKSPACE - Tombol bulat kanan untuk masuk ke Workspace (submit form) */}
        <button
          type="button"
          disabled={isLoggingIn}
          onClick={handleSubmit}
          className="border-t border-b border-zinc-700 hover:border-white py-2.5 px-6 text-xs tracking-[0.2em] text-zinc-200 hover:text-white uppercase flex items-center gap-4 transition-all cursor-pointer group bg-zinc-950/40 backdrop-blur-xs disabled:opacity-60"
        >
          <span>{isLoggingIn ? 'ENTERING WORKSPACE...' : 'ENTER WORKSPACE'}</span>
          <span className="transition-transform group-hover:translate-x-1.5 font-mono text-sm">
            →
          </span>
        </button>
      </footer>
    </div>
  )
}
