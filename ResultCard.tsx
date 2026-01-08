
import React from 'react';
import { DictionaryEntry } from '../types';
import AudioButton from './AudioButton';

interface ResultCardProps {
  entry: DictionaryEntry;
}

const ResultCard: React.FC<ResultCardProps> = ({ entry }) => {
  return (
    <div className="w-full max-w-3xl mx-auto mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="p-8 bg-slate-50 border-b border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-baseline gap-3">
                <h2 className="text-4xl font-bold text-slate-900 leading-tight">
                  {entry.input}
                </h2>
                {entry.phonetic && (
                  <span className="text-slate-400 font-mono text-xl">{entry.phonetic}</span>
                )}
                <AudioButton text={entry.input} size="md" />
              </div>
              <p className="text-indigo-600 font-medium mt-2 text-lg">
                {entry.partOfSpeech && `[${entry.partOfSpeech}] `}{entry.definition}
              </p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Main Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">使用场景 & 语气</h3>
              <p className="text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                <span className="font-semibold text-indigo-700">场景:</span> {entry.usageScenarios}<br/>
                <span className="font-semibold text-indigo-700">语气:</span> {entry.tone}
              </p>
            </section>

            <section>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">文化语境</h3>
              <p className="text-slate-700 leading-relaxed bg-indigo-50/30 p-4 rounded-xl border border-indigo-100">
                {entry.culturalContext}
              </p>
            </section>
          </div>

          {/* Example Sentences */}
          <section>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">地道例句</h3>
            <div className="space-y-4">
              {entry.examples.map((ex, idx) => (
                <div key={idx} className="group flex items-start gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200">
                  <AudioButton text={ex.english} size="sm" />
                  <div className="flex-1">
                    <p className="text-slate-900 font-medium text-lg leading-snug">{ex.english}</p>
                    <p className="text-slate-500 mt-1">{ex.chinese}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Related Words / Differences */}
          {entry.relatedWords.length > 0 && (
            <section>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">相关辩析</h3>
              <div className="grid gap-3">
                {entry.relatedWords.map((rw, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-baseline gap-2 p-4 rounded-xl bg-orange-50/30 border border-orange-100">
                    <span className="font-bold text-orange-700 whitespace-nowrap">{rw.word}</span>
                    <span className="text-slate-600 text-sm">{rw.difference}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
