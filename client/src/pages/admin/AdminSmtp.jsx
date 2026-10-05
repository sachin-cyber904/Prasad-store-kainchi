import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api.js';
import { ErrorBox } from '../../components/Loading.jsx';
import { PageHeader, handleAuthError } from '../../components/admin/AdminUI.jsx';

const DEFAULT_PORTS = ['25', '465', '587', '2525', ''];

const SCRIPT_CODE = `const SECRET = 'PUT-A-LONG-RANDOM-TEXT-HERE';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.secret !== SECRET) return out({ ok: false, error: 'Wrong secret key' });
    MailApp.sendEmail({ to: d.to, subject: d.subject, body: d.text, name: d.fromName || 'Store' });
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}`;

export default function AdminSmtp() {
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [hasPassword, setHasPassword] = useState(false);
  const [hasSecret, setHasSecret] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [saving, setSaving] = useState(false);
  const [testTo, setTestTo] = useState('');
  const [testing, setTesting] = useState(false);
  const [testMsg, setTestMsg] = useState(null); // { ok, text }
  const [copied, setCopied] = useState(false);

  const fail = (e) => { if (!handleAuthError(e, navigate)) setError(e.message); };

  useEffect(() => {
    api('/admin/smtp', { admin: true })
      .then((d) => {
        setForm({ ...d, password: '', scriptSecret: '' });
        setHasPassword(d.hasPassword);
        setHasSecret(d.hasScriptSecret);
        setTestTo(d.notifyEmail || '');
      })
      .catch(fail);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const isScript = form?.provider === 'gmail_script';

  const changeEncryption = (e) => {
    const encryption = e.target.value;
    const next = { ...form, encryption };
    if (DEFAULT_PORTS.includes(String(form.port))) next.port = encryption === 'ssl' ? 465 : encryption === 'tls' ? 587 : 25;
    setForm(next);
  };

  const save = async (e) => {
    e.preventDefault();
    setError(''); setSaved(''); setSaving(true);
    try {
      await api('/admin/smtp', { method: 'PUT', admin: true, body: form });
      if (form.password) setHasPassword(true);
      if (form.scriptSecret) setHasSecret(true);
      setForm({ ...form, password: '', scriptSecret: '' });
      setSaved('Settings saved. Now send a test email to check them.');
    } catch (err) { fail(err); }
    setSaving(false);
  };

  const sendTest = async () => {
    setTestMsg(null); setTesting(true);
    try {
      const r = await api('/admin/smtp/test', { method: 'POST', admin: true, body: { to: testTo } });
      setTestMsg({ ok: true, text: r.message });
    } catch (err) {
      if (!handleAuthError(err, navigate)) setTestMsg({ ok: false, text: err.message });
    }
    setTesting(false);
  };

  const copyScript = async () => {
    try { await navigator.clipboard.writeText(SCRIPT_CODE); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  };

  if (!form) return <div><PageHeader title="Email settings" /><ErrorBox message={error} />{!error && <p className="text-sm text-ink/60">Loading...</p>}</div>;

  return (
    <div>
      <PageHeader title="Email settings" subtitle="Used for order confirmation, shipping and new-order emails." />
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={save} className="card space-y-4">
          <div>
            <label className="label" htmlFor="pv">How to send emails</label>
            <select id="pv" className="input" value={form.provider} onChange={set('provider')}>
              <option value="smtp">SMTP server (Brevo, Hostinger, etc.)</option>
              <option value="gmail_script">My Gmail (Google Apps Script, free, works on Render)</option>
            </select>
          </div>

          {isScript ? (
            <>
              <div><label className="label" htmlFor="su">Script web app URL</label><input id="su" className="input" required placeholder="https://script.google.com/macros/s/.../exec" value={form.scriptUrl} onChange={set('scriptUrl')} /></div>
              <div>
                <label className="label" htmlFor="ss">Secret key {hasSecret && <span className="font-normal text-ink/60">(leave blank to keep current)</span>}</label>
                <input id="ss" type="password" className="input" autoComplete="new-password" value={form.scriptSecret} onChange={set('scriptSecret')} />
              </div>
            </>
          ) : (
            <>
              <div><label className="label" htmlFor="h">SMTP host</label><input id="h" className="input" required placeholder="smtp-relay.brevo.com" value={form.host} onChange={set('host')} /></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="label" htmlFor="p">Port</label><input id="p" type="number" className="input" required value={form.port} onChange={set('port')} /></div>
                <div>
                  <label className="label" htmlFor="en">Encryption</label>
                  <select id="en" className="input" value={form.encryption} onChange={changeEncryption}>
                    <option value="ssl">SSL (port 465)</option>
                    <option value="tls">TLS / STARTTLS (587 or 2525)</option>
                    <option value="none">None</option>
                  </select>
                </div>
              </div>
              <div><label className="label" htmlFor="u">SMTP username</label><input id="u" className="input" autoComplete="off" value={form.username} onChange={set('username')} /></div>
              <div>
                <label className="label" htmlFor="pw">SMTP password {hasPassword && <span className="font-normal text-ink/60">(leave blank to keep current)</span>}</label>
                <input id="pw" type="password" className="input" autoComplete="new-password" value={form.password} onChange={set('password')} />
              </div>
              <div><label className="label" htmlFor="fe">From email</label><input id="fe" type="email" className="input" required value={form.fromEmail} onChange={set('fromEmail')} /></div>
            </>
          )}

          <div><label className="label" htmlFor="fn">From name</label><input id="fn" className="input" placeholder="Himalayan Prasad" value={form.fromName} onChange={set('fromName')} /></div>
          <div>
            <label className="label" htmlFor="ne">New order alerts go to</label>
            <input id="ne" type="email" className="input" placeholder="your own email" value={form.notifyEmail} onChange={set('notifyEmail')} />
          </div>
          <ErrorBox message={error} />
          {saved && <p className="rounded-lg bg-green-100 px-3 py-2 text-sm text-green-900">{saved}</p>}
          <button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save settings'}</button>
        </form>

        <div className="space-y-6">
          <div className="card space-y-4">
            <h2 className="text-lg font-bold">Send test email</h2>
            <div><label className="label" htmlFor="tt">Send test email to</label><input id="tt" type="email" className="input" value={testTo} onChange={(e) => setTestTo(e.target.value)} /></div>
            <button type="button" className="btn-outline" disabled={testing || !testTo} onClick={sendTest}>{testing ? 'Sending...' : 'Send test'}</button>
            {testMsg && <p className={`rounded-lg px-3 py-2 text-sm ${testMsg.ok ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900'}`}>{testMsg.text}</p>}
            <p className="text-xs text-ink/65">The test uses the <b>saved</b> settings, so press Save first.</p>
          </div>

          {isScript ? (
            <div className="card space-y-3 text-sm">
              <h2 className="text-lg font-bold">Gmail setup (5 minutes)</h2>
              <ol className="list-decimal space-y-1.5 pl-5">
                <li>Open <b>script.google.com</b> with the Gmail you want to send from. Click <b>New project</b>.</li>
                <li>Delete everything and paste the code below. Change the SECRET line to your own long random text.</li>
                <li>Click <b>Deploy</b> &gt; <b>New deployment</b> &gt; type <b>Web app</b>. Execute as: <b>Me</b>. Who has access: <b>Anyone</b>. Press Deploy.</li>
                <li>Allow the permission when Google asks (Advanced &gt; Go to project). Copy the <b>Web app URL</b>.</li>
                <li>Paste that URL and the same secret in the form, Save, then Send test.</li>
              </ol>
              <button type="button" className="btn-outline" onClick={copyScript}>{copied ? 'Copied' : 'Copy script'}</button>
              <pre className="max-h-64 overflow-auto rounded-lg bg-ink/90 p-3 text-xs text-cream">{SCRIPT_CODE}</pre>
              <p className="text-xs text-ink/65">Emails go out from that Gmail. Free Gmail allows about 100 emails a day. After you change the script, deploy a <b>new version</b> (Manage deployments &gt; Edit &gt; New version).</p>
            </div>
          ) : (
            <div className="card space-y-1 text-xs text-ink/65">
              <p>Brevo (free): host <code>smtp-relay.brevo.com</code>, port <code>2525</code>, TLS, username = SMTP login, password = SMTP key.</p>
              <p>Render free blocks SMTP ports 25, 465 and 587. Gmail SMTP will time out there, so choose "My Gmail" above instead.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
