import React, { useState } from 'react';
import MentalHealthAssessment from './MentalHealthAssessment';
import UserDetailsForm from './UserDetailsForm';
import { AssessmentPayload, UserDetails } from './types';

export default function App() {
  const [user, setUser] = useState<UserDetails | null>(null);
  const [submitted, setSubmitted] = useState<{ score: number } | null>(null);

  const handleComplete = async (payload: AssessmentPayload) => {
    setSubmitted({ score: payload.score });
    // Hardcoded Lambda Function URL
    const baseUrl = 'https://nxyjagoz55cam7ylgq45gsho2q0wkgdz.lambda-url.us-east-1.on.aws';
    try {
      await fetch(`${baseUrl}/submit`, {
        method: 'POST',
        // Use a CORS-simple request to avoid preflight
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify(payload),
      });
    } catch (e) {
      // swallow errors for UX; admin can verify later
      console.error('Submit failed', e);
    }
  };

  return (
    <div>
      {!user && (
        <UserDetailsForm onSubmit={(u) => setUser(u)} />
      )}
      {user && !submitted && (
        <MentalHealthAssessment onComplete={(score, answers) => handleComplete({ user, score, answers })} />
      )}
      {submitted && (
        <div>
          <style>{`
            * { margin: 0; padding: 0; box-sizing: border-box; }
            .success-body { min-height: 100vh; background: linear-gradient(135deg, #f8fafc 0%, #e0f2fe 50%, #e0e7ff 100%); display: flex; align-items: center; justify-content: center; padding: 20px; }
            .success-container { max-width: 800px; width: 100%; }
            .success-card { background: #fff; border-radius: 24px; box-shadow: 0 20px 60px rgba(0,0,0,0.1); padding: 60px 40px; animation: fadeIn 0.6s ease-out; }
            @keyframes fadeIn { from { opacity: 0; transform: translateY(20px) } to { opacity: 1; transform: translateY(0) } }
            .success-icon { display:flex; justify-content:center; margin-bottom:30px }
            .checkmark-circle { width:100px; height:100px; position:relative }
            .circle-bg { width:100px; height:100px; border-radius:50%; border:3px solid #10b981; animation: scaleIn 0.5s ease-out }
            .checkmark { position:absolute; top:50%; left:50%; width:50px; height:30px; border-left:4px solid #10b981; border-bottom:4px solid #10b981; transform: translate(-50%, -60%) rotate(-45deg); animation: drawCheck 0.5s ease-out 0.3s forwards; opacity:0 }
            @keyframes scaleIn { from { transform: scale(0) } to { transform: scale(1) } }
            @keyframes drawCheck { to { opacity:1 } }
            .success-title { text-align:center; font-size:36px; font-weight:700; color:#1e293b; margin-bottom:20px }
            .message-box { background: linear-gradient(135deg, #eef2ff 0%, #dbeafe 100%); border:2px solid #c7d2fe; border-radius:16px; padding:30px; margin-bottom:30px }
            .message-text { text-align:center; font-size:18px; line-height:1.7; color:#334155 }
            .highlight { font-weight:600; color:#4f46e5 }
            .info-grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap:16px; margin-bottom:30px }
            .info-card { background:#f8fafc; border:1px solid #e2e8f0; border-radius:16px; padding:24px }
            .info-header { display:flex; align-items:center; gap:12px; margin-bottom:8px }
            .info-icon { width:24px; height:24px; color:#4f46e5 }
            .info-title { font-size:16px; font-weight:600; color:#1e293b }
            .info-desc { font-size:14px; color:#64748b; line-height:1.5 }
            .steps-box { background:#dbeafe; border:2px solid #93c5fd; border-radius:16px; padding:30px; margin-bottom:30px }
            .steps-title { font-size:18px; font-weight:600; color:#1e293b; margin-bottom:16px; display:flex; align-items:center; gap:8px }
            .steps-list { list-style:none }
            .steps-list li { display:flex; gap:12px; margin-bottom:12px; color:#334155; line-height:1.6 }
            .step-number { color:#3b82f6; font-weight:600; min-width:20px }
            .button-group { display:flex; flex-direction:column; gap:12px; margin-bottom:30px }
            .btn { width:100%; padding:16px; border:none; border-radius:16px; font-size:16px; font-weight:600; cursor:pointer; transition:all .2s ease }
            .btn-primary { background:#4f46e5; color:#fff; box-shadow:0 4px 12px rgba(79,70,229,.3) }
            .btn-primary:hover { background:#4338ca; box-shadow:0 6px 16px rgba(79,70,229,.4); transform: translateY(-2px) }
            .support-text { text-align:center; font-size:14px; color:#64748b }
            .support-link { color:#4f46e5; text-decoration:none; font-weight:500 }
            .support-link:hover { color:#4338ca; text-decoration:underline }
            .footer-note { text-align:center; margin-top:24px; font-size:14px; color:#64748b; animation: fadeIn .6s ease-out .3s both }
            @media (max-width:768px){ .success-card{ padding:40px 24px } .success-title{ font-size:28px } .message-text{ font-size:16px } .info-grid{ grid-template-columns:1fr } }
          `}</style>
          <div className="success-body">
            <div className="success-container">
              <div className="success-card">
                <div className="success-icon">
                  <div className="checkmark-circle">
                    <div className="circle-bg"></div>
                    <div className="checkmark"></div>
                  </div>
                </div>
                <h1 className="success-title">Submission Received</h1>
                <div className="message-box">
                  <p className="message-text">
                    Thanks <span className="highlight">{user!.fullName}</span>. Your result <span className="highlight">(score {submitted.score})</span> will be sent to <span className="highlight">{user!.email}</span>.
                  </p>
                </div>
                <div className="info-grid">
                  <div className="info-card">
                    <div className="info-header">
                      <svg className="info-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                      <h3 className="info-title">Email Confirmation</h3>
                    </div>
                    <p className="info-desc">You'll receive a detailed report within 24 hours</p>
                  </div>
                  <div className="info-card">
                    <div className="info-header">
                      <svg className="info-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                      <h3 className="info-title">Assessment Score</h3>
                    </div>
                    <p className="info-desc">Your score: {submitted.score} out of 90 points</p>
                  </div>
                </div>
                <div className="steps-box">
                  <h3 className="steps-title">
                    <svg className="info-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    What Happens Next?
                  </h3>
                  <ul className="steps-list">
                    <li><span className="step-number">1.</span><span>Your responses are being processed and analyzed</span></li>
                    <li><span className="step-number">2.</span><span>A comprehensive report will be generated</span></li>
                    <li><span className="step-number">3.</span><span>You'll receive an email with your detailed results</span></li>
                    <li><span className="step-number">4.</span><span>Check your spam folder if you don't see the email</span></li>
                  </ul>
                </div>
                <div className="button-group">
                  <button className="btn btn-primary" onClick={() => (window.location.href = '/')}>Return to Home</button>
                </div>
                <p className="support-text">Need help? Contact us at <a className="support-link" href="mailto:yadavr.ananth056@nmims.edu.in">yadavr.ananth056@nmims.edu.in</a></p>
              </div>
              <div className="footer-note"><p>Your privacy is important to us. Your data is secure and confidential.</p></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


