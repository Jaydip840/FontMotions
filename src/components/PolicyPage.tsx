import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Scale, 
  AlertTriangle, 
  ShieldCheck, 
  Copy, 
  Check, 
  FileText, 
  Lock, 
  CheckCircle2, 
  Mail,
  Heart
} from 'lucide-react';
import { SPAView } from '../types/font';

interface PolicyPageProps {
  onNavigate: (view: SPAView) => void;
}

export const PolicyPage: React.FC<PolicyPageProps> = () => {
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  const dmcaNoticeTemplate = `To: DMCA Designated Agent (dmca@fontmotions.com)
Subject: DMCA Copyright Infringement Notice - [Font Name]

1. Identification of Copyrighted Work:
   Font Name / Work: [Specify Font Name]
   Original Portfolio / Official Source: [URL to your official foundry/portfolio]

2. Identification of Allegedly Infringing Material:
   Font Link on FontMotions: [URL or Font ID on FontMotions]

3. Contact Information of Copyright Owner / Agent:
   Full Legal Name: [Your Full Name]
   Organization/Foundry: [Your Company/Foundry Name]
   Address: [Your Physical Address]
   Phone Number: [Your Telephone Number]
   Email Address: [Your Email Address]

4. Good Faith Statement:
   "I have a good faith belief that use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law."

5. Accuracy & Penalty of Perjury Statement:
   "I swear, under penalty of perjury, that the information in this notification is accurate and that I am the copyright owner, or an agent authorized to act on behalf of the owner of an exclusive right that is allegedly infringed."

6. Physical or Electronic Signature:
   [Your Electronic Signature / Name]
   Date: [Date]`;

  const copyDmcaTemplate = () => {
    navigator.clipboard.writeText(dmcaNoticeTemplate);
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 2000);
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-[2cm] py-8 sm:py-12 space-y-10 sm:space-y-12">
      
      {/* 1. HEADER */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center space-y-3 max-w-xl mx-auto"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/40 border border-red-500/30 text-xs font-mono font-bold text-red-300 uppercase tracking-widest shadow-sm">
          <Scale className="w-3.5 h-3.5 text-red-400" />
          <span>Legal & DMCA</span>
        </div>

        <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-black tracking-wide uppercase text-white leading-tight font-sans">
          POLICIES & <span className="bg-gradient-to-r from-white via-red-300 to-red-500 bg-clip-text text-transparent">DMCA NOTICE</span>
        </h1>

        <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
          Guidelines on copyright protection, DMCA notices, terms of service, and user privacy.
        </p>
      </motion.div>

      {/* CONTINUOUS CONTENT (ONE BELOW THE OTHER) */}
      <div className="space-y-8">
        
        {/* SECTION 1: DMCA COPYRIGHT NOTICE */}
        <div className="bg-slate-950/95 border border-slate-700/50 rounded-3xl p-6 sm:p-8 space-y-6 text-slate-300 text-sm leading-relaxed shadow-2xl">
          
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-red-600/10 text-red-400 border border-red-500/30 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">1. DMCA Copyright Infringement & Takedown Policy</h2>
              <p className="text-xs text-slate-400 font-mono">17 U.S.C. § 512(c) • Compliance Notice</p>
            </div>
          </div>

          <p>
            FontMotions (<strong className="text-white">"we", "our", or "the Platform"</strong>) is an independent typography discovery catalog, testing studio, and curation platform. We <strong className="text-white">do not author, create, or claim proprietary ownership over the fonts</strong> showcased on this platform. All fonts are created and owned by independent typographers, designers, and type foundries worldwide.
          </p>

          <div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/30 space-y-2">
            <h3 className="text-sm font-bold text-red-300 flex items-center gap-2">
              <Heart className="w-4 h-4 text-red-400 fill-red-400/20" />
              Original Author Attribution & Copyright Respect
            </h3>
            <p className="text-xs text-slate-300">
              All fonts showcased on FontMotions have been browsed, collected, and curated from public open-source repositories and author-authorized freeware sources (SIL Open Font License, Apache 2.0, MIT, Creative Commons). We strictly acknowledge and respect the rights of all font designers. If you are an author and wish to update foundry credits or request removal, we will gladly comply immediately.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-bold text-white">How to File a DMCA Takedown Notice</h3>
            <p>
              To file a valid copyright infringement notification with FontMotions, the copyright owner or an authorized representative must send a written communication to our Designated Copyright Agent containing:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-slate-300 text-xs sm:text-sm">
              <li>A physical or electronic signature of the copyright owner or authorized agent.</li>
              <li>Clear identification of the copyrighted work claimed to have been infringed (e.g., original font name, foundry registration, or official portfolio link).</li>
              <li>Direct URL or Font ID of the allegedly infringing material located on FontMotions.</li>
              <li>Your direct contact information (Full legal name, physical address, phone number, and official email address).</li>
              <li>A statement confirming: <em>"I have a good faith belief that use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law."</em></li>
              <li>A statement made under penalty of perjury confirming that the information in the notification is accurate, and that you are the copyright owner or authorized to act on their behalf.</li>
            </ul>
          </div>

          {/* Copyable DMCA Template */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-mono">Standard DMCA Notice Email Template:</h3>
              <button
                onClick={copyDmcaTemplate}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-slate-200 flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              >
                {copiedTemplate ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-bold">Template Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>Copy Template</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {dmcaNoticeTemplate}
            </pre>
          </div>

          <div className="space-y-2 pt-2">
            <h3 className="text-base font-bold text-white">Designated DMCA Agent Contact</h3>
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1 font-mono text-xs text-slate-300">
              <div className="text-white font-bold">FontMotions Legal & DMCA Agent</div>
              <div>Attention: Copyright Compliance Department</div>
              <div>Email: <a href="mailto:dmca@fontmotions.com" className="text-red-400 hover:underline">dmca@fontmotions.com</a> / <a href="mailto:legal@fontmotions.com" className="text-red-400 hover:underline">legal@fontmotions.com</a></div>
              <div>Response Time: Within 24-48 Business Hours</div>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <h3 className="text-base font-bold text-white">Counter-Notification Procedure</h3>
            <p className="text-xs sm:text-sm text-slate-300">
              If you believe your font was removed or disabled as a result of a mistake or misidentification (for example, if you hold a valid SIL Open Font License permitting distribution), you may send a written Counter-Notification to our Designated Agent containing your signature, identification of the material removed, a statement under penalty of perjury of your good faith belief, and your consent to local jurisdiction.
            </p>
          </div>

        </div>

        {/* SECTION 2: TERMS OF SERVICE */}
        <div className="bg-slate-950/95 border border-slate-700/50 rounded-3xl p-6 sm:p-8 space-y-6 text-slate-300 text-sm leading-relaxed shadow-2xl">
          
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-red-600/10 text-red-400 border border-red-500/30 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">2. Terms of Service & Usage Agreement</h2>
              <p className="text-xs text-slate-400 font-mono">Platform Usage & Distribution Rules</p>
            </div>
          </div>

          <p>
            Welcome to FontMotions. By accessing or using our website, live font preview studio, family ZIP downloader, glyph inspector, and After Effects text animation lab, you agree to comply with and be bound by these Terms of Service.
          </p>

          <div className="space-y-3">
            <h3 className="text-base font-bold text-white">Permitted Uses & Font Rights</h3>
            <p>
              Fonts made available through FontMotions are free to download and use for personal, commercial, educational, and creative purposes under their respective open-source licenses (SIL OFL, MIT, Apache 2.0, or Public Domain).
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-300">
              <li><strong className="text-white">Commercial Projects:</strong> You may use fonts in websites, web apps, graphic design, branding, and video production.</li>
              <li><strong className="text-white">Embedding:</strong> You may embed fonts in CSS <code className="text-red-300">@font-face</code>, mobile applications, and software binaries.</li>
              <li><strong className="text-white">No Standalone Reselling:</strong> You are strictly prohibited from packaging and reselling raw downloaded font files as standalone commercial font assets without substantial author modification.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-bold text-white">Accuracy & Service Availability</h3>
            <p>
              FontMotions provides the font catalog, live rendering preview, family ZIP downloader, and After Effects animation tutorials "as is" and "as available". We strive for high uptime, accurate metadata, and verified font metrics, but do not guarantee uninterrupted or error-free operation.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-bold text-white">Limitation of Liability</h3>
            <p>
              In no event shall FontMotions, its developers, or contributors be liable for any direct, indirect, incidental, or consequential damages resulting from the download, installation, or use of any font file or software script provided on the platform.
            </p>
          </div>

        </div>

        {/* SECTION 3: PRIVACY POLICY */}
        <div className="bg-slate-950/95 border border-slate-700/50 rounded-3xl p-6 sm:p-8 space-y-6 text-slate-300 text-sm leading-relaxed shadow-2xl">
          
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-red-600/10 text-red-400 border border-red-500/30 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">3. Privacy Policy & Data Transparency</h2>
              <p className="text-xs text-slate-400 font-mono">Zero Tracking • 100% Privacy by Design</p>
            </div>
          </div>

          <p>
            At FontMotions, we believe your creative workflow should remain private. We do not track your typing in the live font testing studio, we do not require account registration, and we do not sell or monetize personal data.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                What We DO NOT Do
              </div>
              <ul className="text-xs text-slate-400 space-y-1 list-disc pl-4">
                <li>No keystroke logging or saving custom preview text.</li>
                <li>No tracking cookies or third-party ad pixels.</li>
                <li>No selling data to brokers or advertisers.</li>
                <li>No mandatory user registration or email capture.</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                Local Storage Utilization
              </div>
              <ul className="text-xs text-slate-400 space-y-1 list-disc pl-4">
                <li><strong className="text-slate-300">Bookmarks:</strong> Stored locally in your browser's localStorage.</li>
                <li><strong className="text-slate-300">In-Browser ZIPs:</strong> Family ZIP archives are assembled directly on your device.</li>
                <li><strong className="text-slate-300">Testing Settings:</strong> Size, spacing, and color stay only in your session.</li>
              </ul>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-white">Browser Local Storage Control</h3>
            <p className="text-xs sm:text-sm text-slate-300">
              You can clear your bookmarked fonts at any time by clicking "Clear All" in the Bookmarks drawer or clearing your browser's site data for FontMotions.
            </p>
          </div>

        </div>

        {/* SECTION 4: FONT LICENSING GUIDE */}
        <div className="bg-slate-950/95 border border-slate-700/50 rounded-3xl p-6 sm:p-8 space-y-6 text-slate-300 text-sm leading-relaxed shadow-2xl">
          
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-red-600/10 text-red-400 border border-red-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">4. Font Licensing & Open-Source Guide</h2>
              <p className="text-xs text-slate-400 font-mono">Understanding SIL OFL, Apache 2.0 & MIT Font Licenses</p>
            </div>
          </div>

          <div className="space-y-4">
            
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
              <h3 className="text-sm font-bold text-white">SIL Open Font License (OFL v1.1)</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                The SIL Open Font License is the gold standard for open-source typography. It allows the fonts to be used, studied, modified, and redistributed freely as long as they are not sold by themselves. Fonts under OFL can be bundled in any software, commercial website, or printed work.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
              <h3 className="text-sm font-bold text-white">Apache License 2.0 & MIT</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Permissive software licenses that allow commercial and private use, modification, and distribution without requiring royalty payments.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
              <h3 className="text-sm font-bold text-white">How to Attribute Font Authors</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                While most open licenses do not mandate user-facing credit in your web designs, it is good practice in production code to retain the author comment header inside your exported CSS stylesheet.
              </p>
            </div>

          </div>

        </div>

      </div>

      {/* FOOTER QUICK ACTION */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-white flex items-center justify-center sm:justify-start gap-2">
            <Mail className="w-4 h-4 text-red-400" />
            Have questions about a specific font license?
          </h3>
          <p className="text-xs text-slate-400">Reach out directly to our compliance department anytime.</p>
        </div>
        <a 
          href="mailto:legal@fontmotions.com" 
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-mono font-bold transition-all shrink-0"
        >
          legal@fontmotions.com
        </a>
      </div>

    </div>
  );
};
