
export interface ExampleSentence {
  english: string;
  chinese: string;
}

export interface RelatedWord {
  word: string;
  difference: string;
}

export interface DictionaryEntry {
  input: string;
  phonetic: string;
  definition: string;
  partOfSpeech: string;
  tone: string;
  usageScenarios: string;
  culturalContext: string;
  examples: ExampleSentence[];
  relatedWords: RelatedWord[];
}

export interface HistoryItem {
  id: string;
  entry: DictionaryEntry;
  articleTitle: string;
  timestamp: string;
}

export interface GroupedHistory {
  [articleTitle: string]: HistoryItem[];
}
