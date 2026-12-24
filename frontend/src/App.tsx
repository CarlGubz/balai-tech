import { useCallback, useState } from "react";
import { api } from "./api";
import { About } from "./components/About";
import { Clients } from "./components/Clients";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Process } from "./components/Process";
import { Projects } from "./components/Projects";
import { Services } from "./components/Services";
import { useTheme } from "./theme";
import { useApi } from "./useApi";
import { useReveal } from "./useReveal";

export default function App() {
  const company = useApi(api.company);
  const services = useApi(api.services);
  const projects = useApi(api.projects);
  const clients = useApi(api.clients);
  const { theme, toggle } = useTheme();
  const [presetService, setPresetService] = useState("");

  const discuss = useCallback((slug: string) => {
    setPresetService(slug);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const loading = company.loading || services.loading || projects.loading || clients.loading;
  const error = company.error || services.error || projects.error || clients.error;
  const ready = !loading && !error && !!company.data;
  useReveal(ready);

  const serviceList = services.data ?? [];
  const projectList = projects.data ?? [];

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header theme={theme} onToggleTheme={toggle} ready={ready} />
      <main id="main">
        {loading && (
          <div className="state" role="status">
            <span className="spinner spinner--lg" aria-hidden="true" />
            <span>Loading…</span>
          </div>
        )}
        {!loading && error && (
          <div className="state state--error" role="alert">
            <h1>We couldn't load the site</h1>
            <p>{error}. Please check that the API is running, then refresh.</p>
          </div>
        )}
        {ready && company.data && (
          <>
            <Hero company={company.data} services={serviceList} />
            <About company={company.data} services={serviceList} projects={projectList} />
            <Services services={serviceList} onDiscuss={discuss} />
            <Projects projects={projectList} services={serviceList} onDiscuss={discuss} />
            <Process />
            <Clients clients={clients.data ?? []} services={serviceList} />
            <Contact company={company.data} services={serviceList} presetService={presetService} />
          </>
        )}
      </main>
      <Footer company={company.data} services={serviceList} />
    </>
  );
}
