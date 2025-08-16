import React, { useState } from 'react';

// Helper component for a styled input field
const InputField = ({ label, value, onChange, placeholder, type = 'text' }) => (
    <div className="w-full">
        <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        {type === 'textarea' ? (
            <textarea
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white transition"
                rows="15"
            />
        ) : (
            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white transition"
            />
        )}
    </div>
);

// Helper component for a button
const Button = ({ onClick, children, className = '', disabled = false }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-800 transition ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
        {children}
    </button>
);

// Main App Component
export default function App() {
    const [transcript, setTranscript] = useState('');
    const [prompt, setPrompt] = useState('');
    const [summary, setSummary] = useState('');
    const [recipientEmail, setRecipientEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isSharing, setIsSharing] = useState(false);
    const [shareStatus, setShareStatus] = useState('');

    const handleGenerateSummary = async () => {
        if (!transcript.trim() || !prompt.trim()) {
            setError('Please provide both a transcript and a custom prompt.');
            return;
        }
        setError('');
        setIsLoading(true);
        setSummary('');

        try {
            const response = await fetch('https://ai-summarizer-app-kvop.onrender.com/api/summarize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ transcript, prompt }),
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            setSummary(data.summary);
        } catch (err) {
            setError('Failed to generate summary. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleShare = async () => {
        if (!summary.trim() || !recipientEmail.trim()) {
            setShareStatus({ message: 'Please enter a recipient email.', type: 'error' });
            return;
        }
        if (!/\S+@\S+\.\S+/.test(recipientEmail)) {
            setShareStatus({ message: 'Please enter a valid email address.', type: 'error' });
            return;
        }

        setShareStatus({ message: 'Sharing...', type: 'loading' });

        try {
            const response = await fetch('https://ai-summarizer-app-kvop.onrender.com/api/share', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ summary, recipientEmail }),
            });

            if (!response.ok) {
                throw new Error('Failed to send email.');
            }

            const data = await response.json();
            setShareStatus({ message: data.message, type: 'success' });

            setTimeout(() => {
                setIsSharing(false);
                setShareStatus('');
                setRecipientEmail('');
            }, 3000);

        } catch (err) {
            setShareStatus({ message: 'Error sending email. Please try again.', type: 'error' });
            console.error(err);
        }
    };

    return (
        <div className="bg-gray-900 min-h-screen text-white font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-white">AI Meeting Notes Summarizer</h1>
                    <p className="text-gray-400 mt-2">Upload your meeting transcript and get a perfect summary.</p>
                </header>

                <main className="space-y-6">
                    <div className="p-6 bg-gray-800 rounded-xl shadow-lg space-y-4">
                        <InputField
                            label="Meeting Transcript"
                            value={transcript}
                            onChange={(e) => setTranscript(e.target.value)}
                            placeholder="Paste your meeting notes or call transcript here..."
                            type="textarea"
                        />
                        <InputField
                            label="Custom Instruction / Prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., 'Summarize in bullet points for executives'"
                        />
                        <Button onClick={handleGenerateSummary} disabled={isLoading}>
                            {isLoading ? (
                                <div className="flex items-center justify-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Generating...
                                </div>
                            ) : 'Generate Summary'}
                        </Button>
                        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
                    </div>

                    {(summary || isLoading) && (
                        <div className="p-6 bg-gray-800 rounded-xl shadow-lg">
                            <h2 className="text-2xl font-semibold mb-4">Generated Summary</h2>
                            {isLoading ? (
                                <div className="space-y-3 animate-pulse">
                                    <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                                    <div className="h-4 bg-gray-700 rounded w-full"></div>
                                    <div className="h-4 bg-gray-700 rounded w-5/6"></div>
                                </div>
                            ) : (
                                <textarea
                                    value={summary}
                                    onChange={(e) => setSummary(e.target.value)}
                                    className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg h-64 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white transition"
                                />
                            )}
                        </div>
                    )}

                    {summary && !isLoading && (
                        <div className="p-6 bg-gray-800 rounded-xl shadow-lg">
                            {!isSharing ? (
                                <Button onClick={() => setIsSharing(true)}>Share Summary</Button>
                            ) : (
                                <div className="space-y-4">
                                    <h3 className="text-xl font-semibold">Share via Email</h3>
                                    <InputField
                                        label="Recipient's Email"
                                        value={recipientEmail}
                                        onChange={(e) => setRecipientEmail(e.target.value)}
                                        placeholder="Enter email address"
                                        type="email"
                                    />
                                    <div className="flex space-x-2">
                                        <Button onClick={handleShare}>Send</Button>
                                        <Button onClick={() => setIsSharing(false)} className="bg-gray-600 hover:bg-gray-700">Cancel</Button>
                                    </div>
                                    {shareStatus && (
                                        <p className={`text-sm mt-2 ${shareStatus.type === 'error' ? 'text-red-400' : 'text-green-400'}`}>
                                            {shareStatus.message}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}