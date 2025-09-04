// src/components/AgentAtWork.jsx
import React, { useState, useEffect } from 'react';

const AgentsAtWork = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [agentStatus, setAgentStatus] = useState('disconnected');
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');

  // Simulate connection status
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsConnected(true);
      setAgentStatus('active');
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newMessage = {
      id: Date.now(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');

    // Simulate agent response
    setTimeout(() => {
      const response = {
        id: Date.now() + 1,
        text: `I received your message: "${inputValue}"`,
        sender: 'agent',
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, response]);
    }, 1000);
  };

  const toggleConnection = () => {
    if (isConnected) {
      setIsConnected(false);
      setAgentStatus('disconnected');
    } else {
      setIsConnected(true);
      setAgentStatus('active');
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 p-4 flex items-center justify-between border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <h1 className="text-xl font-bold">Agent At Work</h1>
        </div>
        <button
          onClick={toggleConnection}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${isConnected
            ? 'bg-red-600 hover:bg-red-700 text-white'
            : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
        >
          {isConnected ? 'Disconnect' : 'Connect'}
        </button>
      </div>

      {/* Status Bar */}
      <div className="bg-gray-800 p-3 flex items-center justify-between text-sm border-b border-gray-700">
        <span className={`px-2 py-1 rounded ${agentStatus === 'active' ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}`}>
          {agentStatus.charAt(0).toUpperCase() + agentStatus.slice(1)}
        </span>
        <span className="text-gray-400">Ready to assist</span>
      </div>

      {/* Chat Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="bg-gray-700 border-2 border-dashed rounded-xl w-16 h-16 mb-4" />
            <h3 className="text-lg font-medium text-gray-300">No messages yet</h3>
            <p className="text-gray-500 mt-1">Send a message to start the conversation</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${message.sender === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-gray-800 text-gray-200 rounded-tl-none'
                  }`}
              >
                <p>{message.text}</p>
                <p className={`text-xs mt-1 ${message.sender === 'user' ? 'text-blue-200' : 'text-gray-500'}`}>
                  {message.timestamp}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input Area */}
      <form onSubmit={handleSendMessage} className="border-t bg-gray-800 p-4">
        <div className="flex space-x-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 border border-gray-700 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-white placeholder-gray-400"
          />
          <button
            type="submit"
            disabled={!isConnected || !inputValue.trim()}
            className={`px-4 py-2 rounded-full font-medium transition-colors ${isConnected && inputValue.trim()
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-gray-700 text-gray-500 cursor-not-allowed'
              }`}
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
};

export default AgentsAtWork;