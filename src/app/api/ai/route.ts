import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: NextRequest) {
  try {
    const { messages, context, userGeminiKey, userGeminiModel } = await req.json();
    
    // Prioritize user supplied key, fallback to server environment key
    const apiKey = userGeminiKey || process.env.GEMINI_API_KEY;
    const modelName = userGeminiModel || 'gemini-1.5-flash';

    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      // Return a smart mock response in INR so the app works beautifully right out of the box!
      const lastMessage = messages[messages.length - 1]?.content?.toLowerCase() || '';
      let reply = "";

      if (lastMessage.includes('overspend') || lastMessage.includes('spend') || lastMessage.includes('spent')) {
        reply = `**[DEMO MODE - Using Mock Heuristics]**\n\nLooking at your transactions for this month, you have spent a total of **₹${context?.totalSpending?.toLocaleString('en-IN') || '0.00'}**:\n\n*   Your largest expenses are under **Housing & Utilities** (Rent/Mortgage: ₹18,000.00, Maid: ₹5,000.00).\n*   You've also spent **₹7,000.00** on **Food & Dining** (groceries & dining out).\n*   **Financial Expenses** total **₹8,500.00** (Car loan EMI).\n\n**Advice:** To optimize savings, review recurring streaming subscriptions and limit restaurants next week.`;
      } else if (lastMessage.includes('save') || lastMessage.includes('budget') || lastMessage.includes('cut')) {
        reply = `**[DEMO MODE - Using Mock Heuristics]**\n\nTo save **₹5,000** this month, here are 3 targeted cuts based on your mock log:\n\n1.  **Reduce Restaurant dining:** (₹2,500 logged) - Cook at home twice instead of eating out.\n2.  **Optimize domestic utilities:** (₹5,000 logged for Maid, ₹3,200 Electricity) - Conserve power usage.\n3.  **Audit subscription packages:** (₹649 logged for Netflix) - Pause unused digital services.`;
      } else {
        reply = `**[DEMO MODE - Using Mock Heuristics]**\n\nHello! I am your **FinTrace AI Advisor**. \n\nNo active \`GEMINI_API_KEY\` was detected. To test live Gemini queries, enter your personal API key under **Settings**.\n\nHowever, looking at your active statistics:\n*   **Monthly Income:** ₹${context?.monthlyIncome?.toLocaleString('en-IN') || '60,000'}\n*   **Total Expenses:** ₹${context?.totalSpending?.toLocaleString('en-IN') || '0.00'}\n*   **Total Invested:** ₹${context?.totalInvestments?.toLocaleString('en-IN') || '0.00'}\n*   **Global Balance:** ₹${context?.globalBalance?.toLocaleString('en-IN') || '0.00'}\n\n*Try asking me: \"Where did I spend?\" or \"Suggest a budget cut to save ₹5000\" to test my demo advisor rules!*`;
      }

      return NextResponse.json({ text: reply });
    }

    // Initialize Generative AI SDK
    const genAI = new GoogleGenerativeAI(apiKey);
    
    const model = genAI.getGenerativeModel({ 
      model: modelName,
      systemInstruction: `You are FinTrace Advisor, a premium, hyper-intelligent AI financial consultant. 
You have access to the user's detailed spending and investment context for the current month.
All currency balances are denominated in Indian Rupees (INR, ₹).
Analyze their financial data, answer questions with precision, suggest specific budget cuts or portfolio adjustments, and format responses in clean Markdown (using lists, bold text, and bullet points where applicable).

Rules:
1. Be encouraging, precise, and professional.
2. Keep calculations accurate based on the context provided.
3. Treat investments as transfers of asset value, not lost money.
4. Structure recommendations clearly.`
    });

    // Construct the context string
    const contextPrompt = `
[USER FINANCIAL CONTEXT]
Monthly Income: ₹${context.monthlyIncome}
Current Month Spending Total: ₹${context.totalSpending}
Current Month Investment Total: ₹${context.totalInvestments}
Calculated Global Balance (Income - Outflows): ₹${context.globalBalance}

[CURRENT MONTH TRANSACTIONS]
${JSON.stringify(context.transactions, null, 2)}

[INVESTMENT PORTFOLIO]
${JSON.stringify(context.investments, null, 2)}
`;

    // Map message history into Generative AI format
    const chatHistory = messages.slice(0, -1).map((msg: any) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    const lastUserMessage = messages[messages.length - 1].content;

    // Start a chat with the history
    const chat = model.startChat({
      history: chatHistory,
    });

    // Send the query with the context injected
    const promptToSend = `${contextPrompt}\n\n[USER QUERY]\n${lastUserMessage}`;
    const result = await chat.sendMessage(promptToSend);
    const responseText = result.response.text();

    return NextResponse.json({ text: responseText });

  } catch (error: any) {
    console.error("AI API Error:", error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
