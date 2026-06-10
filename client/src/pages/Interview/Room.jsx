import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useSpeech } from '../../hooks/useSpeech';

export default function Room() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [session, setSession] = useState(null);
  const bottomRef = useRef(null);
  const { isListening, transcript, startListening, stopListening, speak, stopSpeaking } = useSpeech();

  useEffect(() => {
    const init = async () => {
      const { data } = await api.get(`/interview/${id}`);
      setSession(data);
      await sendMessage(null);
    };
    init();
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (userText) => {
    if (loading) return;
    setLoading(true);

    if (userText) {
      setMessages(prev => [...prev, { role: 'user', content: userText }]);
    }

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/interview/${id}/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${JSON.parse(localStorage.getItem('user')).token}`,
        },
        body: JSON.stringify({ userMessage: userText }),
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiText = '';

      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = decoder.decode(value).split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') break;
            try {
              const { token } = JSON.parse(data);
              aiText += token;
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: 'assistant', content: aiText };
                return updated;
              });
            } catch {}
          }
        }
      }

      if (voiceMode && aiText) {
        setIsSpeaking(true);
        speak(aiText);
        setTimeout(() => setIsSpeaking(false), aiText.length * 60);
      }

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    sendMessage(text);
  };

  const handleVoiceSend = () => {
    const text = stopListening();
    if (text?.trim()) sendMessage(text.trim());
  };

  const handleEnd = async () => {
  setLoading(true);
  try {
    await api.post(`/interview/${id}/end`);
    navigate(`/interview/${id}/scorecard`);
  } catch (err) {
    console.error(err);
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-white flex flex-col">

      {/* Header */}
      <div className="border-b border-gray-100 px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-sm font-semibold text-black">
            {session?.role} <span className="text-gray-400">at</span> {session?.company}
          </h1>
          <p className="text-xs text-gray-400 capitalize mt-0.5">{session?.roundType} round</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Voice / Text toggle */}
          <button
            onClick={() => { setVoiceMode(!voiceMode); stopSpeaking(); }}
            className={`text-xs px-3 py-1.5 rounded-lg border transition font-medium
              ${voiceMode
                ? 'bg-black text-white border-black'
                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}`}
          >
            {voiceMode ? '🎙 Voice' : '⌨️ Text'}
          </button>
          <button
            onClick={handleEnd}
            disabled={loading}
            className="text-xs px-4 py-1.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 hover:border-gray-400 disabled:opacity-40 transition"
          >
            End Interview
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-8 max-w-2xl mx-auto w-full space-y-6">
        {messages.length === 0 && (
          <div className="text-center text-gray-300 text-sm mt-20">
            Starting your interview...
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            {/* Avatar */}
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0 mt-0.5
              ${msg.role === 'user' ? 'bg-black text-white' : 'bg-gray-100 text-gray-600'}`}>
              {msg.role === 'user' ? 'You' : 'AI'}
            </div>
            {/* Bubble */}
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed
              ${msg.role === 'user'
                ? 'bg-black text-white rounded-tr-sm'
                : 'bg-gray-50 text-gray-800 border border-gray-100 rounded-tl-sm'}`}>
              {msg.content || (
                <span className="flex gap-1 items-center text-gray-400">
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </span>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-gray-100 px-6 py-4 max-w-2xl mx-auto w-full">
        {voiceMode ? (
          <div className="flex flex-col items-center gap-3 py-2">
            {isSpeaking && (
              <p className="text-xs text-gray-400 animate-pulse">Interviewer is speaking...</p>
            )}
            {transcript && (
              <p className="text-xs text-gray-400 italic max-w-sm text-center">"{transcript}"</p>
            )}
            {!isListening ? (
              <button
                onClick={startListening}
                disabled={isSpeaking || loading}
                className="px-8 py-3 bg-black text-white rounded-full text-sm font-medium hover:bg-gray-900 disabled:opacity-40 transition"
              >
                🎙 Tap to speak
              </button>
            ) : (
              <button
                onClick={handleVoiceSend}
                className="px-8 py-3 bg-white text-black border-2 border-black rounded-full text-sm font-medium hover:bg-gray-50 transition animate-pulse"
              >
                ✓ Done speaking
              </button>
            )}
          </div>
        ) : (
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !loading && handleSend()}
              placeholder="Type your answer..."
              disabled={loading}
              className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-black placeholder-gray-300 focus:outline-none focus:border-black transition disabled:opacity-40"
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="bg-black text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-900 disabled:opacity-40 transition"
            >
              Send
            </button>
          </div>
        )}
      </div>
    </div>
  );
}