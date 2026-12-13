export type AtlasDomain =
  | 'ict'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'math'
  | 'bangla'
  | 'english'
  | 'accounting'
  | 'finance'
  | 'business'
  | 'economics'
  | 'civics'
  | 'history'
  | 'geography'
  | 'logic'
  | 'sociology'
  | 'psychology'
  | 'science'
  | 'bgs'
  | 'religion'
  | 'life_art';

export interface ChapterFactTuple {
  /** Concept, law, term, rule, or topic name */
  t: string;
  /** Precise textbook definition, value, or core rule */
  v: string;
  /** Key property, condition, or formula implication */
  p: string;
  /** Applied exam/real-life context or comparative analysis */
  a: string;
}

export interface ChapterAtlasEntry {
  domain: AtlasDomain;
  calcKey: string;
  facts: ChapterFactTuple[];
}
