// RISK: 🟢 LOW
import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Twitter, Github, MessageCircle } from 'lucide-react';

const footerLinks = {
    product: {
        title: 'Ürün',
        links: [
            { label: 'Özellikler', href: '#features' },
            { label: 'Fiyatlandırma', href: '#pricing' },
            { label: 'İndirmeler', href: '#downloads' },
            { label: 'Changelog', href: '#changelog' },
        ],
    },
    company: {
        title: 'Şirket',
        links: [
            { label: 'Hakkımızda', href: '#about' },
            { label: 'Kariyer', href: '#careers' },
            { label: 'Blog', href: '#blog' },
            { label: 'Basın', href: '#press' },
        ],
    },
    resources: {
        title: 'Kaynaklar',
        links: [
            { label: 'Destek', href: '#support' },
            { label: 'Dokümantasyon', href: '#docs' },
            { label: 'API', href: '#api' },
            { label: 'Durum', href: '#status' },
        ],
    },
    social: {
        title: 'Sosyal',
        icons: [
            { icon: <Twitter size={20} />, href: '#twitter', label: 'Twitter' },
            { icon: <MessageCircle size={20} />, href: '#discord', label: 'Discord' },
            { icon: <Github size={20} />, href: '#github', label: 'GitHub' },
        ],
    },
};

const LandingFooter: React.FC = () => {
    return (
        <footer className="relative py-16 px-6 border-t border-border/30 bg-background">
            <div className="max-w-7xl mx-auto">
                {/* Main Footer Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12 mb-12">
                    {/* Brand Column */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="col-span-2 md:col-span-4 lg:col-span-1"
                    >
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 rounded-xl bg-primary/20">
                                <Zap size={20} className="text-primary fill-primary/50" />
                            </div>
                            <span className="text-xl font-bold tracking-tight">RIFT</span>
                        </div>
                        <p className="text-sm text-muted-foreground max-w-xs mb-6">
                            Yeni nesil iletişim platformu. Oyuncular ve yaratıcılar için tasarlandı.
                        </p>

                        {/* Social Icons */}
                        <div className="flex items-center gap-3">
                            {footerLinks.social.icons.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.href}
                                    aria-label={social.label}
                                    className="p-2 rounded-lg bg-foreground/5 text-foreground/60 hover:bg-foreground/10 hover:text-foreground transition-colors duration-200"
                                >
                                    {social.icon}
                                </a>
                            ))}
                        </div>
                    </motion.div>

                    {/* Link Columns */}
                    {(['product', 'company', 'resources'] as const).map((key, index) => (
                        <motion.div
                            key={key}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.1 * (index + 1) }}
                        >
                            <h4 className="text-sm font-semibold text-foreground mb-4">
                                {footerLinks[key].title}
                            </h4>
                            <ul className="space-y-3">
                                {footerLinks[key].links.map((link) => (
                                    <li key={link.label}>
                                        <a
                                            href={link.href}
                                            className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                                        >
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>

                {/* Bottom Bar */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="pt-8 border-t border-border/30 flex flex-col md:flex-row justify-between items-center gap-4"
                >
                    <p className="text-sm text-muted-foreground">
                        © {new Date().getFullYear()} RiftChat. Tüm hakları saklıdır.
                    </p>
                    <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <a href="#privacy" className="hover:text-foreground transition-colors">
                            Gizlilik Politikası
                        </a>
                        <a href="#terms" className="hover:text-foreground transition-colors">
                            Kullanım Şartları
                        </a>
                        <a href="#cookies" className="hover:text-foreground transition-colors">
                            Çerez Politikası
                        </a>
                    </div>
                </motion.div>
            </div>
        </footer>
    );
};

export default LandingFooter;
