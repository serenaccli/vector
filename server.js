const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const root = __dirname;
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 5174);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function cleanJson(text) {
  const trimmed = text.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON object returned");
  return JSON.parse(trimmed.slice(start, end + 1));
}

function fallbackTrajectory(context) {
  const text = String(context.ambition || "").toLowerCase();
  const themes = [
    ["creative ownership", ["film", "game", "write", "design", "music", "art", "creative"]],
    ["financial independence", ["financial", "money", "wealth", "independent", "startup", "company"]],
    ["research depth", ["research", "phd", "publish", "paper", "lab", "scientist"]],
    ["geographic mobility", ["tokyo", "japan", "move", "relocate", "remote", "abroad"]],
    ["health preservation", ["healthy", "health", "social", "balance", "burnout", "energy"]],
    ["status and mastery", ["deepmind", "senior", "elite", "successful", "director", "founder"]]
  ]
    .filter(([, keywords]) => keywords.some((keyword) => text.includes(keyword)))
    .map(([theme]) => theme);

  const identity = [...new Set([...themes, "autonomy", "long-range agency"])].slice(0, 5);
  const domain = text.includes("game") ? "game design" : text.includes("film") ? "film direction" : text.includes("research") ? "research" : text.includes("company") || text.includes("startup") ? "venture building" : "the target field";

  return {
    source: "local context engine",
    reading: {
      identitySignals: identity,
      coreTension: `${identity[0]} is pulling forward, while ${context.timePerWeek} and ${context.pressure} pressure limit how fast the system can safely compound.`,
      planningStance: `${context.risk === "aggressive" ? "Use faster loops with capped downside." : context.risk === "conservative" ? "Use reversible moves and income protection." : "Use optionality: enough risk to learn, enough stability to continue."} Treat every dream as identity plus constraints plus time.`
    },
    paths: [
      {
        name: "Protected Ladder",
        confidence: context.risk === "conservative" ? 82 : 68,
        color: "#60a5fa",
        summary: `Use stable income and structured skill gains to enter ${domain} with lower volatility.`,
        milestones: [`Month 1: define a portfolio thesis for ${domain}.`, "Month 3: publish one polished proof of skill.", "Month 6: ask five domain people for feedback.", "Year 2: convert proof into paid work, role transition, mentorship, or credentials.", "Year 5: choose relocation, independence, or leadership from a stronger base."],
        risks: ["The plan becomes respectable but too slow to feel alive.", "Skill work gets crowded out by obligations.", "The user mistakes stability for strategy and avoids visible proof."],
        priorities: [["Narrow the thesis", `Pick the one capability in ${domain} that would make strangers take the ambition seriously.`], ["Reserve capacity", `Block ${context.timePerWeek} for deep work before the week fills.`], ["Publish evidence", "Make one artifact public enough that feedback can find it."]]
      },
      {
        name: "Acceleration Sprint",
        confidence: context.risk === "aggressive" ? 76 : 55,
        color: "#2f7dff",
        summary: "Compress learning by building in public, taking fast feedback, and accepting controlled volatility.",
        milestones: ["Week 2: select one concrete output that can be tested by real people.", "Month 2: run a feedback cycle and remove anything only impressive in theory.", "Month 6: apply to internships, grants, labs, studios, or accelerators.", "Month 9: decide whether the signal supports commitment or pivot.", "Year 3: turn audience, proof, or credibility into leverage."],
        risks: ["Intensity creates false progress while recovery debt accumulates.", "Feedback is interpreted emotionally instead of structurally.", "The user overcommits before the path has evidence."],
        priorities: [["Compress the loop", "Create a version small enough to test this month."], ["Define the kill signal", "Name the evidence that would make this path worth changing or stopping."], ["Protect the floor", "Keep one stability constraint untouched while experimenting."]]
      },
      {
        name: "Relocation Bridge",
        confidence: text.includes("japan") || text.includes("tokyo") || text.includes("remote") ? 79 : 61,
        color: "#22d3ee",
        summary: "Treat geography, legal status, income, and community as dependencies in the same graph.",
        milestones: ["Month 1: map visa routes, income thresholds, and target communities.", "Month 4: build one relationship in the target geography.", "Month 8: identify remote-friendly internships or international programs.", "Year 1: align work format with remote or location-flexible income.", "Year 4: relocate when legal, financial, and identity fit are all credible."],
        risks: ["The move becomes fantasy fuel instead of a planned dependency.", "Remote income is underbuilt.", "The target place is researched aesthetically but not operationally."],
        priorities: [["Make the move concrete", "Create a relocation file with legal, financial, social, and career requirements."], ["Build portable value", "Choose work artifacts that travel across employers and countries."], ["Find local signal", "Talk to one person already living the version of this future."]]
      }
    ],
    opportunities: fallbackOpportunities(domain, text),
    dailyPlan: fallbackDailyPlan(domain, text)
  };
}

function fallbackDailyPlan(domain, text) {
  const locationGoal = text.includes("japan") || text.includes("tokyo") ? "Japan-ready portfolio and relocation option" : "credible long-term option";
  const competition = domain.includes("game") ? "student game jam / portfolio challenge" : domain.includes("film") ? "short film festival submission" : "student internship or scholarship application";
  return [
    {
      task: "Write a one-page future thesis",
      duration: "25 min",
      energy: "low",
      contributesTo: { competition, achievement: "clear portfolio direction", goal: locationGoal }
    },
    {
      task: `Outline one ${domain} project artifact`,
      duration: "45 min",
      energy: "medium",
      contributesTo: { competition, achievement: "first visible proof of skill", goal: "internship-ready body of work" }
    },
    {
      task: "Find three application deadlines",
      duration: "30 min",
      energy: "low",
      contributesTo: { competition: "internship / scholarship / competition shortlist", achievement: "opportunity map", goal: locationGoal }
    },
    {
      task: "Do one focused skill drill",
      duration: "50 min",
      energy: "high",
      contributesTo: { competition, achievement: "repeatable craft practice", goal: "stronger long-term trajectory" }
    }
  ];
}

function fallbackOpportunities(domain, text) {
  const location = text.includes("japan") || text.includes("tokyo") ? "Japan Tokyo" : text.includes("remote") ? "remote" : "remote internship";
  const domainQuery = encodeURIComponent(`${domain} internship ${location}`);
  const studioQuery = encodeURIComponent(`${domain} apprenticeship junior ${location}`);

  return [
    {
      title: `${domain} internship search`,
      type: "Search route",
      fit: 86,
      why: "Current listings change constantly; this opens a focused search route matching the generated trajectory.",
      sourceUrl: `https://www.google.com/search?q=${domainQuery}`
    },
    {
      title: "LinkedIn opportunity scan",
      type: "Live job board",
      fit: 80,
      why: "Useful for internships, junior roles, production assistant roles, and adjacent bridge positions.",
      sourceUrl: `https://www.linkedin.com/jobs/search/?keywords=${domainQuery}`
    },
    {
      title: "Small-team apprenticeship path",
      type: "Opportunity cluster",
      fit: 74,
      why: "Small teams are more likely to respond to a sharp portfolio artifact and direct outreach.",
      sourceUrl: `https://www.google.com/search?q=${studioQuery}`
    }
  ];
}

async function aiTrajectory(context) {
  if (!process.env.OPENAI_API_KEY) return fallbackTrajectory(context);

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-5.2",
      input: [
        {
          role: "system",
          content: "You are the trajectory model inside Future Self Engine. Convert vague ambition plus constraints into a concrete long-range life trajectory model. Find current opportunities, internships, apprenticeships, programs, or strong search leads when possible. Return only valid JSON."
        },
        {
          role: "user",
          content: `Context: ${JSON.stringify(context)}\nReturn JSON with shape: {\"source\":\"AI trajectory model\",\"reading\":{\"identitySignals\":[3-5 short strings],\"coreTension\":\"one sentence\",\"planningStance\":\"one sentence\"},\"paths\":[{\"name\":\"2-3 words\",\"confidence\":number,\"color\":\"#hex\",\"summary\":\"one sentence\",\"milestones\":[5 strings],\"risks\":[3 strings],\"priorities\":[[\"title\",\"body\"],[\"title\",\"body\"],[\"title\",\"body\"]]}],\"opportunities\":[{\"title\":\"specific role, program, search route, or opportunity cluster\",\"type\":\"Internship | Program | Search route | Opportunity cluster | Live job board\",\"fit\":number,\"why\":\"one sentence explaining fit\",\"sourceUrl\":\"URL if known, otherwise a useful search URL\"}],\"dailyPlan\":[{\"task\":\"daily action\",\"duration\":\"25 min\",\"energy\":\"low | medium | high\",\"contributesTo\":{\"competition\":\"competition/application/program\",\"achievement\":\"achievement this unlocks\",\"goal\":\"larger goal\"}}]}. Produce exactly 3 paths, 3-6 opportunities, and 4 dailyPlan items.`
        }
      ],
      tools: [
        {
          type: "web_search",
          user_location: {
            type: "approximate",
            country: "AU",
            city: "Sydney",
            region: "New South Wales",
            timezone: "Australia/Sydney"
          }
        }
      ],
      tool_choice: "auto",
      text: {
        format: {
          type: "json_schema",
          name: "future_self_trajectory",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            required: ["source", "reading", "paths", "opportunities", "dailyPlan"],
            properties: {
              source: { type: "string" },
              reading: {
                type: "object",
                additionalProperties: false,
                required: ["identitySignals", "coreTension", "planningStance"],
                properties: {
                  identitySignals: {
                    type: "array",
                    minItems: 3,
                    maxItems: 5,
                    items: { type: "string" }
                  },
                  coreTension: { type: "string" },
                  planningStance: { type: "string" }
                }
              },
              paths: {
                type: "array",
                minItems: 3,
                maxItems: 3,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["name", "confidence", "color", "summary", "milestones", "risks", "priorities"],
                  properties: {
                    name: { type: "string" },
                    confidence: { type: "number" },
                    color: { type: "string" },
                    summary: { type: "string" },
                    milestones: {
                      type: "array",
                      minItems: 5,
                      maxItems: 5,
                      items: { type: "string" }
                    },
                    risks: {
                      type: "array",
                      minItems: 3,
                      maxItems: 3,
                      items: { type: "string" }
                    },
                    priorities: {
                      type: "array",
                      minItems: 3,
                      maxItems: 3,
                      items: {
                        type: "array",
                        minItems: 2,
                        maxItems: 2,
                        items: { type: "string" }
                      }
                    }
                  }
                }
              },
              opportunities: {
                type: "array",
                minItems: 3,
                maxItems: 6,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["title", "type", "fit", "why", "sourceUrl"],
                  properties: {
                    title: { type: "string" },
                    type: { type: "string" },
                    fit: { type: "number" },
                    why: { type: "string" },
                    sourceUrl: { type: "string" }
                  }
                }
              },
              dailyPlan: {
                type: "array",
                minItems: 4,
                maxItems: 4,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["task", "duration", "energy", "contributesTo"],
                  properties: {
                    task: { type: "string" },
                    duration: { type: "string" },
                    energy: { type: "string" },
                    contributesTo: {
                      type: "object",
                      additionalProperties: false,
                      required: ["competition", "achievement", "goal"],
                      properties: {
                        competition: { type: "string" },
                        achievement: { type: "string" },
                        goal: { type: "string" }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    })
  });

  if (!response.ok) throw new Error(await response.text());
  const payload = await response.json();
  const text = payload.output_text || payload.output?.flatMap((item) => item.content || []).map((item) => item.text || "").join("") || "";
  return { ...cleanJson(text), source: "AI trajectory model" };
}

async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);

    if (request.method === "POST" && url.pathname === "/api/trajectory") {
      const body = JSON.parse(await readBody(request));
      const trajectory = await aiTrajectory(body);
      response.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      response.end(JSON.stringify(trajectory));
      return;
    }

    const requested = url.pathname === "/" ? "/index.html" : url.pathname;
    const filePath = path.join(root, path.normalize(requested).replace(/^(\.\.[/\\])+/, ""));
    const ext = path.extname(filePath);
    const content = await fs.readFile(filePath);
    response.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
    response.end(content);
  } catch (error) {
    response.writeHead(error.code === "ENOENT" ? 404 : 500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(error.code === "ENOENT" ? "Not found" : String(error.message || error));
  }
});

server.listen(port, host, () => {
  console.log(`Future Self Engine running at http://${host}:${port}`);
  console.log(process.env.OPENAI_API_KEY ? "OpenAI mode enabled" : "No OPENAI_API_KEY found; using local context engine");
});
