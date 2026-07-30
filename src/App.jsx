import React, { useState } from 'react';

function App() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // SIMULATION: In production Databricks Apps, this is fetched automatically 
  // from window.location or injected cookies/headers via the Databricks proxy.
  const mockEntraIdToken = "";

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Forward prompt to FastAPI app, appending the security bearer token
      const response = await fetch('https://my-agent-backend-7474659125691284.aws.databricksapps.com/api/v1/agent/chat', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer {mockEntraIdToken}`
        },
        body: JSON.stringify({ message: input }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${data.detail}` }]);
      }
    } catch (error) {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Failed to connect to backend.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '40px auto', fontFamily: 'sans-serif' }}>
      <h2>Databricks App Security Flow Lab</h2>
      <div style={{ background: '#f4f4f4', padding: '10px', borderRadius: '4px', fontSize: '12px' }}>
        <strong>Simulated Token:</strong> {mockEntraIdToken.substring(0, 25)}...
      </div>
      
      <div style={{ border: '1px solid #ccc', height: '300px', margin: '20px 0', padding: '10px', overflowY: 'scroll' }}>
        {messages.map((msg, i) => (
          <p key={i} style={{ textAlign: msg.role === 'user' ? 'right' : 'left' }}>
            <strong>{msg.role === 'user' ? 'You: ' : 'Agent: '}</strong>{msg.content}
          </p>
        ))}
        {loading && <p><em>Agent routing through nodes...</em></p>}
      </div>

      <form onSubmit={handleSend} style={{ display: 'flex' }}>
        <input 
          style={{ flexGrow: 1, padding: '10px' }} 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          placeholder="Try typing 'What is our policy?' or 'Show me sales'..."
        />
        <button type="submit" style={{ padding: '10px 20px' }}>Send</button>
      </form>
    </div>
  );
}

export default App;
