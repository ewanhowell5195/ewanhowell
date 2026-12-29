export function compileJSON(object) {
  function newLine(tabs) {
    let s = "\n"
    for(let i = 0; i < tabs; i++) s += "\t"
    return s
  }
  const escape = str => str.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n|\r\n/g, "\\n").replace(/\t/g, "\\t")
  function handleVar(o, tabs) {
    let out = ""
    if (typeof o === "string") out += '"' + escape(o) + '"'
    else if (typeof o === "boolean") out += (o ? "true" : "false")
    else if (o === null || o === Infinity || o === -Infinity) out += "null"
    else if (typeof o === "number") {
      o = (Math.round(o * 100000) / 100000).toString()
      out += o
    } else if (o instanceof Array) {
      let has_content = false
      let has_objects = !!o.find(item => typeof item === "object")
      out += "["
      for (let i = 0; i < o.length; i++) {
        let compiled = handleVar(o[i], tabs+1)
        if (compiled) {
          if (has_content) out += ',' + (has_objects ? "" : " ")
          if (has_objects) out += newLine(tabs)
          out += compiled
          has_content = true
        }
      }
      if (has_objects) out += newLine(tabs-1)
      out += "]"
    } else if (typeof o === "object") {
      let breaks = o.constructor.name !== 'oneLiner'
      let has_content = false
      out += "{"
      for (const key in o) {
        if (o.hasOwnProperty(key)) {
          let compiled = handleVar(o[key], tabs+1)
          if (compiled) {
            if (has_content) {out += "," + (breaks ? "" : " ")}
            if (breaks) {out += newLine(tabs)}
            out += '"' + escape(key) + '":' + " "
            out += compiled
            has_content = true
          }
        }
      }
      if (breaks && has_content) out += newLine(tabs - 1)
      out += "}"
    }
    return out
  }
  return handleVar(object, 1)
}
