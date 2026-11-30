
import { useState } from "react";
import {
  Code2, BrainCircuit, ShieldCheck, Bug, FileCode2,
  Gauge, LayoutDashboard, Settings, Bell, Sparkles,
  Play, Copy, CheckCircle2, AlertTriangle, Terminal,
  Menu, X, Zap, Activity, ArrowUpRight, FlaskConical,
  WandSparkles, RefreshCw
} from "lucide-react";
import "./App.css";

const API = "http://127.0.0.1:8000";

const tools = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Code Analyzer", icon: Code2 },
  { name: "AI Debugger", icon: Bug },
  { name: "Code Reviewer", icon: ShieldCheck },
  { name: "Code Explainer", icon: BrainCircuit },
  { name: "Test Generator", icon: FlaskConical },
  { name: "Optimizer", icon: Gauge },
];

const endpoints = {
  "Code Analyzer": "/api/v1/ai/analyze",
  "AI Debugger": "/api/v1/ai/debug",
  "Code Reviewer": "/api/v1/ai/review",
  "Code Explainer": "/api/v1/ai/explain",
  "Test Generator": "/api/v1/ai/generate-tests",
};

const descriptions = {
  "Code Analyzer": "Inspect Python syntax, structure, complexity and security patterns.",
  "AI Debugger": "Identify common coding and security issues in your Python program.",
  "Code Reviewer": "Review formatting, documentation and code structure.",
  "Code Explainer": "Understand your Python program through a structured explanation.",
  "Test Generator": "Generate Python unittest templates for your functions.",
  "Optimizer": "Review code complexity and identify possible improvements.",
};

const titles = {
  "Code Analyzer": "Code Intelligence",
  "AI Debugger": "Smart Debugger",
  "Code Reviewer": "Code Quality Review",
  "Code Explainer": "Code Understanding",
  "Test Generator": "Automated Test Generator",
  "Optimizer": "Code Optimization",
};

function App() {
  const [code, setCode] = useState(
`def calculate_total(price, quantity):
    total = price * quantity
    return total

print(calculate_total(100, 5))`
  );

  const [active, setActive] = useState("Overview");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [backendStatus, setBackendStatus] = useState("Checking");

  async function checkBackend() {
    try {
      const response = await fetch(`${API}/health`);
      if (!response.ok) throw new Error("Backend unavailable");
      setBackendStatus("Online");
    } catch {
      setBackendStatus("Offline");
    }
  }

  async function runTool() {
    if (!code.trim()) {
      setError("Please enter Python code first.");
      return;
    }

    if (!endpoints[active]) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API}${endpoints[active]}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "The analysis request failed."
        );
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Unable to connect to CODEVANTA AI backend.");
    } finally {
      setLoading(false);
    }
  }

  function selectTool(name) {
    setActive(name);
    setResult(null);
    setError("");
    setMenuOpen(false);
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Unable to copy code. Please copy it manually.");
    }
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(result, null, 2)
      );
    } catch {
      setError("Unable to copy results.");
    }
  }

  const activeTool = active === "Overview" ? "Code Analyzer" : active;
  const isAnalyzer = activeTool === "Code Analyzer";

  return (
    <div className="app-shell">

      <aside className={`sidebar ${menuOpen ? "show" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={25}/>
          </div>
          <div>
            <h2>CODEVANTA<span> AI</span></h2>
            <small>INTELLIGENCE PLATFORM</small>
          </div>
          <button className="close-menu" onClick={() => setMenuOpen(false)}>
            <X/>
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav>
          {tools.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${active === item.name ? "active" : ""}`}
                onClick={() => selectTool(item.name)}
              >
                <Icon size={19}/>
                <span>{item.name}</span>
                {item.name === "Code Analyzer" &&
                  <span className="nav-dot"/>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <Sparkles size={23}/>
            <h3>Build smarter code.</h3>
            <p>Your intelligent development workspace.</p>
          </div>

          <button className="nav-item">
            <Settings size={19}/>
            <span>Settings</span>
          </button>

          <div className="profile">
            <div className="avatar">CV</div>
            <div>
              <strong>Developer</strong>
              <small>Local Workspace</small>
            </div>
            <Activity size={17}/>
          </div>
        </div>
      </aside>

      {menuOpen && (
        <div className="overlay" onClick={() => setMenuOpen(false)}/>
      )}

      <main className="main-area">
        <header className="topbar">
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(true)}
          >
            <Menu/>
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> {active}
          </div>

          <div className="top-actions">
            <button
              className="system-status"
              onClick={checkBackend}
              title="Check backend connection"
            >
              <span className={`status-dot ${backendStatus === "Offline" ? "offline" : ""}`}/>
              {backendStatus === "Checking" ? "CHECK CONNECTION" : `BACKEND ${backendStatus.toUpperCase()}`}
            </button>
            <button className="icon-button" onClick={checkBackend}>
              <RefreshCw size={17}/>
            </button>
            <button className="icon-button">
              <Bell size={19}/>
            </button>
          </div>
        </header>

        <div className="content">

          <section className="welcome">
            <div>
              <div className="eyebrow">
                <Sparkles size={15}/>
                INTELLIGENT SOFTWARE ENGINEERING
              </div>

              <h1>
                {active === "Overview"
                  ? <>Code beyond <span>limits.</span></>
                  : <>{active.split(" ")[0]} <span>{active.split(" ").slice(1).join(" ")}</span></>}
              </h1>

              <p>
                {active === "Overview"
                  ? "Analyze, understand and improve your code with CODEVANTA AI."
                  : descriptions[active] || "Explore intelligent software engineering tools."}
              </p>
            </div>

            <div className="date-chip">
              <Zap size={16}/> AI WORKSPACE
            </div>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon purple"><Code2/></div>
              <span>AI MODULES</span>
              <h2>08</h2>
              <small>Developer tools</small>
            </div>

            <div className="stat-card">
              <div className="stat-icon blue"><Activity/></div>
              <span>BACKEND STATUS</span>
              <h2 className="online-text">
                {backendStatus === "Checking" ? "..." : backendStatus.toUpperCase()}
              </h2>
              <small>Python API connection</small>
            </div>

            <div className="stat-card">
              <div className="stat-icon green"><ShieldCheck/></div>
              <span>ANALYSIS MODE</span>
              <h2>STATIC</h2>
              <small>Python AST analysis</small>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange"><Gauge/></div>
              <span>CODE QUALITY</span>
              <h2>{result?.score ?? "--"}{result?.score !== undefined ? "%" : ""}</h2>
              <small>Latest analyzer score</small>
            </div>
          </section>

          <section className="workspace-grid">
            <div className="panel editor-panel">

              <div className="panel-heading">
                <div>
                  <div className="panel-title">
                    <FileCode2 size={19}/>
                    {titles[activeTool] || "Code Intelligence"}
                  </div>
                  <p>{descriptions[activeTool]}</p>
                </div>
                <span className="language-tag">PYTHON</span>
              </div>

              <div className="editor-toolbar">
                <span><span className="file-dot"/> main.py</span>
                <button onClick={copyCode}>
                  {copied ? <CheckCircle2 size={15}/> : <Copy size={15}/>}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              <textarea
                className="code-editor"
                spellCheck="false"
                value={code}
                onChange={e => setCode(e.target.value)}
                placeholder="Write your Python code here..."
              />

              <div className="editor-footer">
                <span><Terminal size={15}/> Python static analyzer</span>
                <button
                  className="analyze-button"
                  onClick={runTool}
                  disabled={loading || !code.trim()}
                >
                  {loading
                    ? "Processing..."
                    : <><Play size={16} fill="currentColor"/> Run {activeTool}</>}
                </button>
              </div>

              {error && (
                <div className="error-message">
                  <AlertTriangle size={17}/>
                  {error}
                </div>
              )}
            </div>

            <div className="panel results-panel">
              <div className="panel-heading">
                <div>
                  <div className="panel-title">
                    <BrainCircuit size={19}/> Intelligence Results
                  </div>
                  <p>Output from the selected developer tool.</p>
                </div>
                <span className="result-tag">
                  {result ? "COMPLETE" : "READY"}
                </span>
              </div>

              {!result && !loading && (
                <div className="empty-state">
                  <div className="empty-icon">
                    <BrainCircuit size={34}/>
                  </div>
                  <h3>Ready to process</h3>
                  <p>Enter your code and run {activeTool} to see results.</p>
                  <div className="empty-hint">
                    <Sparkles size={15}/> Powered by CODEVANTA AI
                  </div>
                </div>
              )}

              {loading && (
                <div className="empty-state">
                  <div className="loader"/>
                  <h3>Processing your code...</h3>
                  <p>Analyzing code structure and patterns.</p>
                </div>
              )}

              {result && (
                <div className="results-content">

                  {isAnalyzer && (
                    <>
                      <div className="score-box">
                        <div>
                          <small>CODE QUALITY SCORE</small>
                          <h2>{result.score}<span>/100</span></h2>
                        </div>
                        <div className="score-circle">{result.score}%</div>
                      </div>

                      <div className="result-metrics">
                        <div>
                          <strong>{result.metrics?.total_functions ?? 0}</strong>
                          <small>Functions</small>
                        </div>
                        <div>
                          <strong>{result.metrics?.total_classes ?? 0}</strong>
                          <small>Classes</small>
                        </div>
                        <div>
                          <strong>{result.issues?.length ?? 0}</strong>
                          <small>Issues</small>
                        </div>
                      </div>
                    </>
                  )}

                  {activeTool === "AI Debugger" && (
                    <>
                      <div className="score-box">
                        <div>
                          <small>DEBUGGING STATUS</small>
                          <h2>{result.status === "completed" ? "Complete" : "Error"}</h2>
                        </div>
                        <div className="score-circle">
                          {result.total_issues ?? 0}
                        </div>
                      </div>
                      <div className="result-section">
                        <h4>DETECTED ISSUES</h4>
                        {result.issues?.map((item, i) => (
                          <div className="issue-item" key={i}>
                            <AlertTriangle size={16}/>
                            <div>
                              <strong>{item.type}</strong>
                              <p>{item.message}</p>
                              {item.line && <p>Line {item.line}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {activeTool === "Code Reviewer" && (
                    <>
                      <div className="score-box">
                        <div>
                          <small>REVIEW STATUS</small>
                          <h2>Completed</h2>
                        </div>
                        <div className="score-circle">
                          {result.quality_checks ?? 0}
                        </div>
                      </div>
                      <div className="result-section">
                        <h4>QUALITY ISSUES</h4>
                        {result.issues?.length
                          ? result.issues.map((item, i) => (
                            <div className="issue-item" key={i}>
                              <AlertTriangle size={16}/>
                              <div>
                                <strong>{item.type} · Line {item.line}</strong>
                                <p>{item.message}</p>
                              </div>
                            </div>
                          ))
                          : <p className="success-message">No obvious quality issues found.</p>}
                      </div>
                      <div className="result-section">
                        <h4>REVIEW SUGGESTIONS</h4>
                        {result.suggestions?.map((item, i) => (
                          <div className="suggestion" key={i}>✦ {item}</div>
                        ))}
                      </div>
                    </>
                  )}

                  {activeTool === "Code Explainer" && (
                    <>
                      <div className="score-box">
                        <div>
                          <small>PROGRAM SUMMARY</small>
                          <h2>Explained</h2>
                        </div>
                        <div className="score-circle">
                          <BrainCircuit size={23}/>
                        </div>
                      </div>
                      <div className="result-section">
                        <h4>SUMMARY</h4>
                        <p className="result-description">{result.summary}</p>
                      </div>
                      <div className="result-section">
                        <h4>FUNCTIONS</h4>
                        {result.functions?.map((item, i) => (
                          <div className="suggestion" key={i}>
                            <strong>{item.name}()</strong>
                            <p>Parameters: {item.arguments.join(", ") || "None"}</p>
                            <p>Line: {item.line}</p>
                          </div>
                        ))}
                      </div>
                      <div className="result-section">
                        <h4>STEP-BY-STEP EXPLANATION</h4>
                        {result.step_by_step?.map((item, i) => (
                          <div className="suggestion" key={i}>
                            {i + 1}. {item}
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {activeTool === "Test Generator" && (
                    <>
                      <div className="score-box">
                        <div>
                          <small>TEST GENERATION</small>
                          <h2>Completed</h2>
                        </div>
                        <div className="score-circle">
                          {result.functions_found ?? 0}
                        </div>
                      </div>
                      <div className="result-section">
                        <h4>GENERATED TEST TEMPLATE</h4>
                        <pre className="generated-code">
                          {result.test_code}
                        </pre>
                      </div>
                      <p className="result-description">{result.note || result.message}</p>
                    </>
                  )}

                  <div className="result-section">
                    <h4>COMPLETE API RESPONSE</h4>
                    <button className="copy-result" onClick={copyResult}>
                      <Copy size={14}/> Copy JSON response
                    </button>
                    <pre className="generated-code">
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="bottom-banner">
            <div className="banner-icon"><Sparkles size={23}/></div>
            <div>
              <h3>Engineering intelligence. Reimagined.</h3>
              <p>CODEVANTA AI — One workspace for smarter software development.</p>
            </div>
            <ArrowUpRight className="banner-arrow"/>
          </section>

          <footer>
            © 2026 CODEVANTA AI
            <span>BUILT FOR THE NEXT GENERATION OF DEVELOPERS</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
