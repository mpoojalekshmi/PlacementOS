import "../../styles/auth.css";

export default function AuthLoader() {
  return (
    <div className="auth-loader-page" role="status">
      <div className="auth-spinner"></div>

      <h2>PlacementOS</h2>

      <p>Verifying your session...</p>
    </div>
  );
}