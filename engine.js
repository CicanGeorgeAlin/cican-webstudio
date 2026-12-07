// CICAN WEBSTUDIO AI redesign client.
// Set this to the deployed Worker endpoint, e.g.
// https://cican-webstudio-ai.<account>.workers.dev/api/analyze
const CICAN_AI_ENDPOINT = "https://cican-webstudio-ai.george-cican.workers.dev/api/analyze";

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

    .demo{min-height:0}
    .cican-site-nav{height:52px;padding:0 6%;display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #1112;font-size:8px;font-weight:900;letter-spacing:.5px}
    .cican-site-nav a{text-decoration:none;color:inherit}
    .cican-site-nav>div{display:flex;gap:18px;color:#68656b;font-size:7px}
    .cican-site-nav .cican-nav-cta{background:var(--accent);padding:10px 12px}
    .demo-hero{min-height:255px}
    .demo-copy{min-width:0}
    .demo-hero .art{display:flex;align-items:end;justify-content:center}
    .demo-hero .art span{position:relative;z-index:2;color:#ffffffbd;font:700 8px "Space Grotesk",sans-serif;letter-spacing:2px;margin-bottom:12px}
    .cican-preview-intro{padding:32px 7%;background:#f7f6f1;color:#191a18;border-top:1px solid #1111}
    .cican-preview-intro small,.cican-preview-sectionhead small,.cican-preview-bottom small{font-size:7px;letter-spacing:1.6px;font-weight:900;color:#777}
    .cican-preview-intro h3{font:700 25px "Space Grotesk",sans-serif;letter-spacing:-1px;margin:9px 0}
    .cican-preview-intro p{max-width:620px;font-size:10px;line-height:1.7;color:#625e67}
    .cican-preview-services{padding:30px 7%;background:#e8e7e1;color:#171817}
    .cican-preview-sectionhead h3{font:700 24px "Space Grotesk",sans-serif;letter-spacing:-1px;margin:8px 0 17px}
    .cican-preview-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
    .cican-preview-card{padding:15px;background:#fff9;border:1px solid #1111;min-height:110px}
    .cican-preview-card>span{font:700 9px "Space Grotesk",sans-serif;color:#7a8d4a}
    .cican-preview-card h3{font:700 13px "Space Grotesk",sans-serif;margin:12px 0 6px}
    .cican-preview-card p{font-size:9px;line-height:1.55;color:#65616a;margin:0}
    .cican-preview-bottom{padding:25px 7%;background:#20211f;color:#fff;display:flex;justify-content:space-between;align-items:center;gap:18px}
    .cican-preview-bottom small{color:var(--accent)}
    .cican-preview-bottom h3{font:700 22px "Space Grotesk",sans-serif;margin:7px 0}
    .cican-preview-bottom p{font-size:9px;color:#c2c3bd;margin:0}
    .cican-preview-bottom>a{background:var(--accent);color:#171817;padding:12px 14px;font-size:8px;font-weight:900;text-decoration:none;white-space:nowrap}
    .cican-preview-footer{display:flex;justify-content:space-between;gap:12px;padding:12px 7%;background:#101111;color:#d4d4ce;font-size:7px;letter-spacing:1px}
    .cican-preview-footer b{font:700 10px "Space Grotesk",sans-serif}
    .demo.future .cican-preview-intro,.demo.future .cican-preview-services{background:#171b28;color:#fff}
    .demo.future .cican-preview-intro p,.demo.future .cican-preview-card p{color:#c3c4d0}
    .demo.future .cican-preview-card{background:#ffffff0b;border-color:#ffffff20}
    .demo.future .cican-preview-sectionhead small,.demo.future .cican-preview-intro small{color:#b4a7ed}
    .demo.future .cican-preview-bottom{background:#080a11}
    .demo.luxe .cican-preview-intro,.demo.luxe .cican-preview-services{background:#24211c;color:#f8f2e8}
    .demo.luxe .cican-preview-intro p,.demo.luxe .cican-preview-card p{color:#c6bcae}
    .demo.luxe .cican-preview-card{background:#ffffff09;border-color:#ffffff20}
    .demo.luxe .cican-preview-sectionhead small,.demo.luxe .cican-preview-intro small{color:#c9ac7b}
    .demo.luxe .cican-preview-bottom{background:#100f0d}
    @media(max-width:600px){
      .cican-site-nav{padding:0 14px}.cican-site-nav>div{gap:9px;font-size:6px}
      .cican-site-nav .cican-nav-cta{padding:8px;font-size:7px}
      .cican-preview-grid{grid-template-columns:1fr}
      .cican-preview-card{min-height:0}
      .cican-preview-bottom{align-items:flex-start;flex-direction:column}
      .cican-preview-footer{flex-direction:column}
    }
\n    .ai-report{padding:18px 7%;background:#fff;color:#19171c;border-top:1px solid #1112}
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
    const sections = Array.isArray(analysis.sections) ? analysis.sections.slice(0, 3) : [];
    const recommendations = Array.isArray(analysis.recommendations) ? analysis.recommendations.slice(0, 3) : [];
    const cards = sections.length ? sections.map((s, i) => `
      <article class="cican-preview-card"><span>0${i + 1}</span><h3>${esc(s.title || "What we do")}</h3><p>${esc(s.description || "")}</p></article>`).join("") : `
      <article class="cican-preview-card"><span>01</span><h3>What you offer</h3><p>Present your core services clearly, using the details available on your current website.</p></article>`;
    const insights = recommendations.length ? recommendations.map(x => `<li>${esc(x)}</li>`).join("") : "<li>Make the main customer action easier to find.</li>";
    frame.innerHTML = `
      <div class="demo ${style}" style="--accent:${colours[colour]}">
        <nav class="cican-site-nav"><a href="#cican-home">${name.toUpperCase()}</a><div><a href="#cican-services">SERVICES</a><a href="#cican-about">ABOUT</a><a href="#cican-contact">CONTACT</a></div><a class="cican-nav-cta" href="#cican-contact">LET'S TALK ↗</a></nav>
        <section class="demo-hero" id="cican-home">
          <div class="demo-copy"><div class="demo-kicker">${esc(analysis.businessType || "YOUR BUSINESS").toUpperCase()} · A NEW DIGITAL DIRECTION</div>
            <h2>${headline}</h2><p>${sub}</p><a class="cta" href="#cican-contact">${cta} ↗</a></div>
          <div class="art"><i></i><span>${name.toUpperCase()}</span></div>
        </section>
        <section class="cican-preview-intro" id="cican-about"><small>THE BUSINESS</small><h3>${name}</h3><p>${esc(analysis.summary || "A clearer, more confident introduction to the business, based on the information on its current homepage.")}</p></section>
        <section class="cican-preview-services" id="cican-services"><div class="cican-preview-sectionhead"><small>WHAT MATTERS TO YOUR CUSTOMERS</small><h3>A clearer way to explore.</h3></div><div class="cican-preview-grid">${cards}</div></section>
        <section class="cican-preview-bottom" id="cican-contact"><div><small>READY TO TAKE THE NEXT STEP?</small><h3>${cta.toUpperCase()}</h3><p>${esc(analysis.audience ? "Designed around " + analysis.audience + "." : "Give visitors a clear next step and make it simple to get in touch.")}</p></div><a href="#cican-home">${cta} ↗</a></section>
        <footer class="cican-preview-footer"><b>${name.toUpperCase()}</b><span>REDESIGN CONCEPT BY CICAN WEBSTUDIO</span></footer>
      </div>
      <section class="ai-report">
        <small>WHAT THE ENGINE FOUND</small>
        <h3>${name}</h3>
        <p>${esc(analysis.summary || "A new digital direction based on the content available on the public homepage.")}</p>
        <div class="ai-report-grid">
          <article class="ai-report-card"><b>Business type</b><p>${esc(analysis.businessType || "Not clearly identified")}</p></article>
          <article class="ai-report-card"><b>Likely audience</b><p>${esc(analysis.audience || "Not clearly identified from the homepage")}</p></article>
          <article class="ai-report-card"><b>Primary goal</b><p>${esc(analysis.primaryGoal || "Make the next customer action clearer")}</p></article>
        </div>
        <small style="display:block;margin-top:16px">RECOMMENDED IMPROVEMENTS</small>
        <ul class="ai-insights">${insights}</ul>
        <p class="ai-proof">Analysis based on the public homepage at ${esc(analysis.source?.url || "")}. The page above is an interactive visual concept, not a finished or published website. Business details should be checked before production.</p>
      </section>`;
    label.textContent = "AI REDESIGN · " + (styles[style] || "CUSTOM") + " · " + colour.toUpperCase();
    latest = analysis;
    if (requestButton) requestButton.disabled = false;
    window.CICAN_WEBSTUDIO_ANALYSIS = analysis;
  }

  if (requestButton) {
    requestButton.textContent = "COPY REDESIGN BRIEF ↗";
    requestButton.addEventListener("click", async () => {
      if (!latest) return;
      const style = document.querySelector("[data-style][aria-pressed=true]")?.dataset.style || "studio";
      const colour = document.querySelector("[data-color][aria-pressed=true]")?.dataset.color || "lime";
      const brief = [
        "CICAN WEBSTUDIO — REDESIGN REQUEST",
        "",
        "Business: " + (latest.businessName || "Not identified"),
        "Current website: " + (latest.source?.url || "Not supplied"),
        "Design direction: " + (styles[style] || style),
        "Accent colour: " + colour,
        "",
        "Analysis summary:",
        latest.summary || "See the redesign concept.",
        "",
        "Recommended improvements:",
        ...(Array.isArray(latest.recommendations) ? latest.recommendations.map((item, index) => (index + 1) + ". " + item) : []),
        "",
        "I would like to discuss turning this concept into a complete, working website."
      ].join("\\n");
      try {
        await navigator.clipboard.writeText(brief);
        status.textContent = "Redesign brief copied. Paste it into a message to CICAN to request the build.";
      } catch {
        status.textContent = "Clipboard access was blocked. Please copy the website address and business name to contact CICAN.";
      }
    });
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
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
      if (thisRequest === requestNumber) status.textContent = error.message || "Could not reach the AI engine. No new redesign was generated; please try again.";
    } finally {
      if (thisRequest === requestNumber) {
        button.disabled = false;
        button.textContent = "REVEAL MY WEBSITE'S POTENTIAL ↗";
      }
    }
  });

  document.querySelectorAll("[data-style],[data-color]").forEach(control => {
    control.addEventListener("click", () => {
      const selector = control.hasAttribute("data-style") ? "[data-style]" : "[data-color]";
      document.querySelectorAll(selector).forEach(item => item.setAttribute("aria-pressed", String(item === control)));
      if (latest) render(latest);
    });
  });
})();
