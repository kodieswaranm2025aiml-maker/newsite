import { ChevronDown, LayoutDashboard, LogOut, Menu as MenuIcon, Package, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/menu', label: 'Menu' },
  { to: '/recommend', label: 'AI Budget Combos', icon: Sparkles },
];

export const Logo = ({ to = '/' }) => (
  <Link to={to} className="flex items-center gap-2">
    <img src="/favicon.svg" alt="" className="h-9 w-9" />
    <span className="font-display text-xl font-bold leading-none">
      Campus<span className="text-brand-600">Canteen</span>
    </span>
  </Link>
);

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false);
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const doLogout = () => {
    logout();
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-700 hover:bg-ink-100'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/90 backdrop-blur">
      <nav className="container-app flex h-16 items-center justify-between gap-4">
        <Logo />

        <div className="hidden items-center gap-1 md:flex">
          {links.map(({ to, label, end, icon: Icon }) => (
            <NavLink key={to} to={to} end={end} className={navClass}>
              {Icon && <Icon className="h-4 w-4" />}
              {label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {!isAdmin && (
            <Link to="/cart" className="btn-ghost relative p-2.5" aria-label={`Cart, ${count} items`}>
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <div className="relative hidden md:block" ref={menuRef}>
              <button className="btn-ghost gap-2 px-2" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                  {user.name?.[0]?.toUpperCase()}
                </span>
                <span className="max-w-[8rem] truncate">{user.name.split(' ')[0]}</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {menu && (
                <div className="card absolute right-0 mt-2 w-52 overflow-hidden p-1.5 animate-fade-up">
                  {isAdmin && (
                    <Link to="/admin" className="btn-ghost w-full justify-start">
                      <LayoutDashboard className="h-4 w-4" /> Admin dashboard
                    </Link>
                  )}
                  <Link to="/orders" className="btn-ghost w-full justify-start">
                    <Package className="h-4 w-4" /> My orders
                  </Link>
                  <Link to="/profile" className="btn-ghost w-full justify-start">
                    <User className="h-4 w-4" /> Profile
                  </Link>
                  <button onClick={doLogout} className="btn-ghost w-full justify-start text-red-600 hover:bg-red-50">
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/register" className="btn-primary">Sign up</Link>
            </div>
          )}

          <button className="btn-ghost p-2.5 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-ink-100 bg-white md:hidden animate-fade-up">
          <div className="container-app flex flex-col gap-1 py-3">
            {links.map(({ to, label, end, icon: Icon }) => (
              <NavLink key={to} to={to} end={end} className={navClass}>
                {Icon && <Icon className="h-4 w-4" />}
                {label}
              </NavLink>
            ))}
            {user ? (
              <>
                {isAdmin && <NavLink to="/admin" className={navClass}>Admin dashboard</NavLink>}
                <NavLink to="/orders" className={navClass}>My orders</NavLink>
                <NavLink to="/profile" className={navClass}>Profile</NavLink>
                <button onClick={doLogout} className="rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50">
                  Log out
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/login" className="btn-secondary">Log in</Link>
                <Link to="/register" className="btn-primary">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
