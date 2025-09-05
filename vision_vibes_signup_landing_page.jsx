import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Mic2, Store, Calendar, MapPin, Instagram, Mail, Phone, Upload } from "lucide-react";

// ====== HOW TO CONNECT FORMS ======
// 1) Replace the ENDPOINT URLs with your Google Form/Airtable/Formspree/NotionForms endpoints.
// 2) Each endpoint should accept a POST with JSON. If using Google Forms, paste your "formResponse" URL
//    then map fields by name in the payload below.
// 3) If you don't have an endpoint yet, submissions will be printed to the console and a success state will show.

const VENDOR_ENDPOINT = "";     // e.g., "https://formspree.io/f/abcd1234" or Google Forms formResponse URL
const PERFORMER_ENDPOINT = "";  // e.g., "https://formspree.io/f/wxyz5678"

// Utility: generic POST helper
async function postJSON(url, data){
  if(!url){
    console.log("Submission (no endpoint set):", data);
    return { ok: true };
  }
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  return res;
}

// Shared Field Component
function Field({ label, children, required=false }){
  return (
    <label className="block mb-4">
      <span className="mb-2 block text-sm tracking-wide text-zinc-300">{label}{required && <span className="text-red-400"> *</span>}</span>
      {children}
    </label>
  );
}

function TextInput(props){
  return (
    <input {...props} className={`w-full bg-zinc-900/60 text-zinc-100 placeholder-zinc-500 rounded-xl border border-zinc-700/60 focus:border-fuchsia-400 focus:ring-0 px-4 py-3 outline-none ${props.className||""}`} />
  );
}

function TextArea(props){
  return (
    <textarea {...props} className={`w-full bg-zinc-900/60 text-zinc-100 placeholder-zinc-500 rounded-xl border border-zinc-700/60 focus:border-fuchsia-400 focus:ring-0 px-4 py-3 outline-none min-h-[120px] ${props.className||""}`} />
  );
}

function Select(props){
  return (
    <select {...props} className={`w-full bg-zinc-900/60 text-zinc-100 rounded-xl border border-zinc-700/60 focus:border-fuchsia-400 focus:ring-0 px-4 py-3 outline-none ${props.className||""}`} />
  );
}

function Button({ children, className, ...rest }){
  return (
    <button
      {...rest}
      className={`relative inline-flex items-center justify-center px-5 py-3 rounded-2xl font-semibold tracking-wide transition-transform hover:scale-[1.015] active:scale-[0.985] shadow-[0_0_25px_rgba(88,28,135,0.25)] bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white ${className||""}`}
    >
      {children}
    </button>
  );
}

function GlowCard({ children, className }){
  return (
    <div className={`relative rounded-3xl border border-violet-500/20 bg-gradient-to-b from-zinc-900/60 to-zinc-900/20 backdrop-blur-xl p-6 md:p-8 shadow-[0_0_60px_rgba(88,28,135,0.15)] ${className||""}`}>
      <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/5" />
      {children}
    </div>
  );
}

function NeonBadge({ icon: Icon, children }){
  return (
    <div className="flex items-center gap-2 rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 px-3 py-1 text-sm text-fuchsia-200">
      <Icon size={16} className="opacity-80" />
      <span>{children}</span>
    </div>
  );
}

function SectionHeader({ kicker, title, subtitle }){
  return (
    <div className="mx-auto max-w-3xl text-center">
      {kicker && <div className="mb-4 flex justify-center"><NeonBadge icon={Sparkles}>{kicker}</NeonBadge></div>}
      <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-indigo-400 drop-shadow-[0_0_30px_rgba(168,85,247,0.25)]">
        {title}
      </h2>
      {subtitle && <p className="mt-4 text-zinc-300/90 md:text-lg">{subtitle}</p>}
    </div>
  );
}

function SuccessToast({ open, onClose }){
  if(!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-6">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <GlowCard className="relative z-10 max-w-md text-center">
        <h3 className="text-2xl font-bold text-white">Submission received!</h3>
        <p className="mt-2 text-zinc-300">Thanks for rocking with Vision & Vibes. We’ll reach out after reviewing your info.</p>
        <div className="mt-6">
          <Button onClick={onClose}>Close</Button>
        </div>
      </GlowCard>
    </div>
  );
}

function useFormState(type){
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState(false);
  const [error, setError] = useState("");

  const submit = async (payload) => {
    try{
      setLoading(true); setError(""); setOk(false);
      const endpoint = type === "vendor" ? VENDOR_ENDPOINT : PERFORMER_ENDPOINT;
      const res = await postJSON(endpoint, { type, ...payload });
      if(res.ok){ setOk(true); }
      else { setError("Submission failed. Try again or DM us on IG."); }
    }catch(e){
      console.error(e);
      setError("Something went wrong. Try again.");
    }finally{ setLoading(false); }
  };

  return { loading, ok, error, setOk, submit };
}

function VendorForm(){
  const { loading, ok, error, setOk, submit } = useFormState("vendor");
  const [form, setForm] = useState({
    contactName: "",
    brandName: "",
    email: "",
    phone: "",
    category: "",
    instagram: "",
    website: "",
    city: "",
    electricity: "No",
    tableSize: "6 ft",
    dates: "",
    notes: "",
  });

  const onChange = (e)=> setForm(v=>({...v,[e.target.name]: e.target.value}));

  return (
    <>
      <form
        onSubmit={(e)=>{ e.preventDefault(); submit(form); }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <Field label="Contact Name" required><TextInput name="contactName" value={form.contactName} onChange={onChange} placeholder="First & Last" required/></Field>
        <Field label="Brand/Business Name" required><TextInput name="brandName" value={form.brandName} onChange={onChange} placeholder="Your brand" required/></Field>
        <Field label="Email" required><TextInput type="email" name="email" value={form.email} onChange={onChange} placeholder="you@email.com" required/></Field>
        <Field label="Phone" required><TextInput name="phone" value={form.phone} onChange={onChange} placeholder="(xxx) xxx-xxxx" required/></Field>
        <Field label="Category" required>
          <Select name="category" value={form.category} onChange={onChange} required>
            <option value="">Select one</option>
            <option>Clothing & Accessories</option>
            <option>Art & Prints</option>
            <option>Beauty & Self-Care</option>
            <option>Food & Beverage (packaged)</option>
            <option>Crafts / Handmade</option>
            <option>Other</option>
          </Select>
        </Field>
        <Field label="Instagram"><TextInput name="instagram" value={form.instagram} onChange={onChange} placeholder="@handle"/></Field>
        <Field label="Website"><TextInput name="website" value={form.website} onChange={onChange} placeholder="https://"/></Field>
        <Field label="City / Metro"><TextInput name="city" value={form.city} onChange={onChange} placeholder="Columbus, OH"/></Field>
        <Field label="Electricity Needed?">
          <Select name="electricity" value={form.electricity} onChange={onChange}>
            <option>No</option>
            <option>Yes</option>
          </Select>
        </Field>
        <Field label="Preferred Table Size">
          <Select name="tableSize" value={form.tableSize} onChange={onChange}>
            <option>6 ft</option>
            <option>8 ft</option>
            <option>Bring my own setup</option>
          </Select>
        </Field>
        <Field label="Preferred Dates (or Soonest Availability)"><TextInput name="dates" value={form.dates} onChange={onChange} placeholder="e.g., Oct 12 or Any Friday"/></Field>
        <div className="md:col-span-2">
          <Field label="Notes / Special Requests"><TextArea name="notes" value={form.notes} onChange={onChange} placeholder="Anything we should know (merch needs, placement, etc.)"/></Field>
        </div>
        <div className="md:col-span-2 flex items-center gap-3">
          <Button type="submit" disabled={loading}>{loading? "Submitting..." : "Apply as Vendor"}</Button>
          {error && <span className="text-red-400 text-sm">{error}</span>}
        </div>
      </form>
      <SuccessToast open={ok} onClose={()=>setOk(false)} />
    </>
  );
}

function PerformerForm(){
  const { loading, ok, error, setOk, submit } = useFormState("performer");
  const [form, setForm] = useState({
    performerName: "",
    stageName: "",
    email: "",
    phone: "",
    type: "",
    instagram: "",
    city: "",
    duration: "5 minutes",
    tech: "",
    dates: "",
    notes: "",
  });

  const onChange = (e)=> setForm(v=>({...v,[e.target.name]: e.target.value}));

  return (
    <>
      <form onSubmit={(e)=>{ e.preventDefault(); submit(form); }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Performer Name" required><TextInput name="performerName" value={form.performerName} onChange={onChange} placeholder="Legal name" required/></Field>
        <Field label="Stage Name"><TextInput name="stageName" value={form.stageName} onChange={onChange} placeholder="What the crowd knows you by"/></Field>
        <Field label="Email" required><TextInput type="email" name="email" value={form.email} onChange={onChange} placeholder="you@email.com" required/></Field>
        <Field label="Phone" required><TextInput name="phone" value={form.phone} onChange={onChange} placeholder="(xxx) xxx-xxxx" required/></Field>
        <Field label="Act Type" required>
          <Select name="type" value={form.type} onChange={onChange} required>
            <option value="">Choose one</option>
            <option>Poet</option>
            <option>Comedian</option>
            <option>Musician / Vocalist</option>
            <option>DJ</option>
            <option>Dancer</option>
            <option>Other</option>
          </Select>
        </Field>
        <Field label="Instagram"><TextInput name="instagram" value={form.instagram} onChange={onChange} placeholder="@handle"/></Field>
        <Field label="City / Metro"><TextInput name="city" value={form.city} onChange={onChange} placeholder="Columbus, OH"/></Field>
        <Field label="Set Length">
          <Select name="duration" value={form.duration} onChange={onChange}>
            <option>5 minutes</option>
            <option>8 minutes</option>
            <option>10 minutes</option>
            <option>15 minutes</option>
          </Select>
        </Field>
        <Field label="Tech / Backline Needs"><TextInput name="tech" value={form.tech} onChange={onChange} placeholder="Mic count, aux, stool, etc."/></Field>
        <Field label="Preferred Dates (or Soonest Availability)"><TextInput name="dates" value={form.dates} onChange={onChange} placeholder="e.g., Oct 12 or Any Friday"/></Field>
        <div className="md:col-span-2">
          <Field label="Notes / Links"><TextArea name="notes" value={form.notes} onChange={onChange} placeholder="Press kit, live clip URLs, special requests"/></Field>
        </div>
        <div className="md:col-span-2 flex items-center gap-3">
          <Button type="submit" disabled={loading}>{loading? "Submitting..." : "Apply as Performer"}</Button>
          {error && <span className="text-red-400 text-sm">{error}</span>}
        </div>
      </form>
      <SuccessToast open={ok} onClose={()=>setOk(false)} />
    </>
  );
}

export default function VisionVibesSignup(){
  const [tab, setTab] = useState("vendor");

  const bg = useMemo(()=>({
    backgroundImage:
      "radial-gradient(60rem 30rem at 20% -10%, rgba(168,85,247,0.25), transparent 60%),"+
      "radial-gradient(50rem 25rem at 120% 10%, rgba(79,70,229,0.25), transparent 60%),"+
      "radial-gradient(40rem 20rem at 50% 120%, rgba(244,63,94,0.15), transparent 60%)",
  }),[]);

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-zinc-100" style={bg}>
      {/* Hero */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(139,92,246,0.25),transparent_40%)]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-fuchsia-500/30 to-transparent" />
        <div className="mx-auto max-w-7xl px-6 pt-16 pb-10">
          <div className="flex flex-col items-center text-center gap-6">
            <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:0.6}}>
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/40 bg-indigo-500/10 px-4 py-1.5 text-indigo-200">
                <Sparkles size={16} />
                <span className="text-sm">VISION & VIBES COMMUNITY</span>
              </div>
            </motion.div>
            <motion.h1 initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.05,duration:0.6}} className="text-4xl md:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 via-violet-400 to-indigo-400 drop-shadow-[0_0_40px_rgba(168,85,247,0.35)]">
              Shop • Network • Experience the Culture
            </motion.h1>
            <motion.p initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:0.1,duration:0.6}} className="max-w-2xl text-zinc-300/90 md:text-lg">
              Sign up below to be part of the next <span className="text-fuchsia-300">Vision & Vibes</span> night. Vendors, performers, creators—let’s build.
            </motion.p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={()=>setTab("vendor")} className={`${tab==='vendor'?'' :'opacity-80'}`}>
                <Store className="mr-2" size={18}/> Vendor Signup
              </Button>
              <Button onClick={()=>setTab("performer")} className={`${tab==='performer'?'' :'opacity-80'}`}>
                <Mic2 className="mr-2" size={18}/> Performer Signup
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Details */}
      <section className="mx-auto max-w-6xl px-6 pb-10">
        <div className="grid md:grid-cols-3 gap-6">
          <GlowCard>
            <div className="flex items-center gap-3">
              <Calendar className="text-fuchsia-300" />
              <p className="font-semibold">Rolling Dates</p>
            </div>
            <p className="mt-2 text-zinc-300">Events in Columbus & Cleveland. You’ll get first dibs on upcoming slots.</p>
          </GlowCard>
          <GlowCard>
            <div className="flex items-center gap-3">
              <MapPin className="text-indigo-300" />
              <p className="font-semibold">Curated Venues</p>
            </div>
            <p className="mt-2 text-zinc-300">Vibe-forward spaces with premium lighting, sound, and foot traffic.</p>
          </GlowCard>
          <GlowCard>
            <div className="flex items-center gap-3">
              <Instagram className="text-pink-300" />
              <p className="font-semibold">Promo Support</p>
            </div>
            <p className="mt-2 text-zinc-300">We boost on socials and feature standout sellers & acts.</p>
          </GlowCard>
        </div>
      </section>

      {/* Forms */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <SectionHeader
          kicker={tab === "vendor" ? "Vendor Application" : "Performer Application"}
          title={tab === "vendor" ? "Lock in your table for the next drop" : "Claim a mic & touch the stage"}
          subtitle={tab === "vendor" ? "Fashion, food (packaged), art, beauty, lifestyle and more." : "Poets, comedians, musicians, DJs, dancers—welcome."}
        />
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlowCard className="lg:col-span-2">
            {tab === "vendor" ? <VendorForm/> : <PerformerForm/>}
          </GlowCard>
          <div className="space-y-6">
            <GlowCard>
              <h3 className="font-semibold text-white">Need help?</h3>
              <p className="mt-2 text-zinc-300 text-sm">DM <span className="text-fuchsia-300 font-semibold">@_grayt</span> or email below.</p>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center gap-2 text-zinc-300"><Mail size={16}/> hello@visionvibes.co</div>
                <div className="flex items-center gap-2 text-zinc-300"><Phone size={16}/> (614) 800-8497</div>
              </div>
            </GlowCard>
            <GlowCard>
              <h3 className="font-semibold text-white">Event quick notes</h3>
              <ul className="mt-3 list-disc list-inside text-zinc-300 text-sm space-y-2">
                <li>Vendors must arrive 60 minutes before doors.</li>
                <li>Standard table is 6 ft with black linen; bring display fixtures.</li>
                <li>Performers: clean set unless otherwise stated; provide links.</li>
                <li>Payouts/fees communicated on approval email.</li>
              </ul>
            </GlowCard>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-black/40">
        <div className="mx-auto max-w-6xl px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-zinc-400">
          <div className="font-semibold tracking-wide"><span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-indigo-400">V&V: Community</span> © {new Date().getFullYear()}</div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-zinc-200">Terms</a>
            <a href="#" className="hover:text-zinc-200">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
