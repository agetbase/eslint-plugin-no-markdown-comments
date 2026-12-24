import type { Rule, SourceCode } from "eslint";
import type { Comment } from "estree";

import {
  CHECK_NAMES,
  DEFAULT_OPTIONS,
  isIgnoredJsdoc,
  resolveOptions,
  scanCommentText,
  type Finding,
  type ScanOptions,
} from "../utils/scanComment.js";

const COMMENT_DELIMITER_LENGTH = 2;
const IGNORE_NEXT_DIRECTIVE = "no-markdown-ignore-next";
const RULE_ID = "no-markdown-comments/no-markdown";

const rule: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow Markdown syntax in comments.",
      recommended: true,
    },
    fixable: "code",
    hasSuggestions: true,
    schema: [
      {
        type: "object",
        additionalProperties: false,
        properties: {
          ignoreJsdoc: { type: "boolean" },
          inlineCode: { type: "boolean" },
          fence: { type: "boolean" },
          strong: { type: "boolean" },
          heading: { type: "boolean" },
          strikethrough: { type: "boolean" },
          ignore: {
            type: "array",
            uniqueItems: true,
            items: {
              enum: [...CHECK_NAMES],
            },
          },
          ignorePatterns: {
            type: "array",
            items: { type: "string" },
          },
        },
      },
    ],
    defaultOptions: [
      {
        ...DEFAULT_OPTIONS,
        ignore: [],
        ignorePatterns: [],
      },
    ],
    messages: {
      inlineCode: "Do not use Markdown inline code in comments.",
      fence: "Do not use Markdown fenced code blocks in comments.",
      strong: "Do not use Markdown bold in comments.",
      heading: "Do not use Markdown headings in comments.",
      strikethrough: "Do not use Markdown strikethrough in comments.",
      disableComment: "Disable markdown comment checks for this comment.",
    },
  },
  create(context) {
    const options = resolveOptions(context.options[0]);
    const ignorePatterns = compileIgnorePatterns(options.ignorePatterns);

    return {
      Program() {
        checkComments(context, options, ignorePatterns);
      },
    };
  },
};

function checkComments(
  context: Rule.RuleContext,
  options: ScanOptions,
  ignorePatterns: RegExp[],
): void {
  const sourceCode = context.sourceCode;
  const comments = sourceCode.getAllComments();
  let ignoreCommentOnLine: number | null = null;

  for (const comment of comments) {
    const body = readComment(comment);
    if (!body) {
      continue;
    }

    const startLine = comment.loc?.start.line;
    if (ignoreCommentOnLine !== null && startLine === ignoreCommentOnLine) {
      ignoreCommentOnLine = null;
      continue;
    }
    ignoreCommentOnLine = null;

    if (isIgnoreNextDirective(body.text)) {
      const endLine = comment.loc?.end.line;
      if (typeof endLine === "number") {
        ignoreCommentOnLine = endLine + 1;
      }
      continue;
    }

    if (isIgnoredJsdoc(comment, options)) {
      continue;
    }
    if (ignorePatterns.some((pattern) => pattern.test(body.text))) {
      continue;
    }

    const findings = scanCommentText(body.text, body.origin, options);
    for (const finding of findings) {
      reportFinding(context, sourceCode, comment, finding);
    }
  }
}

function readComment(
  comment: Comment,
): { text: string; origin: number; type: string } | null {
  if (!Array.isArray(comment.range) || typeof comment.value !== "string") {
    return null;
  }

  return {
    text: comment.value,
    origin: comment.range[0] + COMMENT_DELIMITER_LENGTH,
    type: comment.type,
  };
}

function isIgnoreNextDirective(text: string): boolean {
  const lines = text
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, "").trim())
    .filter((line) => line !== "");

  return lines.length === 1 && lines[0] === IGNORE_NEXT_DIRECTIVE;
}

function compileIgnorePatterns(patterns: string[]): RegExp[] {
  return patterns.map((pattern) => new RegExp(pattern, "u"));
}

function reportFinding(
  context: Rule.RuleContext,
  sourceCode: SourceCode,
  comment: Comment,
  finding: Finding,
): void {
  const suggestion = disableSuggestion(sourceCode, comment);

  context.report({
    loc: {
      start: sourceCode.getLocFromIndex(finding.start),
      end: sourceCode.getLocFromIndex(finding.end),
    },
    messageId: finding.messageId,
    ...(suggestion ? { suggest: [suggestion] } : {}),
    fix:
      finding.removals.length > 0
        ? (fixer) =>
            finding.removals.map(([start, end]) =>
              fixer.removeRange([start, end]),
            )
        : null,
  });
}

/**
 * Only multiline block comments are wrapped with disable and enable comments.
 * For line comments, the ESLint extension already inserts eslint-disable-next-line.
 */
function disableSuggestion(
  sourceCode: SourceCode,
  comment: Comment,
): { messageId: "disableComment"; fix: Rule.ReportFixer } | null {
  const range = comment.range;
  const startLine = comment.loc?.start.line;
  const endLine = comment.loc?.end.line;
  if (
    !range ||
    comment.type !== "Block" ||
    startLine === undefined ||
    endLine === undefined ||
    startLine >= endLine
  ) {
    return null;
  }

  const indent = indentationAt(sourceCode.text, range[0]);
  return {
    messageId: "disableComment",
    fix(fixer) {
      return [
        fixer.insertTextBeforeRange(
          [range[0], range[0]],
          `/* eslint-disable ${RULE_ID} */\n${indent}`,
        ),
        fixer.insertTextAfterRange(
          [range[1], range[1]],
          `\n${indent}/* eslint-enable ${RULE_ID} */`,
        ),
      ];
    },
  };
}

function indentationAt(text: string, index: number): string {
  let lineStart = index;
  while (lineStart > 0 && text[lineStart - 1] !== "\n") {
    lineStart -= 1;
  }

  let end = lineStart;
  while (text[end] === " " || text[end] === "\t") {
    end += 1;
  }

  return text.slice(lineStart, end);
}

export = rule;
