import React, { useState, useEffect, useRef } from 'react';
import { Prediction, ChatMessage, SignalsResponse } from '../types';
import { X, Sparkles, Image as ImageIcon, Loader2, MessageSquare, Globe, ArrowUpRight, Send } from 'lucide-react';
import { expandPredictionDetails, generatePredictionImage, getPredictionSignals, createPredictionChat } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { Chat, GenerateContentResponse } from "@google/genai";

interface PredictionModalProps {
  prediction: Prediction;
  onClose: () => void;
  onUpdatePrediction: (updated: Prediction) => void;
}

type Tab = 'overview' | 'signals' | 'chat';

const PredictionModal: React.FC<PredictionModalProps> = ({ prediction, onClose, onUpdatePrediction }) => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [localPrediction, setLocalPrediction] = useState<Prediction>(prediction);
  
  // Loading States
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(false);
  const [isLoadingSignals, setIsLoadingSignals] = useState(false);
  
  // Data States
  const [signals, setSignals] = useState<SignalsResponse | null>(null);
  
  // Chat States
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatting, setIsLoadingChatting] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalPrediction(prediction);
    if (!prediction.expandedDetails) {
        handleExpandDetails(prediction);
    }
    // Reset tab states when prediction changes
    setSignals(null);
    setMessages([]);
    setChatSession(null);
    setActiveTab('overview');
  }, [prediction.id]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  const handleExpandDetails = async (pred: Prediction) => {
    if (pred.expandedDetails) return;
    setIsLoadingDetails(true);
    const details = await expandPredictionDetails(pred);
    const updated = { ...pred, expandedDetails: details };
    setLocalPrediction(updated);
    onUpdatePrediction(updated);
    setIsLoadingDetails(false);
  };

  const handleGenerateImage = async () => {
    if (localPrediction.imageUrl) return;
    setIsLoadingImage(true);
    const base64Image = await generatePredictionImage(localPrediction);
    if (base64Image) {
        const updated = { ...localPrediction, imageUrl: base64Image };
        setLocalPrediction(updated);
        onUpdatePrediction(updated);
    }
    setIsLoadingImage(false);
  };

  const handleLoadSignals = async () => {
    if (signals) return;
    setIsLoadingSignals(true);
    const result = await getPredictionSignals(localPrediction);
    setSignals(result);
    setIsLoadingSignals(false);
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    
    let currentSession = chatSession;
    if (!currentSession) {
      currentSession = createPredictionChat(localPrediction);
      setChatSession(currentSession);
    }

    const newMsg: ChatMessage = { role: 'user', text: inputMessage };
    setMessages(prev => [...prev, newMsg]);
    setInputMessage('');
    setIsLoadingChatting(true);

    try {
      const responseStream = await currentSession.sendMessageStream({ message: newMsg.text });
      
      let fullResponse = '';
      setMessages(prev => [...prev, { role: 'model', text: '' }]);
      
      for await (const chunk of responseStream) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          fullResponse += c.text;
          setMessages(prev => {
            const newHistory = [...prev];
            newHistory[newHistory.length - 1] = { role: 'model', text: fullResponse };
            return newHistory;
          });
        }
      }
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', text: "Connection interrupted. Try again." }]);
    } finally {
      setIsLoadingChatting(false);
    }
  };

  // Switch tab handlers
  const switchToSignals = () => {
    setActiveTab('signals');
    handleLoadSignals();
  };

  const switchToChat = () => {
    setActiveTab('chat');
    if (messages.length === 0) {
      setMessages([{ role: 'model', text: `Hello! I'm ready to discuss the future of "${localPrediction.title}" with you. What would you like to know?` }]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      ></div>
      
      <div className="relative glass-panel bg-white w-full max-w-5xl h-[85vh] overflow-hidden rounded-3xl flex flex-col md:flex-row shadow-2xl shadow-slate-300 animate-in zoom-in-95 duration-300">
        
        {/* Mobile Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/80 hover:bg-white text-slate-800 transition-colors md:hidden border border-slate-200"
        >
          <X size={20} />
        </button>

        {/* Sidebar / Visual Area */}
        <div className="w-full md:w-[400px] bg-slate-50 relative flex-shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-slate-200">
          
          {/* Image Section */}
          <div className="relative h-48 md:h-1/2 w-full group overflow-hidden bg-slate-200">
            {localPrediction.imageUrl ? (
              <img 
                src={localPrediction.imageUrl} 
                alt={localPrediction.title} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                 <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-slate-400 mb-3 shadow-sm">
                    {isLoadingImage ? <Loader2 className="animate-spin" size={24} /> : <ImageIcon size={24} />}
                 </div>
                 <p className="text-slate-500 text-xs mb-3">No visualization available</p>
                 <button
                    onClick={handleGenerateImage}
                    disabled={isLoadingImage}
                    className="px-4 py-1.5 bg-neon-cyan/10 hover:bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/20 rounded-full text-xs font-semibold transition-all flex items-center"
                  >
                    {isLoadingImage ? 'Generating...' : <><Sparkles size={12} className="mr-1.5" /> Visualize</>}
                  </button>
              </div>
            )}
             <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-transparent to-transparent pointer-events-none"></div>
          </div>

          {/* Sidebar Content */}
          <div className="flex-1 p-6 flex flex-col overflow-y-auto">
             <div className="mb-6">
                <span className="text-xs font-mono text-neon-cyan px-2 py-0.5 rounded bg-neon-cyan/5 border border-neon-cyan/20 mb-2 inline-block">
                    {localPrediction.year}
                </span>
                <h2 className="text-2xl font-display font-bold text-slate-900 leading-tight">
                    {localPrediction.title}
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                    {localPrediction.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 rounded text-[10px] uppercase tracking-wider font-bold bg-slate-200 text-slate-500">
                            {tag}
                        </span>
                    ))}
                </div>
             </div>

             <div className="mt-auto hidden md:block">
                 <p className="text-xs text-slate-400 font-mono">IMPACT LEVEL</p>
                 <div className="flex items-center space-x-1 mt-1">
                    {['Low', 'Medium', 'High', 'Transformative'].map((level, i) => {
                         const isActive = ['Low', 'Medium', 'High', 'Transformative'].indexOf(localPrediction.impactLevel) >= i;
                         return (
                             <div key={level} className={`h-1.5 flex-1 rounded-full ${isActive ? 'bg-neon-purple' : 'bg-slate-200'}`}></div>
                         )
                    })}
                 </div>
                 <p className="text-right text-xs text-neon-purple mt-1 font-bold">{localPrediction.impactLevel}</p>
             </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col bg-white h-[500px] md:h-full relative overflow-hidden">
            
            {/* Desktop Close */}
            <button 
                onClick={onClose}
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-400 transition-colors hidden md:block border border-slate-100"
            >
                <X size={20} />
            </button>

            {/* Tabs */}
            <div className="flex items-center border-b border-slate-100 px-6 pt-4 space-x-6">
                <button 
                    onClick={() => setActiveTab('overview')}
                    className={`pb-4 text-sm font-medium transition-colors border-b-2 ${activeTab === 'overview' ? 'border-neon-cyan text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                    Overview
                </button>
                <button 
                    onClick={switchToSignals}
                    className={`pb-4 text-sm font-medium transition-colors flex items-center border-b-2 ${activeTab === 'signals' ? 'border-neon-cyan text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                    <Globe size={14} className="mr-2" />
                    Reality Signals
                </button>
                <button 
                    onClick={switchToChat}
                    className={`pb-4 text-sm font-medium transition-colors flex items-center border-b-2 ${activeTab === 'chat' ? 'border-neon-cyan text-slate-900' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                    <MessageSquare size={14} className="mr-2" />
                    Discuss
                </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6 relative">
                
                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="bg-slate-50 rounded-xl p-6 border-l-4 border-neon-cyan">
                            <h4 className="text-xs uppercase tracking-widest text-slate-400 mb-2">Core Prediction</h4>
                            <p className="text-lg text-slate-800 leading-relaxed font-medium">{localPrediction.description}</p>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="text-sm font-bold text-slate-900 flex items-center">
                                    <Sparkles size={14} className="mr-2 text-neon-purple" />
                                    AI Expanded Scenario
                                </h4>
                                {isLoadingDetails && <Loader2 size={14} className="animate-spin text-slate-400" />}
                            </div>
                            
                            <div className="prose prose-slate prose-sm max-w-none text-slate-600">
                                {localPrediction.expandedDetails ? (
                                    <ReactMarkdown>{localPrediction.expandedDetails}</ReactMarkdown>
                                ) : (
                                    <div className="h-32 flex flex-col items-center justify-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
                                        <Loader2 className="animate-spin mb-2" size={24} />
                                        <p>Analyzing future timeline data...</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* SIGNALS TAB */}
                {activeTab === 'signals' && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 h-full">
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                            <h3 className="text-blue-700 font-bold text-sm flex items-center mb-1">
                                <Globe size={16} className="mr-2" /> Grounding in Reality
                            </h3>
                            <p className="text-xs text-blue-600/80">
                                Real-time technological markers scanned via Google Search.
                            </p>
                        </div>

                        {isLoadingSignals ? (
                            <div className="flex flex-col items-center justify-center h-48 space-y-4">
                                <Loader2 className="animate-spin text-neon-cyan" size={32} />
                                <p className="text-sm text-slate-500">Scanning global networks for signals...</p>
                            </div>
                        ) : signals ? (
                            <>
                                <div className="prose prose-slate prose-sm max-w-none text-slate-600">
                                    <ReactMarkdown>{signals.text}</ReactMarkdown>
                                </div>
                                
                                {signals.sources.length > 0 && (
                                    <div className="mt-6">
                                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Sources & Evidence</h4>
                                        <div className="grid gap-2">
                                            {signals.sources.map((source, idx) => (
                                                <a 
                                                    key={idx} 
                                                    href={source.url} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all group"
                                                >
                                                    <span className="text-sm text-slate-700 truncate pr-4">{source.title}</span>
                                                    <ArrowUpRight size={14} className="text-slate-400 group-hover:text-neon-cyan" />
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-center text-slate-400 mt-10">
                                <p>No signals fetched yet.</p>
                                <button onClick={handleLoadSignals} className="text-neon-cyan font-bold mt-2">Check Network</button>
                            </div>
                        )}
                    </div>
                )}

                {/* CHAT TAB */}
                {activeTab === 'chat' && (
                    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-4">
                            {messages.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`
                                        max-w-[85%] rounded-2xl px-4 py-3 text-sm
                                        ${msg.role === 'user' 
                                            ? 'bg-neon-cyan text-white shadow-md rounded-tr-sm' 
                                            : 'bg-slate-100 text-slate-700 border border-slate-200 rounded-tl-sm'
                                        }
                                    `}>
                                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                                    </div>
                                </div>
                            ))}
                            {isChatting && (
                                <div className="flex justify-start">
                                    <div className="bg-slate-100 rounded-2xl px-4 py-3 border border-slate-200 rounded-tl-sm flex items-center space-x-1">
                                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                                        <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-slate-100 flex gap-2">
                            <input 
                                type="text" 
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                placeholder="Inquire about this timeline..."
                                className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2 text-sm text-slate-900 focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan placeholder:text-slate-400"
                            />
                            <button 
                                onClick={handleSendMessage}
                                disabled={!inputMessage.trim() || isChatting}
                                className="p-2 bg-neon-cyan rounded-full text-white hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <Send size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionModal;