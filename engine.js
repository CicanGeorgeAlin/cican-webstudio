// CICAN WEBSTUDIO AI redesign client.
// Set this to the deployed Worker endpoint, e.g.
// https://cican-webstudio-ai.<account>.workers.dev/api/analyze
const CICAN_AI_ENDPOINT = "";

(() => {
  const form = document.getElementById("builderForm");
  if (!form) return;
  const input = document.getElementById("siteUrl");
  const frame = document.getElementById("frame");
  const status = document.getElementById("status");
  const label = document.getElementById("previewLabel");
  const button = form.querySelector('button[type="submit"]');
  const requestButton = document.getElementById("request");
  const styles = { studio: "Creative Studio", editorial: "Editorial", future: "Future", luxe: "Luxury" };
  const colours = { lime: "#b4ff55", blue: "#597dff", coral: "#ff6d79", violet: "#b18aff" };
  let latest = null;
  let requestNumber = 0;

  const css = document.createElement("style");
  css.textContent = `
    .ai-report{padding:18px 7%;background:#fff;color:#19171c;border-top:1px solid #1112}
    .ai-report small{font-size:8px;letter-spacing:1.6px;font-weight:900;color:#6b6671}
    .ai-report h3{font:700 19px/1.1 "Space Grotesk",sans-serif;margin:7px 0}
    .ai-report p{font-size:10px;line-height:1.55;color:#5f5a64;margin:5px 0}
    .ai-report-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}
    .ai-report-card{padding:11px;background:#f2f0f3;border-radius:4px}
    .ai-report-card b{font:700 11px "Space Grotesk",sans-serif}
    .ai-report-card p{margin-top:5px}
    .ai-insights{margin:12px 0 0;padding-left:17px;font-size:10px;line-height:1.65;color:#45414b}
    .ai-proof{font-size:8px!important;color:#817b87!important;margin-top:12px!important}
    @media(max-width:600px){.ai-report-grid{grid-template-columns:1fr}}
  `;
  document.head.appendChild(css);

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
    }[c]));
  }
  function safeUrl(value) {
    let url;
    try { url = new URL(/^https?:\/\//i.test(value) ? value : "https://" + value); }
    catch { throw new Error("Please enter a valid website address."); }
    if (url.protocol !== "https:" || !url.hostname.includes(".") || url.username || url.password)
      throw new Error("Please enter a public HTTPS website address.");
    return url.href;
  }
  function render(analysis) {
    const name = esc(analysis.businessName || "Your business");
    const headline = esc(analysis.headline || "A better digital first impression.");
    const sub = esc(analysis.subheadline || "");
    const cta = esc(analysis.cta || "GET IN TOUCH");
    const style = document.querySelector("[data-style][aria-pressed=true]")?.dataset.style || "studio";
    const colour = document.querySelector("[data-color][aria-pressed=true]")?.dataset.color || "lime";
    const sections = Array.isArray(analysis.sections) ? analysis.sections : [];
    const recommendations = Array.isArray(analysis.recommendations) ? analysis.recommendations : [];
    frame.innerHTML = `
      <div class="demo ${style}" style="--accent:${colours[colour]}">
        <div class="demo-nav"><strong>${name.toUpperCase()}</strong><span>ABOUT&nbsp;&nbsp; SERVICES&nbsp;&nbsp; CONTACT</span><span class="talk">LET’S TALK ↗</span></div>
        <div class="demo-hero">
          <div><div class="demo-kicker">AI REDESIGN CONCEPT · ${esc(analysis.businessType || "YOUR BUSINESS").toUpperCase()}</div>
            <h2>${headline}</h2><p>${sub}</p><span class="cta">${cta} ↗</span></div>
          <div class="art"><i></i></div>
        </div>
        <div class="demo-foot"><span>BASED ON YOUR WEBSITE</span><span>CICAN WEBSTUDIO CONCEPT</span></div>
      </div>
      <section class="ai-report">
        <small>WHAT THE ENGINE FOUND</small>
        <h3>${name}</h3>
        <p>${esc(analysis.summary || "A new digital direction based on the content available on your homepage.")}</p>
        <div class="ai-report-grid">${sections.map(s => `<article class="ai-report-card"><b>${esc(s.title)}</b><p>${esc(s.description)}</p></article>`).join("")}</div>
        ${recommendations.length ? `<ul class="ai-insights">${recommendations.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
        <p class="ai-proof">Analysis based on the public homepage at ${esc(analysis.source?.url || "")}. This is a concept, not a finished or published website.</p>
      </section>`;
    label.textContent = "AI REDESIGN · " + (styles[style] || "CUSTOM") + " · " + colour.toUpperCase();
    latest = analysis;
    if (requestButton) requestButton.disabled = false;
    window.CICAN_WEBSTUDIO_ANALYSIS = analysis;
  }

  form.addEventListener("submit", async () => {
    const thisRequest = ++requestNumber;
    let url;
    try { url = safeUrl(input.value.trim()); }
    catch (error) { status.textContent = error.message; return; }
    if (!CICAN_AI_ENDPOINT) {
      status.textContent = "Secure website analysis is not connected yet. Your link has not been analysed; the personalised preview will activate when the private AI engine is deployed.";
      return;
    }
    button.disabled = true;
    button.textContent = "ANALYSING WEBSITE…";
    status.textContent = "Reading your public homepage and preparing a tailored redesign…";
    try {
      const response = await fetch(CICAN_AI_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          style: document.querySelector("[data-style][aria-pressed=true]")?.dataset.style || "studio",
          color: document.querySelector("[data-color][aria-pressed=true]")?.dataset.color || "lime"
        })
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || "The AI engine could not analyse this website.");
      if (thisRequest !== requestNumber) return;
      render(data.analysis);
      status.textContent = "Website analysed. Your tailored AI redesign concept is ready — change the style or colour to explore.";
    } catch (error) {
      if (thisRequest === requestNumber) status.textContent = error.message || "Could not reach the AI engine. Your visual concept is still available.";
    } finally {
      if (thisRequest === requestNumber) {
        button.disabled = false;
        button.textContent = "CREATE MY PREVIEW ↗";
      }
    }
  });

  document.querySelectorAll("[data-style],[data-color]").forEach(control => {
    control.addEventListener("click", () => {
      if (latest) render(latest);
    });
  });
})();
