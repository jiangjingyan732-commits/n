
import React, { useState, useEffect, useCallback } from 'react';
import { DictionaryEntry, HistoryItem, GroupedHistory } from './types';
import { translateText } from './services/gemini';
import ResultCard from './components/ResultCard';
import StudyMode from './components/StudyMode';

const STORAGE_KEY = 'zendict_history';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'search' | 'study'>('search');
  const [inputText, setInputText] = useState('');
  const [articleTitle, setArticleTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DictionaryEntry | null>(null);
  const [history, setHistory] = useState<GroupedHistory>({});

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading history", e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const data = await translateText(inputText);
      setResult(data);

      // Update History
      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        entry: data,
        articleTitle: articleTitle.trim() || 'default',
        timestamp: new Date().toISOString()
      };

      setHistory(prev => {
        const titleKey = newItem.articleTitle;
        const currentGroup = prev[titleKey] || [];
        
        // Prevent duplicate consecutive lookups for same word in same article context
        if (currentGroup.length > 0 && currentGroup[currentGroup.length - 1].entry.input.toLowerCase() === data.input.toLowerCase()) {
          return prev;
        }

        return {
          ...prev,
          [titleKey]: [...currentGroup, newItem]
        };
      });

    } catch (error) {
      console.error("Translation error:", error);
      alert("Oops! Translation failed. Please check your connection or try again.");
    } finally {
      setLoading(false);
    }
  };

  const deleteEntry = (id: string, articleTitle: string) => {
    setHistory(prev => {
      const updatedGroup = prev[articleTitle].filter(item => item.id !== id);
      if (updatedGroup.length === 0) {
        const newHistory = { ...prev };
        delete newHistory[articleTitle];
        return newHistory;
      }
      return {
        ...prev,
        [articleTitle]: updatedGroup
      };
    });
  };

  const deleteGroup = (articleTitle: string) => {
    if (window.confirm(`确定要删除“${articleTitle === 'default' ? '无标题查询' : articleTitle}”下的所有记录吗？`)) {
      setHistory(prev => {
        const newHistory = { ...prev };
        delete newHistory[articleTitle];
        return newHistory;
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 glass-morphism border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('search')}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">Z</div>
            <span className="font-bold text-xl tracking-tight text-slate-800">ZenDict<span className="text-indigo-600">AI</span></span>
          </div>
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => setActiveTab('search')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'search' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
            >
              词典查询
            </button>
            <button 
              onClick={() => setActiveTab('study')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'study' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
            >
              学习模式
            </button>
          </div>
        </div>
      </nav>

      {/* Hero / Search Section */}
      <main className="max-w-6xl mx-auto px-6 pt-12">
        {activeTab === 'search' ? (
          <>
            <div className="max-w-2xl mx-auto text-center space-y-4 mb-12">
              <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
                简明、深刻、<span className="text-indigo-600">地道</span>
              </h1>
              <p className="text-slate-500 text-lg">AI 驱动的现代英语学习助手，告别教科书式翻译</p>
            </div>

            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="relative group">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="输入单词、短语或句子..."
                    className="w-full h-16 pl-6 pr-16 text-lg rounded-2xl border-2 border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all bg-white shadow-sm"
                  />
                  <button 
                    type="submit"
                    disabled={loading}
                    className="absolute right-3 top-3 bottom-3 px-6 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {loading ? (
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      '查询'
                    )}
                  </button>
                </div>
                
                <div className="flex items-center gap-3 px-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">文章关联:</span>
                  <input
                    type="text"
                    value={articleTitle}
                    onChange={(e) => setArticleTitle(e.target.value)}
                    placeholder="（可选）记录此词来源的文章标题..."
                    className="flex-1 text-sm bg-transparent border-b border-slate-200 focus:border-indigo-500 outline-none py-1 transition-colors text-slate-600"
                  />
                </div>
              </form>
            </div>

            {result && <ResultCard entry={result} />}
          </>
        ) : (
          <StudyMode history={history} onDeleteEntry={deleteEntry} onDeleteGroup={deleteGroup} />
        )}
      </main>

      {/* Footer / Context */}
      {activeTab === 'search' && !result && (
        <div className="mt-20 flex flex-wrap justify-center gap-4 max-w-4xl mx-auto px-6">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm w-48 text-center">
            <span className="block text-2xl mb-2">🎭</span>
            <span className="text-sm font-bold text-slate-700 block mb-1">文化语境</span>
            <p className="text-xs text-slate-400 leading-tight">解析词汇背后的社会背景与历史由来</p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm w-48 text-center">
            <span className="block text-2xl mb-2">🔊</span>
            <span className="text-sm font-bold text-slate-700 block mb-1">自然读音</span>
            <p className="text-xs text-slate-400 leading-tight">Gemini 高质 TTS 朗读所有单词与例句</p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm w-48 text-center">
            <span className="block text-2xl mb-2">📊</span>
            <span className="text-sm font-bold text-slate-700 block mb-1">学习模式</span>
            <p className="text-xs text-slate-400 leading-tight">按文章来源自动整理，构建个人词库</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
