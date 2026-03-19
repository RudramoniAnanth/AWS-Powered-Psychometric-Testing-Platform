import React, { useMemo, useState } from 'react';
import { UserDetails } from './types';

type Props = {
  onSubmit: (details: UserDetails) => void;
};

export default function UserDetailsForm({ onSubmit }: Props) {
  const [form, setForm] = useState<UserDetails>({ fullName: '', email: '', contact: '', age: '' });
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!form.fullName.trim()) e.fullName = 'Please enter your full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Please enter a valid email';
    if (!/^\d{10,}$/.test(form.contact.replace(/\s/g, ''))) e.contact = 'Please enter a valid contact number';
    const ageNum = parseInt(form.age || '0', 10);
    if (!(ageNum >= 13 && ageNum <= 120)) e.age = 'Please enter a valid age';
    return e;
  }, [form]);

  const isValid = Object.keys(errors).length === 0;

  const markTouched = (key: keyof UserDetails) => setTouched((prev) => ({ ...prev, [key]: true }));

  return (
    <div>
      <style>{`
        * { margin:0; padding:0; box-sizing:border-box }
        .dc-body { min-height: 100vh; background: linear-gradient(135deg, #f8fafc 0%, #e0f2fe 50%, #e0e7ff 100%); padding: 40px 20px }
        .dc-container { max-width: 900px; margin: 0 auto }
        .dc-card { background: #fff; border-radius: 24px; box-shadow: 0 20px 60px rgba(0,0,0,.1); padding: 50px 60px; animation: fadeIn .6s ease-out }
        @keyframes fadeIn { from { opacity:0; transform: translateY(20px) } to { opacity:1; transform: translateY(0) } }
        .dc-header { text-align:center; margin-bottom: 40px }
        .dc-main-title { font-size:42px; font-weight:700; color:#4f46e5; margin-bottom:12px }
        .dc-h1 { font-size:32px; font-weight:600; color:#1e293b }
        .dc-grid { display:grid; grid-template-columns: repeat(2, 1fr); gap:24px; margin-bottom:32px }
        .dc-group { display:flex; flex-direction:column }
        .dc-label { font-size:14px; font-weight:500; color:#475569; margin-bottom:8px }
        .dc-input { width:100%; padding:16px 20px; font-size:16px; border:2px solid #e2e8f0; border-radius:12px; background:#fff; color:#1e293b; transition: all .2s ease; outline:none }
        .dc-input::placeholder { color:#cbd5e1 }
        .dc-input:focus { border-color:#4f46e5; box-shadow:0 0 0 3px rgba(79,70,229,.1) }
        .dc-input.error { border-color:#dc2626 }
        .dc-input.error:focus { box-shadow:0 0 0 3px rgba(220,38,38,.1) }
        .dc-err { color:#dc2626; font-size:13px; margin-top:6px; display:block }
        .dc-btn { width:100%; padding:18px; background:#4f46e5; color:#fff; font-size:18px; font-weight:600; border:none; border-radius:12px; cursor:pointer; transition: all .3s ease; box-shadow:0 4px 12px rgba(79,70,229,.3) }
        .dc-btn:hover { background:#4338ca; box-shadow:0 6px 20px rgba(79,70,229,.4); transform: translateY(-2px) }
        .dc-btn:disabled { background:#cbd5e1; cursor:not-allowed; box-shadow:none; transform:none }
        .dc-info { background: linear-gradient(135deg, #eef2ff 0%, #dbeafe 100%); border:2px solid #c7d2fe; border-radius:16px; padding:24px; margin-bottom:32px }
        .dc-info-title { font-weight:600; color:#1e293b; margin-bottom:8px; display:flex; align-items:center; gap:8px }
        .dc-info-p { font-size:14px; line-height:1.6; color:#334155 }
        @media (max-width:768px){ .dc-card{ padding:40px 24px } .dc-main-title{ font-size:32px } .dc-h1{ font-size:28px } .dc-grid{ grid-template-columns:1fr } .dc-btn{ font-size:16px } }
      `}</style>
      <div className="dc-body">
        <div className="dc-container">
          <div className="dc-card">
            <div className="dc-header">
              <div className="dc-main-title">Psychometric Test</div>
              <h1 className="dc-h1">Enter Your Details</h1>
            </div>
            <div className="dc-info">
              <div className="dc-info-title">Before You Begin</div>
              <p className="dc-info-p">Please provide your details to start the assessment. Your information will be kept confidential and used only for sending your results.</p>
            </div>
            <div className="dc-grid">
              <div className="dc-group">
                <label className="dc-label" htmlFor="fullName">Full Name *</label>
                <input id="fullName" className={`dc-input ${touched.fullName && errors.fullName ? 'error' : ''}`} placeholder="Full Name" value={form.fullName} onBlur={() => markTouched('fullName')} onChange={(e)=> setForm({ ...form, fullName: e.target.value })} />
                {touched.fullName && errors.fullName && <span className="dc-err">{errors.fullName}</span>}
              </div>
              <div className="dc-group">
                <label className="dc-label" htmlFor="email">Email *</label>
                <input id="email" type="email" className={`dc-input ${touched.email && errors.email ? 'error' : ''}`} placeholder="Email" value={form.email} onBlur={() => markTouched('email')} onChange={(e)=> setForm({ ...form, email: e.target.value })} />
                {touched.email && errors.email && <span className="dc-err">{errors.email}</span>}
              </div>
              <div className="dc-group">
                <label className="dc-label" htmlFor="contact">Contact Number *</label>
                <input id="contact" className={`dc-input ${touched.contact && errors.contact ? 'error' : ''}`} placeholder="Contact Number" value={form.contact} onBlur={() => markTouched('contact')} onChange={(e)=> setForm({ ...form, contact: e.target.value })} />
                {touched.contact && errors.contact && <span className="dc-err">{errors.contact}</span>}
              </div>
              <div className="dc-group">
                <label className="dc-label" htmlFor="age">Age *</label>
                <input id="age" type="number" className={`dc-input ${touched.age && errors.age ? 'error' : ''}`} placeholder="Age" value={form.age} onBlur={() => markTouched('age')} onChange={(e)=> setForm({ ...form, age: e.target.value })} />
                {touched.age && errors.age && <span className="dc-err">{errors.age}</span>}
              </div>
            </div>
            <button className="dc-btn" disabled={!isValid} onClick={() => onSubmit(form)}>Start Assessment</button>
          </div>
        </div>
      </div>
    </div>
  );
}


