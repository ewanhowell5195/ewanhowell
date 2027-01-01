const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }

const escape = text => text.replace(/[&<>"]/g, char => entities[char])

const keywords = "async|await|break|case|catch|class|const|continue|default|delete|do|else|extends|finally|for|function|if|in|instanceof|let|new|of|return|static|super|switch|this|throw|try|typeof|var|void|while|yield"

const tokens = new RegExp([
  "(?<comment>\\/\\/[^\\n]*|\\/\\*[^]*?(?:\\*\\/|$))",
  "(?<string>\"(?:\\\\.|[^\"\\\\\\n])*\"?|'(?:\\\\.|[^'\\\\\\n])*'?|`(?:\\\\[^]|[^`\\\\])*`?)",
  "(?<regex>(?<=(?:^|[=(,:;!&|?{}\\n[]|(?<!\\+)\\+|return)\\s*)\\/(?![*\\/])(?:\\\\.|\\[(?:\\\\.|[^\\]\\\\\\n])*\\]|[^\\/\\\\\\n[])+\\/\\w*)",
  "(?<number>\\b(?:0[xX][\\da-fA-F]+|\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)n?\\b)",
  "(?<value>\\b(?:true|false|null|undefined|NaN|Infinity)\\b)",
  `(?<keyword>(?<![.\\w$])(?:${keywords})\\b)`,
  "(?<function>[\\w$]+(?=\\())"
].join("|"), "g")

export function highlight(code) {
  let html = ""
  let index = 0
  for (const match of code.matchAll(tokens)) {
    const [name] = Object.entries(match.groups).find(([, text]) => text !== undefined)
    html += `${escape(code.slice(index, match.index))}<span class="${name}">${escape(match[0])}</span>`
    index = match.index + match[0].length
  }
  return html + escape(code.slice(index))
}
