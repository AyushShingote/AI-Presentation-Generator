import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { getAuth, saveAuth } from '../services/authStorage';
import { authenticate } from '../services/deckService';

function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  if (getAuth()) return <Navigate to="/" replace />;

  const change = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      saveAuth(await authenticate(mode, values));
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const field = (name, label, type, extra) => (
    <label>
      {label}
      <input name={name} type={type} value={values[name]} onChange={change} required {...extra} />
    </label>
  );

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h1>{isRegister ? 'Create account' : 'Log in to SlideGen'}</h1>
        {isRegister && field('name', 'Name', 'text')}
        {field('email', 'Email', 'email')}
        {field('password', 'Password', 'password', isRegister ? { minLength: 8, maxLength: 72 } : {})}
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button type="submit" className="auth-submit" disabled={busy}>
          {busy ? 'Please wait…' : isRegister ? 'Sign up' : 'Log in'}
        </button>
        <button type="button" className="auth-switch" onClick={() => { setMode(isRegister ? 'login' : 'register'); setError(''); }}>
          {isRegister ? 'Already have an account? Log in' : 'New here? Create an account'}
        </button>
      </form>
    </div>
  );
}

export default Login;
