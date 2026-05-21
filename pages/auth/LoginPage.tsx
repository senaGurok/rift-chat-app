import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { Mail, Lock, User, ArrowRight, Zap, Shield, Globe, Eye, EyeOff, MessageSquare, Mic, Hash } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { useNotificationStore } from '../../stores/useNotificationStore';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import FloatingOrbs from '../../components/auth/FloatingOrbs';
import PasswordStrength from '../../components/auth/PasswordStrength';
import SocialProof from '../../components/auth/SocialProof';
import OAuthButtons from '../../components/auth/OAuthButtons';
import SuccessCelebration from '../../components/auth/SuccessCelebration';

const LoginPage: React.FC = () => {
  const { login, signUp, isLoading, error, isAuthenticated } = useAuthStore();
  const { addToast } = useNotificationStore();

  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');

  // Email validation
  const isEmailValid = useMemo(() => {
    if (!email) return null;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }, [email]);

  // Watch for successful authentication to trigger celebration
  React.useEffect(() => {
    if (isAuthenticated && !showCelebration) {
      setShowCelebration(true);
    }
  }, [isAuthenticated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (isRegister) {
      if (!username.trim()) {
        setFormError('Lütfen bir kullanıcı adı belirleyin.');
        return;
      }
      if (password.length < 6) {
        setFormError('Şifre en az 6 karakter olmalıdır.');
        return;
      }
      await signUp(email, password, username);
    } else {
      await login(email, password);
    }
    // Celebration will be triggered by useEffect when isAuthenticated becomes true
  };

  const handleCelebrationComplete = () => {
    setShowCelebration(false);
    // Allow normal navigation to proceed
  };

  // Animation Variants
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.5, staggerChildren: 0.1 }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 300, damping: 24 }
    }
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 25,
        delay: 0.3
      }
    }
  };

  const featureCards = [
    { icon: <Mic size={20} className="text-blue-400" />, title: "Sesli Sohbet", desc: "Kristal kalite ses." },
    { icon: <Hash size={20} className="text-green-400" />, title: "Metin Kanalları", desc: "Organize iletişim." },
    { icon: <Shield size={20} className="text-purple-400" />, title: "Rol Sistemi", desc: "Gelişmiş moderasyon." },
    { icon: <Globe size={20} className="text-yellow-400" />, title: "Global Ağ", desc: "Düşük gecikme." },
  ];

  return (
    <div className="min-h-screen w-full flex bg-background overflow-x-hidden overflow-y-auto selection:bg-primary/30 selection:text-white">

      {/* Floating Orbs Background */}
      <FloatingOrbs />

      {/* Success Celebration */}
      <SuccessCelebration
        show={showCelebration}
        message={isRegister ? 'Hesabın oluşturuldu!' : 'Giriş başarılı!'}
        onComplete={handleCelebrationComplete}
      />

      {/* --- LEFT PANEL (BRANDING) --- */}
      <div className="hidden lg:flex w-1/2 relative flex-col justify-center px-16 xl:px-24 overflow-hidden z-10">

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative z-10"
        >
          {/* 3D Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: 'spring',
              stiffness: 400,
              damping: 20,
              delay: 0.2
            }}
            className="flex items-center gap-3 mb-12"
          >
            <motion.div
              className="logo-3d p-3 bg-primary/20 border border-primary/30 rounded-2xl backdrop-blur-md cursor-pointer transition-transform duration-500"
              whileHover={{ scale: 1.05, rotateY: -5, rotateX: 5 }}
              whileTap={{ scale: 0.95 }}
            >
              <Zap size={32} className="text-primary fill-primary/20" />
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="text-4xl font-black tracking-tighter text-white"
            >
              RIFT
            </motion.h1>
          </motion.div>

          {/* Hero Content */}
          <div className="space-y-8">
            <div>
              <motion.h2
                variants={itemVariants}
                className="text-5xl xl:text-6xl font-bold text-white leading-tight mb-4"
              >
                Dijital Evrenin <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-400 to-accent">
                  Merkezi
                </span>
              </motion.h2>
              <motion.p
                variants={itemVariants}
                className="text-lg text-foreground-secondary max-w-lg leading-relaxed"
              >
                Arkadaşlarınla sesli ve yazılı sohbet et, sunucular oluştur, topluluklar kur.
                Rift ile iletişim sınır tanımaz.
              </motion.p>
            </div>

            {/* Feature Cards Grid */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-2 gap-4 max-w-lg mt-12"
            >
              {featureCards.map((card, index) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 + index * 0.1 }}
                  whileHover={{ y: -4, borderColor: 'hsl(var(--primary) / 0.4)' }}
                  className="p-5 rounded-xl bg-white/5 border border-white/5 backdrop-blur-sm transition-all duration-300 group cursor-pointer hover:shadow-[0_8px_25px_hsl(var(--primary)/0.15)]"
                >
                  <div className="mb-3 p-2.5 bg-black/30 rounded-lg w-fit group-hover:scale-110 transition-transform duration-300">
                    {card.icon}
                  </div>
                  <h3 className="text-white font-bold text-sm mb-1">{card.title}</h3>
                  <p className="text-foreground-muted text-xs">{card.desc}</p>
                </motion.div>
              ))}
            </motion.div>

            {/* Social Proof */}
            <SocialProof />
          </div>
        </motion.div>
      </div>

      {/* --- RIGHT PANEL (FORM) --- */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative z-10">

        {/* Form Card */}
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="auth-card w-full max-w-md p-8 sm:p-10 relative overflow-hidden"
        >
          {/* Top Decorative Line */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />

          {/* Noise Overlay */}
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none z-0 mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

          <div className="relative z-10">
            {/* Header */}
            <div className="text-center mb-8">
              {/* Mobile Logo */}
              <div className="lg:hidden flex justify-center mb-6">
                <div className="p-3 bg-primary/20 border border-primary/30 rounded-2xl">
                  <Zap size={28} className="text-primary" />
                </div>
              </div>

              <motion.h2
                key={isRegister ? 'register' : 'login'}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-bold text-white mb-2"
              >
                {isRegister ? "Aramıza Katıl" : "Tekrar Hoş Geldin!"}
              </motion.h2>
              <p className="text-foreground-muted text-sm">
                {isRegister ? "Birkaç saniye içinde hesabını oluştur." : "Kaldığın yerden devam etmek için giriş yap."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <AnimatePresence mode="popLayout">
                {isRegister && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -10 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Input
                      label="Kullanıcı Adı"
                      placeholder="RiftGezgini"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.replace(/\s/g, ''))}
                      leftIcon={<User size={18} />}
                      className="auth-input bg-black/30 border-white/10 focus:border-primary h-14"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="relative">
                <Input
                  type="email"
                  label="E-Posta"
                  placeholder="ornek@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  leftIcon={<Mail size={18} />}
                  success={isEmailValid === true}
                  error={isEmailValid === false ? 'Geçerli bir e-posta girin' : undefined}
                  className="auth-input bg-black/30 border-white/10 focus:border-primary h-14"
                />
              </div>

              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  label="Şifre"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  leftIcon={<Lock size={18} />}
                  className="auth-input bg-black/30 border-white/10 focus:border-primary h-14 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  className="absolute right-3 top-[38px] text-foreground-faint hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/10"
                >
                  <motion.div
                    key={showPassword ? 'hide' : 'show'}
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </motion.div>
                </button>

                {/* Password Strength Indicator */}
                <AnimatePresence>
                  {isRegister && <PasswordStrength password={password} />}
                </AnimatePresence>
              </div>

              {!isRegister && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    className="text-xs text-foreground-muted hover:text-primary transition-colors font-medium"
                  >
                    Şifreni mi unuttun?
                  </button>
                </div>
              )}

              {/* Error Display */}
              <AnimatePresence>
                {(error || formError) && (
                  <motion.div
                    initial={{ opacity: 0, y: -5, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -5, scale: 0.98 }}
                    role="alert"
                    className="p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-xs flex items-center gap-2 animate-shake"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-danger shrink-0 animate-pulse" />
                    {error || formError}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit Button */}
              <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-shimmer w-full h-14 rounded-xl text-white font-bold text-base flex items-center justify-center gap-2 transition-all duration-300 hover:shadow-glow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <motion.div
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    />
                  ) : (
                    <>
                      {isRegister ? 'Kayıt Ol' : 'Giriş Yap'}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </motion.div>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <motion.div
                    className="w-full border-t border-white/10"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.5 }}
                  />
                </div>
                <div className="relative flex justify-center text-xs">
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="bg-[hsl(235_30%_12%)] px-3 text-foreground-faint uppercase tracking-wider"
                  >
                    veya
                  </motion.span>
                </div>
              </div>

              {/* OAuth Social Login Buttons */}
              <OAuthButtons
                onGoogleClick={() => addToast({
                  type: 'info',
                  title: 'Google ile Giriş',
                  message: 'Google OAuth yakında aktif olacak!'
                })}
                onDiscordClick={() => addToast({
                  type: 'info',
                  title: 'Discord ile Giriş',
                  message: 'Discord OAuth yakında aktif olacak!'
                })}
                onGithubClick={() => addToast({
                  type: 'info',
                  title: 'GitHub ile Giriş',
                  message: 'GitHub OAuth yakında aktif olacak!'
                })}
                disabled={isLoading}
              />

              {/* Switch Mode */}
              <div className="text-center">
                <p className="text-foreground-muted text-sm">
                  {isRegister ? 'Zaten bir hesabın var mı?' : 'Henüz bir hesabın yok mu?'}
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(!isRegister);
                      setFormError(null);
                      addToast({
                        type: 'info',
                        title: isRegister ? 'Giriş Modu' : 'Kayıt Modu',
                        message: isRegister ? 'Tekrar hoş geldin!' : 'Aramıza katıl!'
                      });
                    }}
                    className="ml-2 text-primary hover:text-accent font-bold hover:underline transition-all inline-flex items-center gap-1 group"
                  >
                    {isRegister ? 'Giriş Yap' : 'Hesap Oluştur'}
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </p>
              </div>

              {/* Developer Shortcut (Hidden/Subtle) */}
              {!isRegister && (
                <div
                  className="mt-6 pt-4 border-t border-white/5 text-center cursor-pointer group opacity-20 hover:opacity-100 transition-opacity"
                  onClick={() => { setEmail('xstana@gmail.com'); setPassword('xstana@gmail.com'); }}
                >
                  <p className="text-[10px] text-foreground-faint font-mono group-hover:text-foreground-muted">
                    DEV_ACCESS: LOAD_DEFAULT_CREDENTIALS
                  </p>
                </div>
              )}
            </form>
          </div>
        </motion.div>
      </div>

      {/* Legal Footer */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center z-10">
        <p className="text-[10px] text-foreground-faint/60">
          Giriş yaparak{' '}
          <a href="#" className="hover:text-primary hover:underline transition-colors">Kullanım Şartları</a>
          {' '}ve{' '}
          <a href="#" className="hover:text-primary hover:underline transition-colors">Gizlilik Politikası</a>
          'nı kabul edersiniz.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;