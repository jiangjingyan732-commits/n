
import React from 'react';
import { GroupedHistory } from '../types';
import AudioButton from './AudioButton';
import { exportToExcel } from '../utils/export';

interface StudyModeProps {
  history: GroupedHistory;
  onDeleteEntry: (id: string, articleTitle: string) => void;
  onDeleteGroup: (articleTitle: string) => void;
}

const StudyMode: React.FC<StudyModeProps> = ({ history, onDeleteEntry, onDeleteGroup }) => {
  const articleTitles = Object.keys(history).sort((a, b) => {
    // Latest article first
    const dateA = new Date(history[a][0].timestamp).getTime();
    const dateB = new Date(history[b][0].timestamp).getTime();
    return dateB - dateA;
  });

  if (articleTitles.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-slate-300 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <p className="text-slate-500 text-lg">还没有学习记录哦，快去查个词吧！</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-10 space-y-12">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 border-l-4 border-indigo-600 pl-4">
          学习记录回顾
        </h2>
      </div>
      
      {articleTitles.map((title) => (
        <div key={title} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden group">
          <div className="bg-slate-50 p-6 border-b border-slate-200 flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold text-slate-800">
                {title === "default" ? "无标题查询" : title}
              </h3>
              <p className="text-slate-400 text-xs uppercase mt-1">
                Source Collection • {history[title].length} Words
              </p>
            </div>
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
              <button 
                onClick={() => exportToExcel(title, history[title])}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                title="导出 Excel"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                导出 Excel
              </button>
              <button 
                onClick={() => onDeleteGroup(title)}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                title="删除整组"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white text-slate-400 text-xs font-bold uppercase tracking-widest border-b border-slate-100">
                  <th className="px-6 py-4 w-16 text-center">#</th>
                  <th className="px-6 py-4">单词/短语</th>
                  <th className="px-6 py-4">音标</th>
                  <th className="px-6 py-4">词性</th>
                  <th className="px-6 py-4">释义</th>
                  <th className="px-6 py-4">查询日期</th>
                  <th className="px-6 py-4 w-24 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history[title].map((item, index) => (
                  <tr key={item.id} className="hover:bg-indigo-50/30 transition-colors group/row">
                    <td className="px-6 py-4 text-slate-400 font-mono text-sm text-center">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-900">{item.entry.input}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-400 font-mono text-sm">
                        {item.entry.phonetic || '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-500 italic text-sm">
                        {item.entry.partOfSpeech || '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-indigo-600 font-medium">
                      {item.entry.definition}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-sm">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <AudioButton text={item.entry.input} size="sm" />
                        <button 
                          onClick={() => onDeleteEntry(item.id, title)}
                          className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-md transition-all opacity-0 group-hover/row:opacity-100"
                          title="删除记录"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StudyMode;
