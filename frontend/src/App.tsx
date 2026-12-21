import { useCallback, useState } from "react";
import { api } from "./api";
import { About } from "./components/About";
import { Clients } from "./components/Clients";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Projects } from "./components/Projects";
import { Services } from "./components/Services";
import { useApi } from "./useApi";

export default function App() {
  const company = useApi(api.company);
  const services = useApi(api.services);
  const projects = useApi(api.projects);
  const clients = useApi(api.clients);
  const [presetService, setPresetService] = useState("");

  const discuss = useCallback((slug: string) => {
    setPresetService(slug);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const loading = company.loading || services.loading || projects.loading || clients.loading;
  const error = company.error || services.error || projects.error || clients.error;

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main">
        {loading && (
          <div className="state" role="status">
            Loading…
          </div>
        )}
        {!loading && error && (
          <div className="state state--error" role="alert">
            <h1>We couldn't load the site</h1>
            <p>{error}. Please check that the API is running, then refresh.</p>
          </div>
        )}
        {!loading && !error && company.data && (
          <>
            <Hero company={company.data} services={services.data ?? []} />
            <About company={company.data} />
            <Services services={services.data ?? []} onDiscuss={discuss} />
            <Projects projects={projects.data ?? []} services={services.data ?? []} onDiscuss={discuss} />
            <Clients clients={clients.data ?? []} services={services.data ?? []} />
            <Contact company={company.data} services={services.data ?? []} presetService={presetService} />
          </>
        )}
      </main>
      <Footer company={company.data} />
    </>
  );
}
