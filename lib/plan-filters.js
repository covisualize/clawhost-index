// General self-host compatibility is separate from a provider's one-click installer.
export function matchesAgent(plan, agent, oneClickOnly) {
  if (oneClickOnly) {
    return agent === "all" ? plan.oneClickAgents.length > 0 : plan.oneClickAgents.includes(agent);
  }
  return agent === "all" || plan.agents.some(name => name.includes(agent) || name.startsWith("Any"));
}
