import React, { useState, useRef } from 'react';

interface VoiceRecorderProps {
  onTranscription: (result: any) => void;
}

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onTranscription }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        await processAudio(audioBlob);
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsProcessing(true);
    }
  };

  const processAudio = async (audioBlob: Blob) => {
    try {
      console.log('Processing audio blob:', {
        size: audioBlob.size,
        type: audioBlob.type
      });

      if (audioBlob.size === 0) {
        throw new Error('Audio recording is empty');
      }

      const formData = new FormData();
      formData.append('audio_file', audioBlob, 'recording.webm');

      console.log('Sending audio to backend...');
      
      // Test basic connectivity first
      try {
        const testResponse = await fetch('http://127.0.0.1:8000/', { method: 'GET' });
        console.log('Backend connectivity test:', testResponse.ok);
      } catch (testError) {
        console.error('Backend connectivity failed:', testError);
        throw new Error('Cannot connect to backend server');
      }
      
      const response = await fetch('http://127.0.0.1:8000/process-audio', {
        method: 'POST',
        body: formData,
        mode: 'cors',
        credentials: 'omit'
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Backend error:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const result = await response.json();
      console.log('Audio processing result:', result);
      onTranscription(result);
    } catch (error) {
      console.error('Error processing audio:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert(`Error processing audio: ${errorMessage}. Check console for details.`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      gap: '10px',
      padding: '20px',
      border: '2px solid #ddd',
      borderRadius: '10px',
      margin: '20px 0'
    }}>
      <h3>🎤 Voice Commands</h3>
      
      <button
        onClick={isRecording ? stopRecording : startRecording}
        disabled={isProcessing}
        style={{
          padding: '15px 30px',
          fontSize: '16px',
          borderRadius: '50px',
          border: 'none',
          backgroundColor: isRecording ? '#ff4444' : '#4CAF50',
          color: 'white',
          cursor: isProcessing ? 'not-allowed' : 'pointer',
          transition: 'all 0.3s ease',
          minWidth: '150px'
        }}
      >
        {isProcessing ? (
          '🔄 Processing...'
        ) : isRecording ? (
          '🛑 Stop Recording'
        ) : (
          '🎤 Start Recording'
        )}
      </button>

      {isRecording && (
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '10px',
          color: '#ff4444',
          fontWeight: 'bold'
        }}>
          <div className="recording-pulse" style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            backgroundColor: '#ff4444',
            animation: 'pulse 1s infinite'
          }} />
          Recording... Click stop when done
        </div>
      )}

      <div style={{ fontSize: '12px', color: '#666', textAlign: 'center' }}>
        Try saying: "sort this folder", "find duplicates", "roast my organization"
      </div>

      <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.3; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default VoiceRecorder;
