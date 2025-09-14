import React, { useState } from 'react';
import './App.css';
import VoiceRecorder from './VoiceRecorder';
import TestAudio from './TestAudio';

function App() {
  const [directoryPath, setDirectoryPath] = useState('');
  const [results, setResults] = useState<any>(null);
  const [voiceCommand, setVoiceCommand] = useState('');
  const [response, setResponse] = useState('');
  const [voiceResult, setVoiceResult] = useState<any>(null);

  const createDemo = async () => {
    const res = await fetch('http://localhost:8000/demo/create');
    const data = await res.json();
    alert(`Demo created at: ${data.path}`);
    setDirectoryPath(data.path);
  };

  const analyzeFiles = async () => {
    const res = await fetch('http://localhost:8000/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ directory_path: directoryPath })
    });
    const data = await res.json();
    setResults(data);
  };

  const sendVoiceCommand = async () => {
    const res = await fetch('http://localhost:8000/voice-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: voiceCommand })
    });
    const data = await res.json();
    setResponse(data.message || data.response);
  };

  const handleVoiceResult = (result: any) => {
    setVoiceResult(result);
    setResponse(result.message || 'Voice command processed');
    
    // If it's an analyze command, update the directory path and results
    if (result.action === 'sort' && result.result) {
      // Refresh results after sorting
      if (directoryPath) {
        analyzeFiles();
      }
    }
  };

  return (
    <div className="App" style={{ padding: '20px' }}>
      <h1>SmartSort - AI File Organizer</h1>
      
      <button onClick={createDemo}>Create Demo Files</button>
      
      <div>
        <input 
          value={directoryPath}
          onChange={(e) => setDirectoryPath(e.target.value)}
          placeholder="Directory path"
          style={{ width: '300px', margin: '10px' }}
        />
        <button onClick={analyzeFiles}>Analyze</button>
      </div>
      
      {results && (
        <div style={{ background: '#f0f0f0', padding: '10px', margin: '10px' }}>
          <h3>Results:</h3>
          <p>Files: {results.files_processed}</p>
          <p>Time: {results.processing_time?.toFixed(2)}s</p>
          <p>Categories: {Object.keys(results.categories || {}).length}</p>
        </div>
      )}
      
      <TestAudio />
      <VoiceRecorder onTranscription={handleVoiceResult} />
      
      <div>
        <input
          value={voiceCommand}
          onChange={(e) => setVoiceCommand(e.target.value)}
          placeholder="Try: 'roast my organization'"
          style={{ width: '300px', margin: '10px' }}
        />
        <button onClick={sendVoiceCommand}>Send Voice Command</button>
      </div>
      
      {voiceResult && (
        <div style={{ background: '#e8f5e8', padding: '15px', margin: '10px', borderRadius: '5px' }}>
          <h4>🎤 Voice Command Result:</h4>
          <p><strong>You said:</strong> "{voiceResult.transcription}"</p>
          <p><strong>Action:</strong> {voiceResult.action}</p>
          <p><strong>Response:</strong> {voiceResult.message}</p>
          {voiceResult.files && (
            <p><strong>Files found:</strong> {voiceResult.files.length}</p>
          )}
          {voiceResult.duplicates && (
            <p><strong>Duplicate groups:</strong> {voiceResult.duplicates.length}</p>
          )}
        </div>
      )}
      
      {response && <p style={{ background: '#e0e0e0', padding: '10px' }}>{response}</p>}
    </div>
  );
}

export default App;
