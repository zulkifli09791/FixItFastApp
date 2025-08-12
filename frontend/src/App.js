import React, { useEffect, useMemo, useState } from "react";
import "./index.css";
import { Button } from "./components/ui/button.jsx";
import { Input } from "./components/ui/input.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card.jsx";
import { Badge } from "./components/ui/badge.jsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs.jsx";
import { Avatar, AvatarFallback, AvatarImage } from "./components/ui/avatar.jsx";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./components/ui/dropdown-menu.jsx";
import { Slider } from "./components/ui/slider.jsx";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./components/ui/sheet.jsx";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./components/ui/tooltip.jsx";
import { Toaster } from "./components/ui/toaster.jsx";
import { useToast } from "./hooks/use-toast.js";
import { JobsAPI, NotifsAPI, MsgAPI } from "./lib/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select.jsx";
import { Bell, Search, MapPin, Star, Filter, Phone, SendHorizontal, MessageCircle, CreditCard, ShieldCheck, Banknote } from "lucide-react";

const currency = n => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n || 0);
const getUserId = () => {
  const KEY = "ff_user_id";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = `U-${Math.random().toString(36).slice(2, 8)}${Date.now().toString().slice(-3)}`;
    localStorage.setItem(KEY, id);
  }
  return id;
};

const CATEGORIES = [
  "Elektrikal",
  "Plumbing",
  "Tukang Bangunan",
  "AC & Refrigerasi",
  "Kebersihan",
  "IT & Networking",
  "Pindahan",
  "Lainnya"
];

function Header({ notifCount, onSearch, openNotifs }) {
  return (
    <header className="sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-white/60 bg-white/70 border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <div className="font-extrabold text-xl tracking-tight">Fixit<span className="text-teal-500">Fast</span></div>
        <div className="hidden md:flex items-center gap-2 ml-6 flex-1">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input onChange={e => onSearch(e.target.value)} placeholder="Cari layanan, kategori, atau lokasi" className="pl-9" />
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {notifCount > 0 && <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-teal-500 text-white text-xs grid place-content-center">{notifCount}</span>}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifikasi</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {openNotifs}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

function Hero({ scrollToPost }) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-800" />
      <div className="absolute -top-24 -right-24 h-96 w-96 bg-teal-500/20 blur-3xl rounded-full" />
      <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 text-white">
        <div className="max-w-2xl">
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">Solusi Cepat &amp; Tepat untuk Semua Kebutuhan Anda</h1>
          <p className="mt-3 text-white/80">Temukan penyedia jasa tepercaya atau posting kebutuhan Anda. Chat via WhatsApp dalam sekali klik.</p>
          <div className="mt-6 flex gap-3">
            <Button onClick={scrollToPost} className="bg-teal-500 hover:bg-teal-600 text-white">Post a Job</Button>
            <a href="#listings"><Button variant="secondary" className="bg-white text-slate-900 hover:bg-slate-100">Jelajahi Pekerjaan</Button></a>
          </div>
          <div className="mt-8 flex items-center gap-6 text-white/70">
            <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5" /> Aman &amp; Terpercaya</div>
            <div className="flex items-center gap-2"><CreditCard className="h-5 w-5" /> Metode bayar fleksibel</div>
            <div className="flex items-center gap-2"><MessageCircle className="h-5 w-5" /> WhatsApp instan</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PostJob({ onPosted }) {
  const [form, setForm] = useState({ title: "", category: "", budget: "", urgency: "Sedang", location: "", whatsapp: "" });
  const handle = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <section id="post" className="max-w-6xl mx-auto px-4 py-12">
      <div className="grid md:grid-cols-2 gap-6 items-start">
        <Card>
          <CardHeader>
            <CardTitle>Post a Job</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input value={form.title} onChange={e => handle("title", e.target.value)} placeholder="Judul kebutuhan (contoh: Perbaikan AC)" />
            <div className="grid grid-cols-2 gap-3">
              <Select value={form.category} onValueChange={v => handle("category", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Kategori" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input type="number" value={form.budget} onChange={e => handle("budget", e.target.value)} placeholder="Budget (IDR)" />
              <Select value={form.urgency} onValueChange={v => handle("urgency", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Urgensi" />
                </SelectTrigger>
                <SelectContent>
                  {['Rendah','Sedang','Tinggi'].map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Input value={form.location} onChange={e => handle("location", e.target.value)} placeholder="Lokasi (contoh: Kemang, Jakarta)" />
            <div className="flex gap-3">
              <Input value={form.whatsapp} onChange={e => handle("whatsapp", e.target.value)} placeholder="Nomor WhatsApp (contoh: +62812xxxx)" />
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a target="_blank" rel="noreferrer" href={`https://wa.me/${(form.whatsapp || "+6280000000000").replace(/[^\d]/g, "")}`}>
                      <Button type="button" variant="secondary" className="gap-2"><Phone className="h-4 w-4" /> Test WA</Button>
                    </a>
                  </TooltipTrigger>
                  <TooltipContent>Uji tautan WhatsApp</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <Button onClick={() => onPosted(form)} className="bg-teal-600 hover:bg-teal-700">Publikasikan</Button>
            <p className="text-sm text-muted-foreground">Catatan: peta &amp; pengiriman backend akan diintegrasikan kemudian.</p>
          </CardContent>
        </Card>
        <Card className="min-h-64">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5 text-teal-600" /> Map Preview (Mock)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 rounded-md bg-gradient-to-br from-slate-200 to-slate-100 border relative overflow-hidden">
              <div className="absolute inset-6 grid grid-cols-6 grid-rows-4 gap-2 opacity-50">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div key={i} className="bg-slate-300/60 rounded" />
                ))}
              </div>
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="h-6 w-6 bg-teal-600 rounded-full shadow-lg shadow-teal-600/30 animate-bounce" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function StarRating({ value }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`h-4 w-4 ${i < full ? "text-yellow-400 fill-yellow-400" : half && i === full ? "text-yellow-300/70" : "text-slate-300"}`} />
      ))}
      <span className="text-xs text-muted-foreground ml-1">{Number(value).toFixed(1)}</span>
    </div>
  );
}

function JobCard({ job, onSave, onChat }) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4 flex gap-4">
        <Avatar className="h-12 w-12">
          <AvatarImage src={job?.provider?.avatar} />
          <AvatarFallback>FF</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-semibold truncate">{job.title}</h4>
            <Badge variant="secondary">{job.category}</Badge>
            <Badge className={`${job.urgency === "Tinggi" ? "bg-red-500" : job.urgency === "Sedang" ? "bg-amber-500" : "bg-emerald-500"} text-white`}>{job.urgency}</Badge>
          </div>
          <div className="mt-1 text-sm text-muted-foreground flex flex-wrap gap-x-4 gap-y-1">
            <span>{currency(job.budget)}</span>
            <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {job.distance_km} km</span>
            <StarRating value={job.rating} />
          </div>
          <div className="mt-3 flex items-center gap-2">
            <a target="_blank" rel="noreferrer" href={`https://wa.me/${(job?.provider?.phone || "").replace(/[^\d]/g, "")}?text=${encodeURIComponent("Halo, saya tertarik dengan pekerjaan: " + job.title)}`}>
              <Button size="sm" className="bg-teal-600 hover:bg-teal-700 gap-2"><SendHorizontal className="h-4 w-4" /> WhatsApp</Button>
            </a>
            <Button size="sm" variant="secondary" onClick={() => onChat(job)} className="gap-2"><MessageCircle className="h-4 w-4" /> Chat</Button>
            <Button size="sm" variant="outline" onClick={() => onSave(job.id)}>Simpan</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Listings({ jobs, onSave, filters, setFilters, onChat, onSearchChange }) {
  const filteredCount = useMemo(() => jobs.length, [jobs]);

  return (
    <section id="listings" className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold flex items-center gap-2"><Filter className="h-5 w-5" /> Job Listings</h3>
        <div className="text-sm text-muted-foreground">{filteredCount} hasil</div>
      </div>
      <div className="grid gap-3 md:grid-cols-12 mb-6">
        <div className="md:col-span-3">
          <label className="text-xs text-muted-foreground">Jarak maksimal (km)</label>
          <Slider value={[filters.distance]} min={1} max={20} step={1} onValueChange={v => setFilters(prev => ({ ...prev, distance: v[0] }))} />
          <div className="text-xs text-muted-foreground mt-1">≤ {filters.distance} km</div>
        </div>
        <div className="md:col-span-3">
          <label className="text-xs text-muted-foreground">Minimal rating</label>
          <Input type="number" min={0} max={5} step={0.1} value={filters.minRating} onChange={e => setFilters(prev => ({ ...prev, minRating: Number(e.target.value) }))} />
        </div>
        <div className="md:col-span-3">
          <label className="text-xs text-muted-foreground">Urgensi</label>
          <Select value={(filters.urgency && filters.urgency !== '') ? filters.urgency : 'all'} onValueChange={v => setFilters(prev => ({ ...prev, urgency: v === 'all' ? '' : v }))}>
            <SelectTrigger>
              <SelectValue placeholder="(opsional) Pilih urgensi" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua</SelectItem>
              {['Rendah','Sedang','Tinggi'].map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-3">
          <label className="text-xs text-muted-foreground">Kategori</label>
          <Select value={(filters.category && filters.category !== '') ? filters.category : 'all'} onValueChange={v => setFilters(prev => ({ ...prev, category: v === 'all' ? '' : v }))}>
            <SelectTrigger>
              <SelectValue placeholder="(opsional) Pilih kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua</SelectItem>
              {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-12">
          <Input placeholder="Cari judul" value={filters.q} onChange={e => onSearchChange(e.target.value)} />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {jobs.map(j => (
          <JobCard key={j.id} job={j} onSave={onSave} onChat={onChat} />
        ))}
      </div>
    </section>
  );
}

function Dashboards({ jobs, savedIds, appliedIds }) {
  const active = jobs.slice(0, 3);
  const past = jobs.slice(3, 6);
  const earnings = appliedIds.length * 50000;
  return (
    <section id="dashboards" className="max-w-6xl mx-auto px-4 py-12">
      <h3 className="text-xl font-bold mb-4">Dashboards</h3>
      <Tabs defaultValue="employer">
        <TabsList>
          <TabsTrigger value="employer">Pemberi Kerja</TabsTrigger>
          <TabsTrigger value="seeker">Pencari Kerja</TabsTrigger>
        </TabsList>
        <TabsContent value="employer" className="grid md:grid-cols-3 gap-4 mt-4">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Aktif</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {active.map(j => (
                <div key={j.id} className="p-3 rounded-md border flex items-center gap-3">
                  <Badge className="bg-emerald-500 text-white">Aktif</Badge>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{j.title}</div>
                    <div className="text-xs text-muted-foreground">{j.category} • {currency(j.budget)}</div>
                  </div>
                  <StarRating value={j.rating} />
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Riwayat</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {past.map(j => (
                <div key={j.id} className="text-sm flex items-center justify-between">
                  <span className="truncate">{j.title}</span>
                  <Badge variant="secondary">Selesai</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="seeker" className="grid md:grid-cols-3 gap-4 mt-4">
          <Card>
            <CardHeader><CardTitle>Tersimpan</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {jobs.filter(j => savedIds.includes(j.id)).slice(0, 5).map(j => (
                <div key={j.id} className="text-sm flex items-center justify-between">
                  <span className="truncate">{j.title}</span>
                  <Badge variant="secondary">Saved</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Dilamar</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {jobs.filter(j => appliedIds.includes(j.id)).slice(0, 5).map(j => (
                <div key={j.id} className="text-sm flex items-center justify-between">
                  <span className="truncate">{j.title}</span>
                  <Badge className="bg-indigo-600 text-white">Menunggu</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Pendapatan</CardTitle></CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currency(earnings)}</div>
              <p className="text-xs text-muted-foreground mt-1">Estimasi dari pekerjaan selesai bulan ini.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </section>
  );
}

function PaymentSection() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <Card>
        <CardContent className="p-6 grid md:grid-cols-4 gap-6 items-center">
          <div className="col-span-2">
            <h4 className="font-semibold">Pembayaran aman &amp; fleksibel</h4>
            <p className="text-sm text-muted-foreground">Kami akan mengintegrasikan gateway pembayaran populer. Saat ini tampilan masih mock.</p>
          </div>
          <div className="flex items-center gap-6">
            <CreditCard className="h-8 w-8 text-slate-500" />
            <Banknote className="h-8 w-8 text-slate-500" />
            <ShieldCheck className="h-8 w-8 text-slate-500" />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function MobileShowcase() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-12">
      <h3 className="text-xl font-bold mb-4">Responsif di Seluruh Perangkat</h3>
      <div className="flex items-center gap-6">
        <div className="rounded-[2.2rem] border bg-white shadow-xl p-3 w-[280px] h-[560px] relative overflow-hidden">
          <div className="rounded-2xl bg-slate-100 h-full p-3">
            <div className="text-sm font-semibold">FixitFast</div>
            <div className="mt-2 space-y-2">
              <div className="h-24 rounded-md bg-gradient-to-br from-indigo-950 to-slate-800" />
              <div className="h-4 bg-slate-300 rounded w-3/4" />
              <div className="h-3 bg-slate-200 rounded w-2/3" />
              <div className="h-14 bg-white rounded-md border p-2 text-xs">Card contoh</div>
            </div>
          </div>
        </div>
        <p className="text-sm text-muted-foreground max-w-md">Desain mobile-first memastikan pengalaman terbaik di smartphone dan tablet.</p>
      </div>
    </section>
  );
}

export default function App() {
  const { toast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({ distance: 15, minRating: 3.5, urgency: "", category: "", q: "" });
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem("ff_saved_jobs") || "[]"));
  const [applied, setApplied] = useState(() => JSON.parse(localStorage.getItem("ff_applied_jobs") || "[]"));
  const [notifs, setNotifs] = useState([]);
  const [chatJob, setChatJob] = useState(null);
  const [messages, setMessages] = useState([]);

  // Load initial data
  useEffect(() => {
    (async () => {
      try {
        const [jobsData, notifsData] = await Promise.all([
          JobsAPI.list({ limit: 50 }),
          NotifsAPI.list()
        ]);
        setJobs(jobsData);
        setNotifs(notifsData);
      } catch (e) {
        console.error(e);
        toast({ title: "Gagal memuat data", description: "Periksa koneksi atau coba lagi." });
      }
    })();
  }, []);

  // Refetch jobs on filter changes (server-side filtering)
  useEffect(() => {
    (async () => {
      try {
        const params = {
          q: filters.q || undefined,
          category: filters.category || undefined,
          urgency: filters.urgency || undefined,
          min_rating: filters.minRating,
          max_distance: filters.distance,
          limit: 50
        };
        const jobsData = await JobsAPI.list(params);
        setJobs(jobsData);
      } catch (e) {
        console.error(e);
      }
    })();
  }, [filters.q, filters.category, filters.urgency, filters.minRating, filters.distance]);

  const onPosted = async (form) => {
    if (!form.title || !form.category) {
      toast({ title: "Form belum lengkap", description: "Isi minimal judul dan kategori." });
      return;
    }
    try {
      await JobsAPI.create({ ...form, budget: Number(form.budget || 0) });
      const [jobsData, notifsData] = await Promise.all([
        JobsAPI.list({ limit: 50 }),
        NotifsAPI.list()
      ]);
      setJobs(jobsData);
      setNotifs(notifsData);
      toast({ title: "Berhasil", description: `Job “${form.title}” diposting.` });
      const el = document.getElementById("listings");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } catch (e) {
      console.error(e);
      toast({ title: "Gagal memposting", description: "Silakan coba lagi." });
    }
  };

  const onSave = async (jobId) => {
    try {
      const res = await JobsAPI.toggleSave(jobId, getUserId());
      // maintain a local saved cache to render dashboard
      const set = new Set(saved);
      if (res.saved) set.add(jobId); else set.delete(jobId);
      const arr = Array.from(set);
      setSaved(arr);
      localStorage.setItem("ff_saved_jobs", JSON.stringify(arr));
    } catch (e) {
      console.error(e);
      toast({ title: "Gagal menyimpan", description: "Silakan coba lagi." });
    }
  };

  const onChat = async (job) => {
    setChatJob(job);
    try {
      const list = await MsgAPI.list(job.id);
      setMessages(list);
    } catch (e) {
      console.error(e);
    }
  };

  const sendChat = async (text) => {
    if (!chatJob || !text) return;
    const val = text.trim();
    if (!val) return;
    try {
      const m = await MsgAPI.send(chatJob.id, { from_user: "you", text: val });
      setMessages(prev => [...prev, m]);
    } catch (e) {
      console.error(e);
    }
  };

  const onSearchChange = (val) => setFilters(prev => ({ ...prev, q: val }));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header notifCount={notifs.length} onSearch={onSearchChange} openNotifs={
        <div className="max-h-80 overflow-auto">
          {notifs.length === 0 ? (
            <div className="px-3 py-6 text-sm text-muted-foreground">Tidak ada notifikasi</div>
          ) : notifs.slice(0, 10).map(n => (
            <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-1">
              <div className="text-sm font-medium">{n.title}</div>
              <div className="text-xs text-muted-foreground">{n.body}</div>
            </DropdownMenuItem>
          ))}
        </div>
      } />

      <Hero scrollToPost={() => {
        const el = document.getElementById("post");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }} />
      <PostJob onPosted={onPosted} />
      <Listings jobs={jobs} onSave={onSave} filters={filters} setFilters={setFilters} onChat={onChat} onSearchChange={onSearchChange} />
      <Dashboards jobs={jobs} savedIds={saved} appliedIds={applied} />
      <PaymentSection />
      <MobileShowcase />

      <footer className="border-t">
        <div className="max-w-6xl mx-auto px-4 py-8 text-sm text-muted-foreground flex items-center justify-between">
          <div>© {new Date().getFullYear()} FixitFast</div>
          <div className="flex items-center gap-4">
            <a className="hover:text-foreground" href="#post">Post a Job</a>
            <a className="hover:text-foreground" href="#listings">Cari</a>
            <a className="hover:text-foreground" href="#dashboards">Dashboard</a>
          </div>
        </div>
      </footer>

      {/* Chat Drawer (Backend) */}
      <Sheet open={!!chatJob} onOpenChange={(o) => !o && setChatJob(null)}>
        <SheetContent side="right" className="w-[420px] sm:w-[480px]">
          <SheetHeader>
            <SheetTitle>Chat dengan {chatJob?.provider?.name}</SheetTitle>
          </SheetHeader>
          <div className="mt-4 flex flex-col h-[80vh]">
            <div className="flex-1 overflow-auto space-y-2 pr-2">
              {messages.map(m => (
                <div key={m.id} className={`max-w-[75%] px-3 py-2 rounded-lg text-sm ${m.from_user === "you" ? "ml-auto bg-teal-600 text-white" : "bg-slate-100"}`}>
                  {m.text}
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <Input id="chat-input" placeholder="Tulis pesan..." onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const val = e.currentTarget.value;
                  sendChat(val);
                  e.currentTarget.value = "";
                }
              }} />
              <Button onClick={() => {
                const el = document.getElementById("chat-input");
                if (el) {
                  const val = el.value;
                  sendChat(val);
                  el.value = "";
                }
              }}>
                Kirim
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <Toaster />
    </div>
  );
}