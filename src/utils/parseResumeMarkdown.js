/**
 * Dependency-free parser for the resume Markdown file.
 * Returns structured block and inline tokens for safe React rendering.
 */

function isSafeUrl(url) {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('/')
  );
}

/**
 * Parse inline markdown syntax (**bold**, *italic*, `code`, [label](url))
 * into a flat/nested array of inline tokens.
 */
export function parseInlineTokens(text) {
  const tokens = [];
  const pattern = /(\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }

    if (match[2] !== undefined && match[3] !== undefined) {
      const label = match[2];
      const href = match[3].trim();
      if (isSafeUrl(href)) {
        tokens.push({
          type: 'link',
          href,
          external: href.startsWith('http://') || href.startsWith('https://'),
          children: parseInlineTokens(label),
        });
      } else {
        tokens.push({ type: 'text', value: label });
      }
    } else if (match[4] !== undefined) {
      tokens.push({ type: 'code', value: match[4] });
    } else if (match[5] !== undefined) {
      tokens.push({ type: 'strong', children: parseInlineTokens(match[5]) });
    } else if (match[6] !== undefined) {
      tokens.push({ type: 'em', children: parseInlineTokens(match[6]) });
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}

/**
 * Parse Markdown string into block tokens: h1, h2, h3, hr, ul, p.
 */
export function parseResumeMarkdown(markdown) {
  if (typeof markdown !== 'string' || !markdown.trim()) {
    return [];
  }

  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let listItems = null;
  let paragraphLines = [];

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      const text = paragraphLines.join(' ').trim();
      if (text) {
        blocks.push({ type: 'p', children: parseInlineTokens(text) });
      }
      paragraphLines = [];
    }
  };

  const flushList = () => {
    if (listItems && listItems.length > 0) {
      blocks.push({ type: 'ul', items: listItems });
    }
    listItems = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (/^---+$/.test(line) || /^\*\*\*+$/.test(line)) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'hr' });
      continue;
    }

    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(line);
    if (headingMatch) {
      flushParagraph();
      flushList();
      const level = headingMatch[1].length;
      blocks.push({
        type: `h${level}`,
        children: parseInlineTokens(headingMatch[2].trim()),
      });
      continue;
    }

    const listMatch = /^[-*]\s+(.+)$/.exec(line);
    if (listMatch) {
      flushParagraph();
      if (!listItems) listItems = [];
      listItems.push(parseInlineTokens(listMatch[1].trim()));
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushList();

  return blocks;
}
