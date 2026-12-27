export type Outcome = "answer" | "unsure" | "none";

// A made-up contract. The page in the 3D scene shows the same clauses.
export const CLAUSES = [
  { number: "4.2", title: "Delivery", text: "Delivery dates are estimates. The Supplier shall use reasonable efforts to meet them." },
  { number: "7.1", title: "Term", text: "This Agreement starts on the date of signature and continues for twelve months." },
  { number: "9.1", title: "Assignment", text: "Neither party may assign this Agreement without the prior written consent of the other party." },
  { number: "11.3", title: "Notices", text: "A notice is valid only if it is in writing and sent to the address in Schedule A." },
];

export const STAGES = ["Ingest", "Retrieve", "Rerank", "Answer"] as const;

export type Question = { text: string; clause: number; outcome: Outcome; notes: [string, string, string, string] };

export const QUESTIONS: Question[] = [
  {
    text: "Can we hand this contract to another company?",
    clause: 2,
    outcome: "answer",
    notes: [
      "The contract is already cut into short passages.",
      "“Hand to another company” shares no words with “assign”, so search by meaning finds it.",
      "The reranker reads the candidates and keeps the best five.",
      "The quote is word for word, on the right subject, and the judge agrees.",
    ],
  },
  {
    text: "Who pays if a delivery is late?",
    clause: 0,
    outcome: "unsure",
    notes: [
      "The contract is already cut into short passages.",
      "Keyword search finds “delivery”. Search by meaning agrees.",
      "The reranker keeps the best five. The delivery clause comes first.",
      "The words are the contract's, but the judge doubts that they say who pays.",
    ],
  },
  {
    text: "Do we need a data protection officer?",
    clause: -1,
    outcome: "none",
    notes: [
      "The contract is already cut into short passages.",
      "Search returns its closest matches, but none are close.",
      "The reranker still keeps five, all with weak scores.",
      "No quote passes the checks, so nothing is shown as an answer.",
    ],
  },
];
