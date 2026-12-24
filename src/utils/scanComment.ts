export type CheckName =
  | "inlineCode"
  | "fence"
  | "strong"
  | "heading"
  | "strikethrough";

export interface ScanOptions {
  ignoreJsdoc: boolean;
  inlineCode: boolean;
  fence: boolean;
  strong: boolean;
  heading: boolean;
  strikethrough: boolean;
  ignore: CheckName[];
  ignorePatterns: string[];
}

export interface Finding {
  messageId: CheckName;
  start: number;
  end: number;
  removals: Array<[number, number]>;
}

export interface CommentLike {
  type?: string;
  value?: string;
}

export const DEFAULT_OPTIONS: ScanOptions = {
  ignoreJsdoc: false,
  inlineCode: true,
  fence: true,
  strong: true,
  heading: true,
  strikethrough: true,
  ignore: [],
  ignorePatterns: [],
};

const HEADING = /^(?<prefix>\s*(?:\*\s+)?)(?<marker>#{1,6})(?:\s+)?\S/u;

export const CHECK_NAMES: readonly CheckName[] = [
  "inlineCode",
  "fence",
  "strong",
  "heading",
  "strikethrough",
];

export function resolveOptions(options: unknown): ScanOptions {
  const source = isRecord(options) ? options : {};
  const ignore = readCheckNames(source.ignore);
  const resolved: ScanOptions = {
    ignoreJsdoc: readBoolean(source.ignoreJsdoc, DEFAULT_OPTIONS.ignoreJsdoc),
    inlineCode: readBoolean(source.inlineCode, DEFAULT_OPTIONS.inlineCode),
    fence: readBoolean(source.fence, DEFAULT_OPTIONS.fence),
    strong: readBoolean(source.strong, DEFAULT_OPTIONS.strong),
    heading: readBoolean(source.heading, DEFAULT_OPTIONS.heading),
    strikethrough: readBoolean(
      source.strikethrough,
      DEFAULT_OPTIONS.strikethrough,
    ),
    ignore,
    ignorePatterns: readStringArray(source.ignorePatterns),
  };

  for (const name of ignore) {
    resolved[name] = false;
  }

  return resolved;
}

export function isIgnoredJsdoc(
  comment: CommentLike,
  options: ScanOptions,
): boolean {
  return options.ignoreJsdoc && isJsdoc(comment);
}

function isJsdoc(comment: CommentLike): boolean {
  return comment.type === "Block" && comment.value?.startsWith("*") === true;
}

export function scanCommentText(
  text: string,
  origin: number,
  options: ScanOptions,
): Finding[] {
  const findings: Finding[] = [];

  for (const { line, offset } of splitLines(text)) {
    const lineOrigin = origin + offset;
    findings.push(...scanBackticks(line, lineOrigin, options));
    if (options.strong) {
      addNonOverlappingFindings(
        findings,
        scanPairedMarker(line, lineOrigin, "**", "strong", true),
      );
    }
    if (options.strikethrough) {
      addNonOverlappingFindings(
        findings,
        scanPairedMarker(line, lineOrigin, "~~", "strikethrough", false),
      );
    }
    if (options.heading) {
      addNonOverlappingFindings(findings, scanHeading(line, lineOrigin));
    }
  }

  findings.sort((left, right) => left.start - right.start);
  return findings;
}

function splitLines(text: string): Array<{ line: string; offset: number }> {
  const lines = [];
  let offset = 0;
  const parts = text.split("\n");

  for (let index = 0; index < parts.length; index += 1) {
    const raw = parts[index] ?? "";
    const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
    lines.push({ line, offset });
    offset += raw.length + 1;
  }

  return lines;
}

function addNonOverlappingFindings(findings: Finding[], next: Finding[]): void {
  for (const finding of next) {
    const overlaps = findings.some((existing) =>
      rangesOverlap(existing, finding),
    );
    if (!overlaps) {
      findings.push(finding);
    }
  }
}

function rangesOverlap(
  left: { start: number; end: number },
  right: { start: number; end: number },
): boolean {
  return left.start < right.end && right.start < left.end;
}

function scanBackticks(
  line: string,
  lineOrigin: number,
  options: ScanOptions,
): Finding[] {
  const findings: Finding[] = [];
  let index = 0;

  while (index < line.length) {
    if (line[index] !== "`") {
      index += 1;
      continue;
    }

    let markerEnd = index + 1;
    while (markerEnd < line.length && line[markerEnd] === "`") {
      markerEnd += 1;
    }

    const markerLength = markerEnd - index;
    if (markerLength >= 3) {
      const closer = findCloser(line, markerEnd, markerLength);
      if (closer !== -1) {
        const end = closer + markerLength;
        if (
          options.inlineCode &&
          !hasTemplateInterpolation(line.slice(markerEnd, closer))
        ) {
          findings.push({
            messageId: "inlineCode",
            start: lineOrigin + index,
            end: lineOrigin + end,
            removals: [
              [lineOrigin + index, lineOrigin + markerEnd],
              [lineOrigin + closer, lineOrigin + end],
            ],
          });
        }
        index = end;
        continue;
      }

      if (options.fence) {
        findings.push({
          messageId: "fence",
          start: lineOrigin + index,
          end: lineOrigin + markerEnd,
          removals: [],
        });
      }
      index = markerEnd;
      continue;
    }

    if (!options.inlineCode) {
      index = markerEnd;
      continue;
    }

    const closer = findCloser(line, markerEnd, markerLength);
    if (closer === -1) {
      index = markerEnd;
      continue;
    }

    const end = closer + markerLength;
    if (!hasTemplateInterpolation(line.slice(markerEnd, closer))) {
      findings.push({
        messageId: "inlineCode",
        start: lineOrigin + index,
        end: lineOrigin + end,
        removals: [
          [lineOrigin + index, lineOrigin + markerEnd],
          [lineOrigin + closer, lineOrigin + end],
        ],
      });
    }
    index = end;
  }

  return findings;
}

/** A closed backtick span with interpolation is treated as a JavaScript template literal. */
function hasTemplateInterpolation(inner: string): boolean {
  return /\$\{[\s\S]*\}/u.test(inner);
}

function findCloser(line: string, from: number, markerLength: number): number {
  const marker = "`".repeat(markerLength);
  let cursor = from;

  while (cursor < line.length) {
    const closer = line.indexOf(marker, cursor);
    if (closer === -1) {
      return -1;
    }

    const after = closer + markerLength;
    if (line[after] === "`") {
      cursor = closer + 1;
      continue;
    }

    if (closer === from) {
      cursor = after;
      continue;
    }

    return closer;
  }

  return -1;
}

function scanPairedMarker(
  line: string,
  lineOrigin: number,
  marker: string,
  messageId: CheckName,
  fixable: boolean,
): Finding[] {
  const findings: Finding[] = [];
  const unit = marker[0] ?? "";
  let cursor = 0;

  while (cursor < line.length) {
    const start = line.indexOf(marker, cursor);
    if (start === -1) {
      break;
    }

    const insideLongerRun = start > 0 && line[start - 1] === unit;
    const innerStartsWithMarker = line[start + marker.length] === unit;
    if (insideLongerRun || innerStartsWithMarker) {
      cursor = start + 1;
      continue;
    }

    const innerStart = start + marker.length;
    const closer = findMarkerCloser(line, innerStart, marker, unit);
    if (closer === -1) {
      cursor = innerStart;
      continue;
    }

    const end = closer + marker.length;
    const inner = line.slice(innerStart, closer);
    if (inner.trim() === "") {
      cursor = end;
      continue;
    }

    findings.push({
      messageId,
      start: lineOrigin + start,
      end: lineOrigin + end,
      removals: fixable
        ? [
            [lineOrigin + start, lineOrigin + innerStart],
            [lineOrigin + closer, lineOrigin + end],
          ]
        : [],
    });
    cursor = end;
  }

  return findings;
}

function findMarkerCloser(
  line: string,
  from: number,
  marker: string,
  unit: string,
): number {
  let cursor = from;

  while (cursor < line.length) {
    const closer = line.indexOf(marker, cursor);
    if (closer === -1) {
      return -1;
    }

    if (line[closer + marker.length] === unit) {
      cursor = closer + 1;
      continue;
    }

    if (closer === from) {
      cursor = closer + marker.length;
      continue;
    }

    return closer;
  }

  return -1;
}

function scanHeading(line: string, lineOrigin: number): Finding[] {
  const match = HEADING.exec(line);
  if (!match?.groups?.marker) {
    return [];
  }

  const prefixLength = match.groups.prefix?.length ?? 0;
  const markerLength = match.groups.marker.length;
  if (isNonHeadingHashDirective(line.slice(prefixLength + markerLength))) {
    return [];
  }

  return [
    {
      messageId: "heading",
      start: lineOrigin + prefixLength,
      end: lineOrigin + prefixLength + markerLength,
      removals: [],
    },
  ];
}

function isNonHeadingHashDirective(afterMarker: string): boolean {
  const text = afterMarker.trim();
  return (
    /^sourceMappingURL=/u.test(text) || /^(?:end)?region(?:\s|$)/u.test(text)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function readCheckNames(value: unknown): CheckName[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(isCheckName);
}

function readStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => {
    if (typeof item !== "string") {
      throw new Error("Each no-markdown ignorePatterns item must be a string.");
    }

    return item;
  });
}

function isCheckName(name: unknown): name is CheckName {
  return CHECK_NAMES.some((checkName) => checkName === name);
}
