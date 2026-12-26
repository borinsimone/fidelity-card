import { Component, type ReactNode } from "react";

export default class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="recovery-page">
        <section className="recovery-panel" aria-labelledby="error-title">
          <h1 id="error-title">La pagina si è interrotta</h1>
          <p>
            Ricarica per riprovare. Questa operazione non cancella i dati
            dimostrativi salvati nel browser.
          </p>
          <button className="primary-btn" onClick={() => location.reload()}>
            Ricarica la pagina
          </button>
        </section>
      </main>
    );
  }
}
