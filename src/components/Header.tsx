import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { name: t('header.home'),     id: 'home' },
    { name: t('header.about'),    id: 'about' },
    { name: t('header.projects'), id: 'projects' },
    { name: t('header.skills'),   id: 'skills' },
    { name: t('header.contact'),  id: 'contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${
        isScrolled ? 'py-4 bg-[#050b14]/80 backdrop-blur-md shadow-[0_4px_30px_rgba(0,0,0,0.5)] border-accent/10' : 'py-6 bg-transparent border-transparent'
      }`}
    >
      <div className="max-w-[1800px] mx-auto px-5 md:px-8 lg:px-12 flex items-center justify-between gap-4">
        {/* Logo */}
        <a href="#" aria-label="Lucas Gomes" className="flex items-center gap-3 text-2xl font-bold tracking-tighter text-white whitespace-nowrap drop-shadow-[0_0_10px_rgba(0,229,204,0.3)]">
          <Logo size={36} />
          <span>Lucas <span className="text-accent">Gomes</span></span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-8">
          {navLinks.map((link) => (
            <button
              key={link.name}
              onClick={() => scrollTo(link.id)}
              className="text-sm font-medium whitespace-nowrap text-blue-100/80 hover:text-accent transition-colors relative group bg-transparent border-0 cursor-pointer"
            >
              {link.name}
              <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-accent transition-all duration-300 group-hover:w-full"></span>
            </button>
          ))}
          
          <div className="pl-4 border-l border-white/10">
             <LanguageSwitcher />
          </div>
        </nav>

        {/* Mobile Menu Controls */}
        <div className="flex md:hidden items-center gap-4">
          <LanguageSwitcher />
          <button
            className="text-white hover:text-accent transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 glass border-t border-white/5 flex flex-col items-center py-8 gap-6 shadow-2xl animate-fade-in bg-[#050b14]/95 backdrop-blur-xl">
          {navLinks.map((link) => (
            <button
              key={link.name}
              onClick={() => scrollTo(link.id)}
              className="text-lg font-medium text-cyan-50/90 hover:text-accent transition-colors drop-shadow-md bg-transparent border-0 cursor-pointer"
            >
              {link.name}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}

