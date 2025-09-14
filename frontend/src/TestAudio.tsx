import React from 'react';

const TestAudio: React.FC = () => {
  const testBackend = async () => {
    try {
      console.log('Testing backend connection...');
      const response = await fetch('http://localhost:8000/', {
        method: 'GET',
        mode: 'cors'
      });
      const data = await response.json();
      console.log('Backend test successful:', data);
      alert('Backend connection works!');
    } catch (error) {
      console.error('Backend test failed:', error);
      alert('Backend connection failed: ' + error);
    }
  };

  const testAudioUpload = async () => {
    try {
      // Create a small test audio blob
      const canvas = document.createElement('canvas');
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        
        const formData = new FormData();
        formData.append('audio_file', blob, 'test.webm');
        
        console.log('Testing audio upload...');
        const response = await fetch('http://localhost:8000/test-audio-upload', {
          method: 'POST',
          body: formData,
          mode: 'cors'
        });
        
        const result = await response.json();
        console.log('Audio upload test result:', result);
        alert('Audio upload test: ' + JSON.stringify(result));
      }, 'audio/webm');
    } catch (error) {
      console.error('Audio upload test failed:', error);
      alert('Audio upload test failed: ' + error);
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px' }}>
      <h3>🔧 Debug Tools</h3>
      <button onClick={testBackend} style={{ margin: '5px', padding: '10px' }}>
        Test Backend Connection
      </button>
      <button onClick={testAudioUpload} style={{ margin: '5px', padding: '10px' }}>
        Test Audio Upload
      </button>
    </div>
  );
};

export default TestAudio;
