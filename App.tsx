
import React, { useState, useEffect } from 'react';
import { ViewType, EventRecord, User } from './types';
import { storageService } from './services/storageService';
import { EventForm } from './components/EventForm';
import { EventList } from './components/EventList';
import { EventDetail } from './components/EventDetail';
import { LoginForm } from './components/LoginForm';
import { AdminSettings } from './components/AdminSettings';
import { Calendar } from './components/Calendar';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewType>('dashboard');
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventRecord | undefined>(undefined);
  const [editingEvent, setEditingEvent] = useState<EventRecord | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setEvents(storageService.getEvents());
  }, []);

  const handleLogin = (user: User) => setCurrentUser(user);
  const handleLogout = () => { setCurrentUser(null); setView('dashboard'); setSelectedEvent(undefined); };

  const handleSaveEvent = (event: EventRecord) => {
    storageService.saveEvent(event);
    setEvents(storageService.getEvents());
    setView('dashboard');
    setEditingEvent(undefined);
    setSelectedEvent(undefined);
  };

  const handleDeleteEvent = (id: string) => {
    if (window.confirm('¿Borrar registro operativo?')) {
      storageService.deleteEvent(id);
      setEvents(storageService.getEvents());
      setView('dashboard');
      setSelectedEvent(undefined);
    }
  };

  const filteredEvents = (currentUser?.role === 'admin' 
    ? events 
    : events.filter(e => e.staff?.some(s => s.name.toLowerCase().includes(currentUser?.name.toLowerCase() || ''))))
    .filter(e => 
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      e.orderNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const handleCalendarEventClick = (event: EventRecord) => {
    setSelectedEvent(event);
    setView('detail');
  };

  if (!currentUser) return <LoginForm onLogin={handleLogin} />;

  const NavItem = ({ target, label, icon, adminOnly = false }: { target: ViewType, label: string, icon: string, adminOnly?: boolean }) => {
    if (adminOnly && currentUser.role !== 'admin') return null;
    const active = view === target;
    return (
      <button 
        onClick={() => { setView(target); setSelectedEvent(undefined); setEditingEvent(undefined); }} 
        className={`flex flex-col lg:flex-row items-center gap-1 lg:gap-4 py-2 lg:py-4 lg:px-5 rounded-2xl transition-all font-black text-[9px] lg:text-[11px] uppercase tracking-widest flex-1 lg:flex-none ${active ? 'text-red-500 lg:bg-zinc-800 lg:text-white shadow-xl lg:border lg:border-zinc-700' : 'text-zinc-500 hover:text-white lg:hover:bg-zinc-900'}`}
      >
        <span className="text-xl lg:text-base">{icon}</span>
        <span className="lg:block">{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#09090b] text-zinc-100 pb-20 lg:pb-0">
      {/* Sidebar Desktop */}
      <nav className="w-72 bg-[#0c0c0e] border-r border-zinc-800/50 p-8 flex flex-col gap-10 hidden lg:flex shrink-0 no-print">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView('dashboard')}>
          <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-[0_0_20px_rgba(220,38,38,0.3)] group-hover:scale-110 transition-transform italic">CV</div>
          <div className="leading-none">
            <span className="block text-white font-black text-xl tracking-tighter uppercase italic">CONGRESS</span>
            <span className="text-[10px] text-zinc-500 font-bold tracking-widest uppercase">CCTV/VMIX</span>
          </div>
        </div>

        <div className="space-y-3">
          <NavItem target="dashboard" label="Panel" icon="●" />
          <NavItem target="create" label="Nueva Carga" icon="+" adminOnly />
          <NavItem target="settings" label="Bases" icon="⚙" adminOnly />
        </div>

        <div className="mt-auto pt-6 border-t border-zinc-800/50">
          <div className="flex items-center gap-3 mb-6 bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800/50">
            <div className="w-10 h-10 rounded-xl bg-red-600/10 flex items-center justify-center text-red-500 font-black border border-red-500/20">{currentUser.name[0]}</div>
            <div className="truncate">
              <p className="text-xs font-black text-white truncate w-32">{currentUser.name}</p>
              <p className="text-[9px] uppercase font-bold text-zinc-500">{currentUser.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full py-4 bg-zinc-900 text-zinc-400 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all border border-zinc-800">Salir</button>
        </div>
      </nav>

      {/* Bottom Nav Mobile */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-20 glass border-t border-zinc-800/50 z-50 flex items-center px-4 no-print">
        <NavItem target="dashboard" label="Panel" icon="🏠" />
        <NavItem target="create" label="Carga" icon="➕" adminOnly />
        <NavItem target="settings" label="Bases" icon="⚙️" adminOnly />
        <button onClick={handleLogout} className="flex flex-col items-center gap-1 py-2 text-zinc-500 font-black text-[9px] uppercase tracking-widest flex-1">
          <span className="text-xl">🚪</span> Salir
        </button>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 z-20 glass border-b border-zinc-800/50 px-6 lg:px-10 py-4 lg:py-6 flex flex-col lg:flex-row justify-between items-center gap-4 no-print">
          <div className="flex items-center gap-4 lg:gap-8 w-full lg:w-auto">
             <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-red-600 animate-pulse"></div>
                <h1 className="text-[9px] lg:text-xs font-black text-zinc-400 uppercase tracking-[0.4em] italic">Online</h1>
             </div>
             {view === 'dashboard' && (
               <div className="relative flex-1 lg:max-w-md">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 text-xs">🔍</span>
                  <input 
                    type="text" 
                    placeholder="BUSCAR..." 
                    className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-[9px] lg:text-[10px] font-black uppercase tracking-widest text-white focus:border-red-600 outline-none transition-all italic"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
             )}
          </div>
          <div className="hidden lg:flex text-[10px] font-black uppercase tracking-widest text-zinc-500 gap-6">
            <span>Latam-HQ</span>
            <span className="text-zinc-700">|</span>
            <span>Uptime: 99.9%</span>
          </div>
        </header>

        <div className="p-4 lg:p-10 max-w-[1700px] mx-auto space-y-10 lg:space-y-16">
          {view === 'dashboard' && (
            <div className="space-y-10 lg:space-y-16">
              <section className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="px-2">
                  <h2 className="text-4xl lg:text-6xl font-black text-white tracking-tighter uppercase italic leading-none">Calendario<br/><span className="text-red-600">Global</span></h2>
                </div>
                <Calendar events={filteredEvents} onEventClick={handleCalendarEventClick} />
              </section>

              <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 lg:gap-12">
                <div className="xl:col-span-3 space-y-8 lg:space-y-10">
                  <h2 className="text-2xl lg:text-4xl font-black text-white tracking-tighter uppercase italic px-2">Cronograma <span className="text-zinc-700">Detallado</span></h2>
                  <EventList events={filteredEvents} user={currentUser} onView={e => { setSelectedEvent(e); setView('detail'); }} onEdit={e => { setEditingEvent(e); setView('create'); }} onDelete={handleDeleteEvent} />
                </div>
                
                <div className="space-y-8 no-print hidden lg:block">
                   <div className="bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-800 shadow-2xl space-y-8">
                      <h3 className="text-xs font-black uppercase tracking-widest text-red-500 italic">Métricas de Red</h3>
                      <div className="space-y-6">
                        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
                          <p className="text-[10px] uppercase font-black text-zinc-500">Operaciones</p>
                          <p className="text-3xl font-black text-white">{filteredEvents.length}</p>
                        </div>
                        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
                          <p className="text-[10px] uppercase font-black text-zinc-500">Planificación</p>
                          <p className="text-3xl font-black text-orange-500">{filteredEvents.filter(e => e.status === 'planificación').length}</p>
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="text-[10px] uppercase font-black text-zinc-500">Confirmados</p>
                          <p className="text-3xl font-black text-red-600">{filteredEvents.filter(e => e.status === 'confirmado').length}</p>
                        </div>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          )}

          {view === 'settings' && currentUser.role === 'admin' && <AdminSettings />}
          {view === 'detail' && selectedEvent && <EventDetail event={selectedEvent} user={currentUser} onBack={() => setView('dashboard')} onEdit={() => { setEditingEvent(selectedEvent); setView('create'); }} onDelete={() => handleDeleteEvent(selectedEvent.id)} />}
          {view === 'create' && currentUser.role === 'admin' && <EventForm onSave={handleSaveEvent} onCancel={() => setView('dashboard')} initialData={editingEvent} />}
        </div>
      </main>
    </div>
  );
};

export default App;
