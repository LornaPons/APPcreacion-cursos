import React, { useState, useEffect } from 'react';
import { generatePillars, generateVariations, generateCourse } from './services/geminiService';
import { getHistory, saveCourseToHistory, deleteFromHistory, clearHistory } from './services/storageService';
import { Pillar, Variation, Course, AppStep, SavedCourse, UserIntent, DifficultyLevel } from './types';
import { Button } from './components/Button';
import { CourseViewer } from './components/CourseViewer';
import { Sparkles, ArrowRight, Layers, Layout, AlertTriangle, Loader2, Search, Trash2, Calendar, ChevronRight, GraduationCap, School, Download, BarChart, Library, Plus } from 'lucide-react';

const App = () => {
  const [view, setView] = useState<'generator' | 'library'>('generator');
  const [step, setStep] = useState<AppStep>('topic');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [intent, setIntent] = useState<UserIntent>('teach');
  const [level, setLevel] = useState<DifficultyLevel>('beginner');
  const [topic, setTopic] = useState('');
  const [pillars, setPillars] = useState<Pillar[]>([]);
  const [selectedPillar, setSelectedPillar] = useState<Pillar | null>(null);
  const [variations, setVariations] = useState<Variation[]>([]);
  const [course, setCourse] = useState<Course | null>(null);
  const [history, setHistory] = useState<SavedCourse[]>([]);
  const [isViewingHistory, setIsViewingHistory] = useState(false);

  useEffect(() => { setHistory(getHistory()); }, []);

  const handleTopicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true); setError(null);
    try {
      const data = await generatePillars(topic, intent, level);
      setPillars(data); setStep('pillars');
    } catch { setError("Error al generar pilares."); } finally { setLoading(false); }
  };

  const handlePillarSelect = async (pillar: Pillar) => {
    setSelectedPillar(pillar); setLoading(true); setError(null);
    try {
      const data = await generateVariations(pillar.title);
      setVariations(data); setStep('variations');
    } catch { setError("Error al generar variaciones."); } finally { setLoading(false); }
  };

  const handleVariationSelect = async (variation: Variation) => {
    setLoading(true); setError(null);
    try {
      const data = await generateCourse(variation.title);
      setCourse(data);
      const newItem = saveCourseToHistory(data, topic);
      setHistory(prev => [newItem, ...prev]);
      setStep('course');
    } catch { setError("Error al crear el curso."); } finally { setLoading(false); }
  };

  const handleNewStrategy = () => { setView('generator'); setStep('topic'); setTopic(''); setCourse(null); setPillars([]); setVariations([]); setIsViewingHistory(false); };
  const handleOpenHistory = (item: SavedCourse) => { setCourse(item.course); setTopic(item.originalTopic); setIsViewingHistory(true); setView('generator'); setStep('course'); };
  const handleBack = () => { if (isViewingHistory) { handleNewStrategy(); setView('library'); } else if (step==='course') setStep('variations'); else if (step==='variations') setStep('pillars'); else if (step==='pillars') setStep('topic'); };

  const handleDownloadPillars = () => { const h=`<!DOCTYPE html><html><body><h1>Estrategia: ${topic}</h1>${pillars.map(p=>`<h3>${p.title}</h3><p>${p.description}</p>`).join('')}</body></html>`; const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([h],{type:'text/html'})); a.download=`Estrategia.html`; document.body.appendChild(a); a.click(); };
  const handleDownloadVariations = () => { if(!selectedPillar) return; const h=`<!DOCTYPE html><html><body><h1>${selectedPillar.title}</h1>${variations.map(v=>`<h4>${v.title}</h4><p>${v.focus}</p>`).join('')}</body></html>`; const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([h],{type:'text/html'})); a.download=`Opciones.html`; document.body.appendChild(a); a.click(); };

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="text-center"><Loader2 size={64} className="text-teal-600 animate-spin mx-auto mb-4" /><h2 className="text-2xl font-bold text-slate-800">Generando contenido experto...</h2></div></div>;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <nav className="bg-slate-900 sticky top-0 z-50 shadow-lg px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={handleNewStrategy}><div className="bg-teal-500 p-2 rounded-xl group-hover:bg-teal-400 transition-colors"><Sparkles size={24} className="text-white" /></div><span className="font-bold text-xl text-white block">CursoAPP</span><span className="text-xs text-slate-400 font-medium tracking-wide">MENTOR IA</span></div>
        <div className="flex bg-slate-800/50 p-1 rounded-xl"><button onClick={handleNewStrategy} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${view==='generator'?'bg-teal-500 text-white shadow-lg':'text-slate-400 hover:text-white'}`}><Plus size={16}/> Nueva</button><button onClick={() => setView('library')} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${view==='library'?'bg-teal-500 text-white shadow-lg':'text-slate-400 hover:text-white'}`}><Library size={16}/> Historial</button></div>
      </nav>

      <main className="w-full">
        {error && <div className="max-w-4xl mx-auto mt-8 p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-3"><AlertTriangle /> {error}</div>}
        
        {view === 'generator' && (
          <>
            {step === 'topic' && (
              <div className="relative min-h-[calc(100vh-80px)] flex items-center justify-center overflow-hidden">
                 <div className="absolute inset-0 z-0"><img src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=2070" className="w-full h-full object-cover" /><div className="absolute inset-0 bg-white/40 backdrop-blur-[2px]"></div></div>
                 <div className="relative z-10 w-full max-w-4xl px-6 flex flex-col items-center text-center">
                    <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-2 leading-snug py-3">Construye tu <span className="text-teal-600">Curso Ideal</span></h1>
                    <p className="text-2xl text-slate-800 font-bold mb-6 max-w-3xl">Define tu objetivo y deja que la IA estructure el contenido y actividades por ti.</p>
                    <div className="w-full bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-2xl border border-white/60">
                      <div className="flex flex-col gap-6 mb-6">
                         <div className="grid grid-cols-2 gap-4">
                            <button onClick={() => setIntent('teach')} className={`py-4 rounded-2xl border-2 flex flex-col items-center gap-2 ${intent==='teach'?'border-teal-500 bg-teal-50 text-teal-700 shadow-md':'border-slate-200 text-slate-400'}`}><School size={28}/><span className="font-bold">Quiero Enseñar</span></button>
                            <button onClick={() => setIntent('learn')} className={`py-4 rounded-2xl border-2 flex flex-col items-center gap-2 ${intent==='learn'?'border-teal-500 bg-teal-50 text-teal-700 shadow-md':'border-slate-200 text-slate-400'}`}><GraduationCap size={28}/><span className="font-bold">Quiero Aprender</span></button>
                         </div>
                         <div><label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block text-left pl-1">Nivel de Profundidad</label><div className="grid grid-cols-3 gap-3 bg-slate-100 p-1.5 rounded-xl">{['beginner','intermediate','advanced'].map(l => <button key={l} onClick={() => setLevel(l as DifficultyLevel)} className={`py-2 rounded-lg text-sm font-bold ${level===l?'bg-white text-slate-900 shadow-md':'text-slate-400'}`}>{l==='beginner'?'Básico':l==='intermediate'?'Medio':'Avanzado'}</button>)}</div></div>
                      </div>
                      <form onSubmit={handleTopicSubmit} className="relative mt-2">
                         <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block text-left pl-1">TEMA O CONTENIDO A DESARROLLAR</label>
                         <div className="relative"><div className="absolute left-0 top-1/2 -translate-y-1/2 text-teal-500 pl-4 w-12 flex justify-center"><Search size={20} /></div><input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Ej: Marketing Digital, Python..." className="w-full h-14 pl-12 pr-6 rounded-2xl bg-slate-50 border-2 border-slate-200 focus:border-teal-500 outline-none text-lg font-bold text-slate-900" autoFocus /></div>
                         <div className="mt-6"><Button size="lg" fullWidth disabled={!topic.trim()} className="h-14 text-lg rounded-2xl shadow-xl shadow-teal-200">Generar Estrategia <ArrowRight size={20} /></Button></div>
                      </form>
                    </div>
                 </div>
              </div>
            )}
            {step === 'pillars' && (
              <div className="max-w-7xl mx-auto px-6 py-12">
                 <div className="mb-10 flex justify-between items-end"><div className="space-y-2"><Button variant="ghost" onClick={handleBack} className="pl-0 text-slate-400"><ChevronRight size={16} className="rotate-180"/> Cambiar Tema</Button><h2 className="text-3xl font-black">10 Temas Pilar</h2></div><Button variant="outline" onClick={handleDownloadPillars}><Download size={18} /> Descargar</Button></div>
                 <div className="grid md:grid-cols-2 gap-6">{pillars.map(p => <button key={p.id} onClick={() => handlePillarSelect(p)} className="text-left bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:border-teal-400 hover:shadow-lg transition-all group flex gap-5"><div className="bg-slate-50 p-4 rounded-2xl group-hover:bg-teal-500 group-hover:text-white transition-colors"><Layers size={24}/></div><div><h3 className="text-xl font-bold mb-2 group-hover:text-teal-600">{p.title}</h3><p className="text-slate-500 text-sm">{p.description}</p></div></button>)}</div>
              </div>
            )}
            {step === 'variations' && selectedPillar && (
              <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="mb-10 flex justify-between items-end"><div className="space-y-2"><Button variant="ghost" onClick={handleBack} className="pl-0 text-slate-400"><ChevronRight size={16} className="rotate-180"/> Volver</Button><h2 className="text-3xl font-black">Elige el Enfoque</h2><p className="text-slate-500">Pilar: {selectedPillar.title}</p></div><Button variant="outline" onClick={handleDownloadVariations}><Download size={18} /> Descargar</Button></div>
                 <div className="grid md:grid-cols-2 gap-5">{variations.map((v,i) => <button key={v.id} onClick={() => handleVariationSelect(v)} className="bg-white p-6 rounded-3xl border border-slate-100 hover:border-teal-500 hover:shadow-xl transition-all text-left group relative overflow-hidden"><div className="absolute left-0 top-0 bottom-0 w-2 bg-slate-100 group-hover:bg-teal-500 transition-colors"></div><div className="pl-4"><div className="flex justify-between mb-3"><span className="text-xs font-bold text-slate-400 uppercase">Opción {i+1}</span><Layout size={20} className="text-slate-200 group-hover:text-teal-500"/></div><h3 className="font-bold text-xl mb-2 group-hover:text-teal-600">{v.title}</h3><div className="inline-flex items-center gap-1 px-3 py-1 bg-slate-50 rounded-full text-xs font-bold text-slate-600 group-hover:bg-teal-50 group-hover:text-teal-700"><BarChart size={12}/>{v.focus}</div></div></button>)}</div>
              </div>
            )}
            {step === 'course' && course && <div className="max-w-7xl mx-auto px-6 py-12"><CourseViewer course={course} onBack={handleBack} isHistoryMode={isViewingHistory} /></div>}
          </>
        )}

        {view === 'library' && (
           <div className="max-w-7xl mx-auto px-6 py-12 animate-fade-in">
              <div className="flex justify-between items-center mb-8 pb-8 border-b border-slate-200"><div><h2 className="text-3xl font-black">Biblioteca</h2><p className="text-slate-500 mt-2">Tus estrategias guardadas.</p></div>{history.length > 0 && <Button variant="danger" size="sm" onClick={() => {if(confirm("¿Borrar todo?")){clearHistory();setHistory([])}}}><Trash2 size={16} /> Borrar Todo</Button>}</div>
              {history.length === 0 ? <div className="text-center py-20 bg-white rounded-[2rem] border border-dashed border-slate-200"><Library size={32} className="mx-auto mb-4 text-slate-300"/><h3 className="text-xl font-bold text-slate-700">Vacío</h3><Button onClick={handleNewStrategy} className="mt-4">Crear Nueva</Button></div> : <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{history.map(item => <div key={item.id} onClick={() => handleOpenHistory(item)} className="group bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer relative overflow-hidden"><div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-400 to-blue-500"></div><div className="flex justify-between mb-4"><span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100 text-slate-600">{item.originalTopic}</span><button onClick={(e) => {e.stopPropagation(); if(confirm("¿Eliminar?")) setHistory(deleteFromHistory(item.id))}} className="text-slate-300 hover:text-red-500"><Trash2 size={16}/></button></div><h4 className="font-bold text-slate-900 mb-2 group-hover:text-teal-600 line-clamp-2 min-h-[3rem]">{item.course.title}</h4><div className="flex justify-between text-xs text-slate-400 mt-4 pt-4 border-t border-slate-50"><span>{new Date(item.timestamp).toLocaleDateString()}</span><span className="font-bold text-teal-600 opacity-0 group-hover:opacity-100 transition-opacity">Abrir -></span></div></div>)}</div>}
           </div>
        )}
      </main>
    </div>
  );
};

export default App;