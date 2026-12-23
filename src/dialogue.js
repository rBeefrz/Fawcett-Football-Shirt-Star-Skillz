export const CHARACTERS_PER_LINE = 24;
export const LINES_PER_PAGE = 3;

export function wrapText(text) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const currentLine = lines[lines.length - 1];
    const extendedLine = currentLine ? `${currentLine} ${word}` : word;
    if (extendedLine.length <= CHARACTERS_PER_LINE) lines[lines.length - 1] = extendedLine;
    else lines.push(word);
  }
  return lines;
}

function paginate(text) {
  const lines = wrapText(text);
  const pages = [];
  for (let start = 0; start < lines.length; start += LINES_PER_PAGE) {
    pages.push(lines.slice(start, start + LINES_PER_PAGE));
  }
  return pages;
}

export class Dialogue {
  constructor() {
    this.pages = [];
  }

  get isOpen() {
    return this.pages.length > 0;
  }

  get currentLines() {
    return this.isOpen ? this.pages[0] : [];
  }

  open(passages) {
    this.pages = passages.flatMap(paginate);
  }

  advance() {
    this.pages = this.pages.slice(1);
  }
}
