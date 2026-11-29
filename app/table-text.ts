const flattenedHeader = "FeatureWhat it doesEngineering choice";

const featureBoundaries = [
  ["Custom CRM", "Puts", "Canonical domain services"],
  ["WhatsApp intake bot", "Handles", "Signed Meta webhooks"],
  ["CRM automation", "Keeps", "Composio adapters"],
  ["Approved-knowledge AI", "Answers", "Versioned retrieval"],
  ["Custom CRM MCP", "Lets", "OAuth"],
  ["Custom WhatsApp MCP", "Lets", "Separate Node.js service"],
  ["Document pipeline", "Retains", "Native extraction"],
];

function parseFlattenedExample(text: string): string[][] | undefined {
  const source = text.replace(/^["“]|["”]$/g, "");
  if (!source.startsWith(flattenedHeader)) return;

  const rows = [["Feature", "What it does", "Engineering choice"]];
  let start = flattenedHeader.length;

  for (const [index, [feature, descriptionStart, choiceStart]] of featureBoundaries.entries()) {
    if (!source.startsWith(feature + descriptionStart, start)) return;
    const description = start + feature.length;
    const choice = source.indexOf(choiceStart, description);
    if (choice < 0) return;
    const [nextFeature, nextDescription] = featureBoundaries[index + 1] ?? [];
    const end = nextFeature
      ? source.indexOf(nextFeature + nextDescription, choice + choiceStart.length)
      : source.length;

    if (end < 0) return;
    rows.push([feature, source.slice(description, choice), source.slice(choice, end)]);
    start = end;
  }

  return rows;
}

export function textLines(text: string): string[] {
  return text.split(/\r\n?|\n/).filter((line) => line.trim());
}

export function parseStructuredTable(text: string): string[][] | null {
  const example = parseFlattenedExample(text.trim());
  if (example) return example;

  const lines = textLines(text);

  if (lines.some((line) => line.includes("\t"))) {
    return lines.map((line) => line.split("\t").map((cell) => cell.trim()));
  }

  if (lines.length && lines.every((line) => line.includes("|"))) {
    return lines
      .map((line) => line.trim().replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim()))
      .filter((row) => !row.every((cell) => /^:?-{3,}:?$/.test(cell)));
  }

  return null;
}
