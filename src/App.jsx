import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ clientName: "", industry: "", topic: "", audience: "", context: "" });
  const [loading, setLoading] = useState(false);
  const [proposal, setProposal] = useState(null);
  const [error, setError] = useState(null);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const generate = async () => {
    if (!form.clientName || !form.industry || !form.topic || !form.audience) {
      setError("Please fill in the first four fields.");
      return;
    }
    setLoading(true);
    setError(null);
    setProposal(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: "Write a training proposal for " + form.clientName + " in the " + form.industry + " industry. Topic: " + form.topic + ". Audience: " + form.audience + ". Include executive summary, objectives, programme outline, delivery approach, expected outcomes, and next steps. Around 400-500 words. No pricing."
        })
      });
      const data = await res.json();
      if (data.error) { setError("API error: " + data.error.message); return; }
      setProposal(data.content[0].text);
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{maxWidth:700,margin:"0 auto",padding:40,fontFamily:"sans-serif"}}>
      <h1>Proposal Generator</h1>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,margin:"24px 0"}}>
        <div><label>Client Name</label><br/><input value={form.clientName} onChange={update("clientName")} style={{width:"100%",padding:8,marginTop:4}} /></div>
        <div><label>Industry</label><br/><input value={form.industry} onChange={update("industry")} style={{width:"100%",padding:8,marginTop:4}} /></div>
        <div><label>Training Topic</label><br/><input value={form.topic} onChange={update("topic")} style={{width:"100%",padding:8,marginTop:4}} /></div>
        <div><label>Audience</label><br/><input value={form.audience} onChange={update("audience")} style={{width:"100%",padding:8,marginTop:4}} /></div>
        <div style={{gridColumn:"1/-1"}}><label>Additional context</label><br/><textarea value={form.context} onChange={update("context")} style={{width:"100%",padding:8,marginTop:4,height:80}} /></div>
      </div>
      <button onClick={generate} disabled={loading} style={{background:"#1a1614",color:"white",border:"none",padding:"12px 32px",cursor:"pointer",fontSize:14}}>
        {loading ? "Generating..." : "Generate Proposal"}
      </button>
      {error && <p style={{color:"red",marginTop:16}}>{error}</p>}
      {proposal && <div style={{marginTop:32,padding:24,background:"#f5f0e8",whiteSpace:"pre-wrap",lineHeight:1.8}}>{proposal}</div>}
    </div>
  );
}