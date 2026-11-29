import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AcademyLogo from '../assets/image/Logo.jpeg';
import './VerifyCertificate.css';

const API = 'https://coderz-mangement-app.vercel.app/api/certificate-verification/';
const TOKEN_PATTERN = /^[a-f\d]{64}$/i;

const CHECKING = {
  kind: 'checking',
  title: 'Checking certificate…',
  message: "Please wait while we check the academy's records.",
};
const UNAVAILABLE = {
  kind: 'unavailable',
  title: 'Verification temporarily unavailable',
  message: 'We could not check this certificate right now. Try again or contact Coderz Academy. This message does not confirm that the certificate is valid.',
};

function getStatus(response) {
  if (response.status === 404) {
    return {
      kind: 'invalid',
      title: 'Certificate not found',
      message: 'This verification code does not match a recognised certificate. Check the document with Coderz Academy.',
    };
  }
  if (response.status === 410) {
    return {
      kind: 'invalid',
      title: 'Certificate not currently valid',
      message: 'This certificate has been revoked or is no longer valid in the academy records. Please contact Coderz Academy.',
    };
  }
  if (response.status === 429) {
    return {
      kind: 'limited',
      title: 'Please try again shortly',
      message: 'Too many verification requests were made. Wait a minute before trying again.',
    };
  }
  return null;
}

export default function VerifyCertificate({ showHeader = true }) {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(CHECKING);

  useEffect(() => {
    const originalTitle = document.title;
    document.title = 'Certificate Verification | Coderz Academy';

    const restoreMeta = ['robots', 'referrer'].map((name) => {
      let element = document.querySelector(`meta[name="${name}"]`);
      const existed = Boolean(element);
      const originalContent = element?.getAttribute('content');
      if (!element) {
        element = document.createElement('meta');
        element.name = name;
        document.head.appendChild(element);
      }
      element.content = name === 'robots' ? 'noindex,nofollow' : 'no-referrer';
      return () => {
        if (!existed) element.remove();
        else if (originalContent === null) element.removeAttribute('content');
        else element.setAttribute('content', originalContent);
      };
    });

    return () => {
      document.title = originalTitle;
      restoreMeta.forEach((restore) => restore());
    };
  }, []);

  useEffect(() => {
    let active = true;

    if (!token) {
      setResult({
        kind: 'prompt',
        title: 'Scan the certificate QR code',
        message: 'Open this page using the QR code printed on a student or internship certificate. If you need help, contact the academy.',
      });
      return () => { active = false; };
    }

    if (!TOKEN_PATTERN.test(token)) {
      setResult({
        kind: 'invalid',
        title: 'Invalid verification link',
        message: 'The verification code must contain exactly 64 hexadecimal characters. Check the link or contact Coderz Academy.',
      });
      return () => { active = false; };
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    const update = (nextResult) => {
      if (active) setResult(nextResult);
    };

    setResult(CHECKING);
    async function verify() {
      try {
        const response = await fetch(`${API}${encodeURIComponent(token)}`, {
          method: 'GET',
          credentials: 'omit',
          cache: 'no-store',
          referrerPolicy: 'no-referrer',
          signal: controller.signal,
        });

        const knownStatus = getStatus(response);
        if (knownStatus) {
          update(knownStatus);
          return;
        }
        if (!response.ok) throw new Error('Verification service returned an error');

        const data = await response.json();
        if (data?.status === 'revoked') {
          update({
            kind: 'invalid',
            title: 'Certificate not currently valid',
            message: 'This certificate has been revoked or is no longer valid in the academy records. Please contact Coderz Academy.',
          });
          return;
        }
        if (
          data?.status !== 'valid' ||
          !['certificateNumber', 'studentName', 'courseName'].every(
            (field) => typeof data[field] === 'string' && data[field].trim(),
          ) ||
          !Number.isFinite(Date.parse(data.issuedAt))
        ) {
          throw new Error('Verification service returned incomplete certificate data');
        }

        update({
          kind: 'valid',
          title: 'Certificate verified',
          message: "This certificate is currently valid in Coderz Academy's records.",
          details: {
            certificateNumber: data.certificateNumber,
            studentName: data.studentName,
            courseName: data.courseName,
            certificateType: typeof data.certificateType === 'string' ? data.certificateType : '—',
            duration: typeof data.duration === 'string' ? data.duration : '—',
            issuedAt: data.issuedAt,
          },
        });
      } catch {
        update(UNAVAILABLE);
      } finally {
        window.clearTimeout(timer);
      }
    }

    verify();
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [token, attempt]);

  const details = result.details;
  const rows = details
    ? [
        ['Certificate number', details.certificateNumber],
        ['Student name', details.studentName],
        ['Course', details.courseName],
        ['Certificate type', details.certificateType],
        ['Duration', details.duration],
        [
          'Issue date',
          new Intl.DateTimeFormat('en-IN', {
            timeZone: 'Asia/Kolkata',
            day: '2-digit',
            month: 'long',
            year: 'numeric',
          }).format(new Date(details.issuedAt)),
        ],
      ]
    : [];

  return (
    <div className="cv-page">
      {showHeader && (
        <header className="cv-header">
          <nav aria-label="Academy website">
            <a className="brand" href="https://coderzacademy.tech/">
              <img src={AcademyLogo} alt="" />
              <span>CODERZ ACADEMY<small>WE BUILD THE FUTURE</small></span>
            </a>
            <a className="home-link" href="https://coderzacademy.tech/">Visit website</a>
          </nav>
        </header>
      )}
      <main>
        <div className="eyebrow">OFFICIAL CERTIFICATE CHECK</div>
        <h1>Certificate verification</h1>
        <p>Check a course or internship certificate issued by Coderz Academy.</p>

        <section
          className="card"
          aria-live="polite"
          aria-atomic="true"
          aria-busy={result.kind === 'checking'}
          aria-label="Verification result"
        >
          <div className={`status ${result.kind === 'invalid' ? 'invalid' : ['unavailable', 'limited', 'prompt'].includes(result.kind) ? 'unavailable' : ''}`}>
            <h2>{result.title}</h2>
            <p>{result.message}</p>
          </div>
          {details && (
            <>
              <div className="details">
                <dl>
                  {rows.map(([label, value]) => (
                    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                  ))}
                </dl>
              </div>
              <p className="note">Make sure the name, course and certificate number match your document.</p>
            </>
          )}
        </section>

        <div className="actions">
          {['unavailable', 'limited', 'valid'].includes(result.kind) && (
            <button className="button" type="button" onClick={() => setAttempt((value) => value + 1)}>
              {result.kind === 'valid' ? 'Check again' : 'Try again'}
            </button>
          )}
          <a className="button secondary" href="https://coderzacademy.tech/contact">Contact Coderz Academy</a>
        </div>
        <footer>This page shows certificate details only. It does not display Aadhaar, contact details, fees or other admission information.</footer>
      </main>
    </div>
  );
}
