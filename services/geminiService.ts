
import { GoogleGenAI } from "@google/genai";
import { Election } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getElectionInsight = async (election: Election): Promise<string> => {
  if (!process.env.API_KEY) return "AI insights are unavailable without an API Key.";
  
  try {
    const totalVotes = election.candidates.reduce((sum, c) => sum + c.votes, 0);
    const candidateData = election.candidates
      .map(c => `${c.name} (${c.party}): ${c.votes} votes`)
      .join(', ');

    const prompt = `Act as a political analyst. Provide a 2-sentence professional analysis of the following election data:
    Election: ${election.title}
    Status: ${election.status}
    Total Participation: ${totalVotes}
    Standings: ${candidateData}
    ${election.status === 'ENDED' ? 'The election has concluded.' : 'The election is currently active.'}`;

    const response = await ai.models.generateContent({
      model: "",
      contents: prompt,
    });

    return response.text || "Insight could not be generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The Virtual Election Officer is currently busy. Please check back later.";
  }
};
