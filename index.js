import Anthropic from '@anthropic-ai/sdk';

// Swappable OCR adapter. The rest of the app only depends on readOdometer/readDocument
// below — swapping providers (Google Vision, Textract, etc.) means rewriting this file only.

let client = null;
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  if (!client) client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

function extractJson(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('no_json_in_response');
  return JSON.parse(match[0]);
}

async function callVision(buffer, mimeType, prompt) {
  const anthropic = getClient();
  if (!anthropic) return { ok: false, reason: 'not_configured' };
  try {
    const resp = await anthropic.messages.create({
      model: 'claude-sonnet-5',
      max_tokens: 300,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mimeType, data: buffer.toString('base64') } },
          { type: 'text', text: prompt },
        ],
      }],
    });
    const text = resp.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
    const data = extractJson(text);
    return { ok: true, data };
  } catch (err) {
    return { ok: false, reason: 'error', message: err.message };
  }
}

export async function readOdometer(buffer, mimeType) {
  const result = await callVision(
    buffer,
    mimeType,
    'This is a photo of a vehicle odometer. Read the mileage digits shown. ' +
    'Respond with ONLY a JSON object: {"mileage": <integer or null if unreadable>}. No other text.'
  );
  if (!result.ok) return result;
  const mileage = Number.isFinite(result.data?.mileage) ? Math.round(result.data.mileage) : null;
  return { ok: true, mileage };
}

export async function readDocument(buffer, mimeType) {
  const result = await callVision(
    buffer,
    mimeType,
    'This is a photo taken by a field debt-collection agent (contract document or a house/location). ' +
    'Extract the contract number if one is visible on paper. ' +
    'Respond with ONLY a JSON object: {"contract": <string or null>}. No other text.'
  );
  if (!result.ok) return result;
  return { ok: true, contract: result.data?.contract || null };
}
