import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, ExternalLink } from 'lucide-react';
import { portfolioContent } from '../../data/content';
import { useWorkbench } from '../../state/workbenchStore';

export function SpecsView() {
  const { copyEmail, logEvent } = useWorkbench();
  const { skills, education, certifications, identity } = portfolioContent;
  const [copied, setCopied] = useState(false);
  const [emailStatus, setEmailStatus] = useState<string | null>(null);
  const [resumeNotice, setResumeNotice] = useState<string | null>(null);
  const [checkingResume, setCheckingResume] = useState(false);
  const timerRef = useRef<number | null>(null);
  const resumeUrl = identity.resumeUrl.trim();

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    const ok = await copyEmail();
    if (ok) {
      setCopied(true);
      setEmailStatus(null);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } else {
      setCopied(false);
      setEmailStatus(`Clipboard blocked — copy directly: ${identity.email}`);
    }
  };

  const handleResumeDownload = async () => {
    if (!resumeUrl || checkingResume) return;
    setCheckingResume(true);
    setResumeNotice(null);

    try {
      const res = await fetch(resumeUrl, { method: 'HEAD' });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || contentType.includes('text/html')) {
        setResumeNotice('Resume PDF is not bundled in this build yet.');
        logEvent('specs', 'RESUME_UNAVAILABLE', resumeUrl);
        return;
      }

      const anchor = document.createElement('a');
      anchor.href = resumeUrl;
      anchor.download = resumeUrl.split('/').pop() || 'resume.pdf';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      logEvent('specs', 'RESUME_DOWNLOAD', resumeUrl);
    } catch {
      setResumeNotice('Unable to verify resume PDF asset.');
      logEvent('specs', 'RESUME_ERR', resumeUrl);
    } finally {
      setCheckingResume(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border-subtle pb-4">
        <h1 className="text-xl sm:text-2xl font-semibold text-text-primary">
          Technical Specifications & Credentials
        </h1>
        <span className="font-mono text-xs text-text-muted tabular-nums">
          {skills.length} skill domains · {certifications.length} certifications
        </span>
      </div>

      {/* Contact & Links Panel */}
      <section className="border border-border-subtle bg-surface p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-text-primary">
          Contact & Links
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-2 px-3.5 py-2 font-mono text-xs border border-border-strong bg-elevated text-text-primary hover:border-signal-primary transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-signal-ok" aria-hidden="true" />
                <span className="text-signal-ok">Copied {identity.email}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-signal-primary" aria-hidden="true" />
                <span>{identity.email}</span>
              </>
            )}
          </button>

          {resumeUrl && (
            <button
              type="button"
              onClick={() => void handleResumeDownload()}
              disabled={checkingResume}
              className="inline-flex items-center gap-2 px-3.5 py-2 font-mono text-xs border border-border-subtle bg-canvas text-text-primary hover:border-border-strong transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-signal-primary" aria-hidden="true" />
              <span>
                {checkingResume ? 'Checking PDF...' : 'Download Resume (PDF)'}
              </span>
            </button>
          )}

          {identity.links.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-xs border border-border-subtle bg-canvas text-text-secondary hover:text-text-primary hover:border-border-strong transition-[transform,color,background-color,border-color] duration-100 ease-out active:scale-[0.98]"
            >
              <span>{link.label}</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          ))}
        </div>

        {(resumeNotice || emailStatus) && (
          <p
            role="status"
            className="font-mono text-xs text-signal-warn"
          >
            {resumeNotice ?? emailStatus}
          </p>
        )}
      </section>

      {/* Skills Matrix (all 7 groups) */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-semibold text-text-primary">
          Capabilities & Stack
        </h2>
        <div className="border border-border-subtle bg-surface divide-y divide-border-subtle">
          {skills.map((skillGroup) => (
            <div
              key={skillGroup.group}
              className="p-4 sm:p-5 flex flex-col md:flex-row md:items-baseline gap-3 md:gap-6"
            >
              <div className="md:w-56 shrink-0 font-mono text-xs font-medium text-signal-primary">
                {skillGroup.group}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {skillGroup.items.map((item) => (
                  <span
                    key={item}
                    className="font-mono text-xs px-2.5 py-1 border border-border-subtle bg-canvas text-text-primary"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Education & Certifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-semibold text-text-primary">
            Education
          </h2>
          <div className="border border-border-subtle bg-surface divide-y divide-border-subtle">
            {education.map((edu) => (
              <div key={edu.institution} className="p-5 space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-medium text-text-primary">
                    {edu.degree}
                  </h3>
                  <span className="font-mono text-xs text-text-muted tabular-nums">
                    {edu.period}
                  </span>
                </div>
                <p className="font-mono text-xs text-text-secondary">
                  {edu.institution}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="font-mono text-xs px-2 py-0.5 border border-border-strong bg-canvas text-signal-primary tabular-nums">
                    {edu.gpa}
                  </span>
                  {edu.honors.map((honor) => (
                    <span
                      key={honor}
                      className="font-mono text-xs px-2 py-0.5 border border-border-subtle bg-canvas text-text-secondary"
                    >
                      {honor}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-semibold text-text-primary">
            Certifications
          </h2>
          <div className="border border-border-subtle bg-surface divide-y divide-border-subtle">
            {certifications.map((cert) => (
              <div key={cert.name} className="p-5 space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-medium text-text-primary">
                    {cert.name}
                  </h3>
                  <span className="font-mono text-xs text-signal-primary tabular-nums">
                    {cert.date}
                  </span>
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {cert.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
