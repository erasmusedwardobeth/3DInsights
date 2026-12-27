import "server-only";

export type SpatialAssistantMessage = {
  role: "user" | "assistant";
  content: string;
};

export type SpatialAssistantContext = {
  modelName?: string;
  category?: string;
  subject?: string;
  description?: string;
  selectedObject?: {
    name?: string;
    type?: string;
    position?: string;
    rotation?: string;
    scale?: string;
    vertices?: number | null;
    faces?: number | null;
    material?: string;
  };
};

const MAX_MESSAGES = 16;
const MAX_MESSAGE_LENGTH = 4000;

function getConfig() {
  const apiKey = process.env.SPATIAL_AI_API_KEY;
  const baseUrl = (process.env.SPATIAL_AI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = process.env.SPATIAL_AI_MODEL;
  return apiKey && model ? { apiKey, baseUrl, model } : null;
}

export function isSpatialAssistantConfigured() {
  return Boolean(getConfig());
}

function validateMessages(messages: SpatialAssistantMessage[]) {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    throw new Error("Provide between 1 and 16 conversation messages.");
  }
  return messages.map((message) => {
    if (!message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string") {
      throw new Error("Conversation messages must have a valid role and text content.");
    }
    const content = message.content.trim();
    if (!content || content.length > MAX_MESSAGE_LENGTH) {
      throw new Error("Each message must contain 1 to 4,000 characters.");
    }
    return { role: message.role, content };
  });
}

function buildSpatialContext(context: SpatialAssistantContext) {
  const safe = {
    modelName: context.modelName?.slice(0, 160),
    category: context.category?.slice(0, 80),
    subject: context.subject?.slice(0, 100),
    description: context.description?.slice(0, 1200),
    selectedObject: context.selectedObject ? {
      name: context.selectedObject.name?.slice(0, 160),
      type: context.selectedObject.type?.slice(0, 100),
      position: context.selectedObject.position?.slice(0, 120),
      rotation: context.selectedObject.rotation?.slice(0, 120),
      scale: context.selectedObject.scale?.slice(0, 120),
      vertices: Number.isFinite(context.selectedObject.vertices) ? context.selectedObject.vertices : null,
      faces: Number.isFinite(context.selectedObject.faces) ? context.selectedObject.faces : null,
      material: context.selectedObject.material?.slice(0, 120),
    } : undefined,
  };
  return JSON.stringify(safe, null, 2);
}

/**
 * Server-only adapter for an OpenAI-compatible chat-completions provider.
 * Do not expose this through a public route until authentication and request
 * rate limiting are enforced by the route handler.
 */
export async function requestSpatialAssistant(
  messages: SpatialAssistantMessage[],
  context: SpatialAssistantContext,
): Promise<string> {
  const config = getConfig();
  if (!config) throw new Error("Spatial AI is not configured on this deployment.");

  const conversation = validateMessages(messages);
  const systemPrompt = [
    "You are the 3DInsights spatial learning assistant.",
    "Help users understand the structure and concepts represented by interactive 3D models.",
    "Use the supplied model and selected-object context when relevant.",
    "Separate directly observed geometry metadata from scientific interpretation.",
    "Never invent dimensions, materials, functions, anatomy, or physical properties that are not supplied.",
    "If the context is insufficient, say what is missing and explain what can be inferred safely.",
    "Prefer clear causal explanations, concrete analogies, and concise step-by-step reasoning.",
    "Do not claim to modify, simulate, save, or control the 3D model.",
    "Current spatial context:",
    buildSpatialContext(context),
  ].join("\n\n");

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: config.model,
      messages: [{ role: "system", content: systemPrompt }, ...conversation],
      temperature: 0.3,
    }),
    signal: AbortSignal.timeout(30_000),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Spatial AI provider returned HTTP ${response.status}: ${detail.slice(0, 300)}`);
  }

  const payload = await response.json() as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const answer = payload.choices?.[0]?.message?.content?.trim();
  if (!answer) throw new Error("Spatial AI provider returned an empty response.");
  return answer;
}
