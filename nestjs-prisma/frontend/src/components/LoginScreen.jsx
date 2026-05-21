export function LoginScreen({ onLogin }) {
  return (
    <div className="screen center">
      <div className="card login-card">
        <div className="brand">
          <span className="logo">🔔</span>
          <h1>NotifyHub</h1>
          <p>Demo login — watch Kafka + Postgres behind the scenes</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onLogin();
          }}
        >
          <label>
            Email
            <input type="email" defaultValue="demo@notifyhub.app" required />
          </label>
          <label>
            Password
            <input type="password" defaultValue="password" required />
          </label>
          <button type="submit" className="btn primary">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
