// RISK: 🟢 LOW
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Compass, Gamepad2, Music, Code, Globe, Zap, ArrowRight, Loader2, Sparkles, TrendingUp } from 'lucide-react';
import ServerCard from './ServerCard';
import { useServerStore } from '../../stores/useServerStore';
import GlassPane from '../ui/GlassPane';
import Button from '../ui/Button';

const ExplorePage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('home');
  const { openServerPreview, exploreServers, fetchExploreServers, isLoading } = useServerStore();

  useEffect(() => {
    fetchExploreServers();
  }, []);

  const handlePreview = (server: any) => {
    openServerPreview(server);
  };

  const filteredServers = exploreServers.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col bg-[#050505] relative overflow-hidden h-full">
      {/* Background Ambience */}
      <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-indigo-900/20 via-purple-900/10 to-transparent pointer-events-none z-0" />
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[128px] pointer-events-none" />
      <div className="absolute top-0 right-[-100px] w-[600px] h-[600px] bg-accent/10 rounded-full blur-[128px] pointer-events-none" />

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar relative z-10">
        
        {/* HERO SECTION */}
        <div className="relative w-full h-[400px] flex items-center justify-center overflow-hidden mb-8">
           {/* Hero Content */}
           <div className="relative z-20 text-center max-w-3xl px-4 pt-10">
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-4 drop-shadow-2xl">
                  YENİ BİR <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-400 to-accent">EVREN</span> BUL
                </h1>
                <p className="text-xl text-foreground-secondary mb-8 max-w-2xl mx-auto leading-relaxed">
                  Oyunlardan sanata, teknolojiden müziğe. Senin gibi düşünen insanlarla tanışabileceğin binlerce topluluk.
                </p>
                
                {/* Search Bar (Floating) */}
                <div className="relative max-w-xl mx-auto group">
                   <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500" />
                   <div className="relative flex items-center bg-surface/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl">
                      <Search className="ml-4 text-foreground-muted" size={24} />
                      <input 
                        type="text" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Topluluk ara..."
                        className="w-full bg-transparent border-none outline-none text-white px-4 py-3 text-lg placeholder-foreground-faint"
                      />
                   </div>
                </div>
              </motion.div>
           </div>
           
           {/* Abstract Grid Floor */}
           <div className="absolute bottom-0 w-full h-full bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none transform perspective-[1000px] rotateX(60deg) scale(2) opacity-30" />
        </div>

        <div className="max-w-7xl mx-auto px-6 pb-20 space-y-12">
          
          {/* Categories */}
          <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar justify-center mask-linear-fade-sides">
            <CategoryPill icon={Compass} label="Ana Sayfa" id="home" active={activeCategory === 'home'} onClick={setActiveCategory} />
            <CategoryPill icon={TrendingUp} label="Yükselenler" id="trending" active={activeCategory === 'trending'} onClick={setActiveCategory} />
            <CategoryPill icon={Gamepad2} label="Oyun" id="gaming" active={activeCategory === 'gaming'} onClick={setActiveCategory} />
            <CategoryPill icon={Music} label="Müzik" id="music" active={activeCategory === 'music'} onClick={setActiveCategory} />
            <CategoryPill icon={Code} label="Teknoloji" id="tech" active={activeCategory === 'tech'} onClick={setActiveCategory} />
            <CategoryPill icon={Globe} label="Eğitim" id="edu" active={activeCategory === 'edu'} onClick={setActiveCategory} />
          </div>

          {/* Featured Section */}
          {!searchTerm && activeCategory === 'home' && (
            <div className="space-y-6">
               <div className="flex items-center gap-2 mb-4">
                  <Sparkles size={20} className="text-yellow-400 fill-yellow-400" />
                  <h2 className="text-xl font-bold text-white tracking-wide">ÖNE ÇIKANLAR</h2>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Featured Large Card 1 */}
                  <div 
                    onClick={() => exploreServers[0] && handlePreview(exploreServers[0])}
                    className="relative h-64 rounded-[32px] overflow-hidden cursor-pointer group border border-white/10 shadow-2xl"
                  >
                     <img src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="" />
                     <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-90" />
                     <div className="absolute bottom-0 left-0 p-8">
                        <div className="bg-primary/90 text-white text-xs font-bold px-3 py-1 rounded-full w-fit mb-3 backdrop-blur-md">EDITORS CHOICE</div>
                        <h3 className="text-3xl font-black text-white mb-2 leading-none">Rift Developers</h3>
                        <p className="text-foreground-secondary text-sm line-clamp-2 max-w-md">Resmi Rift geliştirici topluluğu. Geleceği birlikte inşa ediyoruz.</p>
                     </div>
                  </div>

                  {/* Featured Large Card 2 */}
                  <div 
                    onClick={() => exploreServers[1] && handlePreview(exploreServers[1])}
                    className="relative h-64 rounded-[32px] overflow-hidden cursor-pointer group border border-white/10 shadow-2xl"
                  >
                     <img src="https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="" />
                     <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-90" />
                     <div className="absolute bottom-0 left-0 p-8">
                        <div className="bg-purple-500/90 text-white text-xs font-bold px-3 py-1 rounded-full w-fit mb-3 backdrop-blur-md">POPULAR</div>
                        <h3 className="text-3xl font-black text-white mb-2 leading-none">Cyberpunk Vibes</h3>
                        <p className="text-foreground-secondary text-sm line-clamp-2 max-w-md">Synthwave, neon ışıklar ve fütüristik sohbetler.</p>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {/* Server Grid */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Zap className="text-primary fill-primary" size={20} />
              {searchTerm ? 'Arama Sonuçları' : 'Keşfetmeye Başla'}
            </h2>
            
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 size={40} className="animate-spin text-primary" />
                <p className="text-foreground-muted text-sm animate-pulse">Evren taranıyor...</p>
              </div>
            ) : filteredServers.length === 0 ? (
              <div className="text-center py-20 text-foreground-faint">
                <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                   <Compass size={40} className="opacity-50" />
                </div>
                <p className="text-lg">Aradığınız kriterlere uygun sunucu bulunamadı.</p>
                <Button variant="ghost" className="mt-4" onClick={() => setSearchTerm('')}>Aramayı Temizle</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredServers.map((server, idx) => (
                  <motion.div
                    key={server.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * idx }}
                  >
                    <ServerCard 
                      server={server} 
                      onClick={() => handlePreview(server)}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Mock */}
          <div className="pt-20 border-t border-white/5 text-center">
            <h3 className="text-white font-bold mb-2">Kendi Topluluğunu Kur</h3>
            <p className="text-foreground-muted text-sm mb-6">Maceraya sıfırdan başla ve kendi kurallarını koy.</p>
            <Button size="lg" className="px-8 shadow-xl shadow-primary/20">Sunucu Oluştur</Button>
            <p className="text-foreground-faint text-xs mt-10 font-mono">RIFT NETWORK © 2025</p>
          </div>

        </div>
      </div>
    </div>
  );
};

const CategoryPill = ({ icon: Icon, label, id, active, onClick }: any) => (
  <button
    onClick={() => onClick(id)}
    className={`
      flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all whitespace-nowrap
      ${active 
        ? 'bg-white text-black shadow-lg shadow-white/10 scale-105' 
        : 'bg-white/5 text-foreground-secondary hover:bg-white/10 hover:text-white border border-white/5'}
    `}
  >
    <Icon size={16} />
    {label}
  </button>
);

export default ExplorePage;