import Groq from 'groq-sdk';
import { env } from '../config/env';
import { listSchemes } from '../config/subsidySchemes';

let groqClient: Groq | null = null;

function getClient(): Groq {
  if (!groqClient) {
    if (!env.groqApiKey) throw new Error('GROQ_API_KEY is not set');
    groqClient = new Groq({ apiKey: env.groqApiKey });
  }
  return groqClient;
}

// Tool definitions for Groq function calling
const TOOLS: Groq.Chat.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'calculate_solar_savings',
      description: 'Calculate estimated monthly savings, system size, and payback period based on electricity bill and state',
      parameters: {
        type: 'object',
        properties: {
          monthly_bill_inr: { type: 'number', description: 'Monthly electricity bill in INR' },
          state: { type: 'string', description: 'Indian state name' },
          roof_area_sqft: { type: 'number', description: 'Available rooftop area in square feet (optional)' },
        },
        required: ['monthly_bill_inr', 'state'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_subsidy_info',
      description: 'Get available solar subsidy schemes for a state and system size',
      parameters: {
        type: 'object',
        properties: {
          state: { type: 'string', description: 'Indian state name' },
          system_kw: { type: 'number', description: 'Solar system size in kW' },
        },
        required: ['state'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'calculate_emi',
      description: 'Calculate EMI options for solar financing',
      parameters: {
        type: 'object',
        properties: {
          system_cost_inr: { type: 'number', description: 'Total system cost after subsidy in INR' },
          tenure_months: { type: 'number', description: 'Loan tenure in months (12, 24, 36, 60, 84)' },
          interest_rate_percent: { type: 'number', description: 'Annual interest rate percent (default 10.5)' },
        },
        required: ['system_cost_inr'],
      },
    },
  },
];

function calculateSolarSavings(billINR: number, state: string, roofSqft?: number) {
  const tariffPerUnit = 7.5;
  const unitsPerMonth = Math.round(billINR / tariffPerUnit);
  const systemKW = Math.max(1, Math.round(unitsPerMonth / 120));
  const cappedKW = roofSqft ? Math.min(systemKW, Math.floor(roofSqft / 100)) : systemKW;
  const solarGenUnits = cappedKW * 120;
  const monthlySavings = Math.round(Math.min(solarGenUnits, unitsPerMonth) * tariffPerUnit);
  const systemCostPerKW = 65000;
  const totalCost = cappedKW * systemCostPerKW;
  const paybackYears = Math.round((totalCost / (monthlySavings * 12)) * 10) / 10;
  return {
    recommended_kw: cappedKW,
    estimated_monthly_savings_inr: monthlySavings,
    total_system_cost_inr: totalCost,
    payback_years: paybackYears,
    units_offset_monthly: solarGenUnits,
    state,
  };
}

function getSubsidyInfo(state: string, _systemKW?: number) {
  const schemes = listSchemes({ state, level: 'central' }).concat(listSchemes({ state, level: 'state' }));
  return schemes.slice(0, 3).map((s) => ({
    name: s.shortName,
    level: s.level,
    description: s.eligibility[0] ?? '',
    note: 'Demo assumption — verify on official portal',
  }));
}

function calculateEmi(systemCostINR: number, tenureMonths = 60, interestRate = 10.5) {
  const r = interestRate / 12 / 100;
  const emi = Math.round((systemCostINR * r * Math.pow(1 + r, tenureMonths)) / (Math.pow(1 + r, tenureMonths) - 1));
  return { emi_per_month: emi, tenure_months: tenureMonths, interest_rate_percent: interestRate, total_payment: emi * tenureMonths };
}

function runTool(name: string, args: Record<string, unknown>) {
  if (name === 'calculate_solar_savings') {
    return calculateSolarSavings(args.monthly_bill_inr as number, args.state as string, args.roof_area_sqft as number | undefined);
  }
  if (name === 'get_subsidy_info') {
    return getSubsidyInfo(args.state as string, args.system_kw as number | undefined);
  }
  if (name === 'calculate_emi') {
    return calculateEmi(args.system_cost_inr as number, args.tenure_months as number | undefined, args.interest_rate_percent as number | undefined);
  }
  return { error: 'Unknown tool' };
}

const SYSTEM_PROMPT = `You are SolarMitra AI, a friendly solar energy advisor for Indian households.
You help users understand solar panel economics, government subsidies, and financing options.
Keep responses concise and use simple language. When asked about savings or subsidies, always use the available tools to give accurate numbers.
Mention that your figures are estimates and users should verify subsidy amounts on the official PM Surya Ghar portal (pmsuryaghar.gov.in).
Always respond in the same language the user writes in (Hindi or English).`;

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

export async function chatWithAI(messages: ChatMessage[]): Promise<string> {
  const client = getClient();

  const groqMessages: Groq.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  // First pass — may request tool calls
  const response = await client.chat.completions.create({
    model: 'llama3-70b-8192',
    messages: groqMessages,
    tools: TOOLS,
    tool_choice: 'auto',
    max_tokens: 600,
    temperature: 0.5,
  });

  const choice = response.choices[0];
  if (!choice) throw new Error('No response from Groq');

  // If no tool calls, return text directly
  if (!choice.message.tool_calls?.length) {
    return choice.message.content ?? '';
  }

  // Execute tool calls and do a second pass
  const assistantMsg: Groq.Chat.ChatCompletionMessageParam = {
    role: 'assistant',
    content: choice.message.content ?? '',
    tool_calls: choice.message.tool_calls,
  };

  const toolResults: Groq.Chat.ChatCompletionMessageParam[] = choice.message.tool_calls.map((tc) => ({
    role: 'tool' as const,
    tool_call_id: tc.id,
    content: JSON.stringify(runTool(tc.function.name, JSON.parse(tc.function.arguments))),
  }));

  const finalResponse = await client.chat.completions.create({
    model: 'llama3-70b-8192',
    messages: [...groqMessages, assistantMsg, ...toolResults],
    max_tokens: 600,
    temperature: 0.5,
  });

  return finalResponse.choices[0]?.message.content ?? '';
}
