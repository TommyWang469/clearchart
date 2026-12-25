// ClearChart: takes common personal details out of pasted record text, on this device only.
// ponytail: pattern matching, not a guarantee. It misses unusual formats, so the page always
// shows the result for the reader to check before copying.
(function (root) {
  var MON = "(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\\.?";
  var DATE = "(?:\\d{1,4}[/.-]\\d{1,2}[/.-]\\d{1,4}|" + MON + " \\d{1,2}(?:st|nd|rd|th)?,? \\d{4}|\\d{1,2}[- ]" + MON +
    "[- ,]+\\d{2,4}|\\d{2,4} ?年 ?\\d{1,2} ?月 ?\\d{1,2} ?日?|\\d{8})";
  // words that start the next field or a clinical sentence, so they are never part of a name (any case)
  var STOP = "(?:" + ("DOB|D\\.O\\.B|Date|Birth|Born|Age|Sex|Gender|Visit|Chart|MRN|Member|ID|Phone|Tel|Cell|Email|Address|Insurance|Provider|Dentist|Doctor|Dr|" +
    "Tooth|Teeth|Exam|Notes?|Recommend(?:s|ed)?|Advised?|Advises|Discuss(?:ed)?|Will|Did|Placed?|Treat(?:ed|ment)?|Tx|Dx|Patient|Pt|Review(?:ed)?|States?|Stated|Said|Diagnos(?:ed|is)|" +
    "Refer(?:red|s)?|Perform(?:ed)?|Plan(?:ned)?|OD|OS|OU|CC|Hx|Reports?|Reported|Presents?|Presented|Has|Had|Is|Was|Not?|None|Denied|Denies|Complains?|Allerg(?:y|ies|ic)|Pain|Wears?|Tolerated|" +
    "Retinal|Tear|Cornea|Corneal|Lens|Vision|Myopia")
    .replace(/[A-Za-z]/g, function (c, k, all) { return all[k - 1] === "\\" ? c : "[" + c.toUpperCase() + c.toLowerCase() + "]"; }) + ")";
  var WORD = "(?!" + STOP + "(?![\\p{L}]))[A-Z][\\p{L}'’.-]*";
  var NAME = WORD + "(?:,? +" + WORD + "){0,3}";
  var HAN = "[\\u3400-\\u9fff·]{2,8}(?![\\u3400-\\u9fff])";
  var RULES = [
    [/(?<![\w.+-])[\w.+-]{1,64}@[\w-]+(?:\.[\w-]+)+/g, "[email removed]"],
    [/\b\d{3}-\d{2}-\d{4}\b/g, "[number removed]"],
    [/(?:\+?1[-. ])?(?:\(\d{3}\) ?|\b\d{3}[-. ])\d{3}[-. ]\d{4}\b/g, "[phone removed]"],
    [/(?:\+?86[- ]?)?\b1[3-9]\d[- ]?\d{4}[- ]?\d{4}\b/g, "[phone removed]"],
    [new RegExp("(\\b(?:DOB|D\\.O\\.B\\.?|date of birth|birth ?date|born(?: on)?)|出生日期|生日)\\s*[:：#]?\\s*" + DATE, "gi"), "$1: [removed]"],
    [/(\baddress|地址)[ \t]*[:：][ \t]*[^\n;|。]+/gi, "$1: [removed]"],
    // a record or plan number: the label, then a token with a digit in it
    [/\b(MRN|(?:chart|member|subscriber|policy|group|account|acct|patient|insurance|medical record|claim|license|lic|NPI)(?: (?:id|no\.?|number|num))?)[ \t]*(?:#[ \t]*[:：]?|[:：][ \t]*#?|(?=[A-Z]*\d{4}))[ \t]*(?=[\w-]*\d{3})[A-Z0-9][\w-]*/gi, "$1: [removed]"],
    [/(病历号|病历编号|保险号|会员号|身份证(?:号码?)?|电话|手机|证件号)[ \t]*[:：]?[ \t]*[\dA-Za-z][\w -]{3,}/g, "$1：[removed]"],
    [new RegExp("\\b((?:[Pp]atient|PATIENT|[Pp]t|PT|[Ff]ull|[Ff]irst|[Ll]ast|[Mm]iddle|[Pp]arent|[Gg]uardian|[Gg]uarantor|GUARANTOR|[Ss]ubscriber|[Rr]esponsible [Pp]arty)(?:'s)?(?: [Nn]ame| NAME)?|[Nn]ame|NAME)[ \\t]*[:：][ \\t]*" + NAME, "gu"), "$1: [removed]"],
    [new RegExp("((?:患者|病人|家长|监护人|医生|牙医)?姓名|患者|病人|家长|监护人)[ \\t]*[:：][ \\t]*(?!否认|主诉|自述|无|有|诉|既往)" + HAN, "g"), "$1：[removed]"],
    [new RegExp("\\b(Dr\\.?|DR\\.|Doctor) +" + WORD + "(?: +" + WORD + ")?", "gu"), "$1 [name removed]"],
    [new RegExp("\\b" + WORD + "(?: +[A-Z]\\.)?(?: +" + WORD + "),? +(DDS|DMD|MD|RDH|RDA)\\b", "gu"), "[name removed], $1"],
    [new RegExp("\\b" + WORD + "(?: +[A-Z]\\.)?(?: +" + WORD + "), +(OD)\\b", "gu"), "[name removed], $1"],
    [/\b\d{1,6} +(?:[A-Z0-9][\w.'-]* +){1,4}(?:Street|St|Avenue|Ave|Boulevard|Blvd|Road|Rd|Lane|Ln|Drive|Dr|Court|Ct|Circle|Cir|Place|Pl|Way|Terrace|Ter|Parkway|Pkwy|STREET|ST|AVENUE|AVE|BOULEVARD|BLVD|ROAD|RD|LANE|LN|DRIVE|DR|COURT|CT|CIRCLE|CIR|PLACE|PL|WAY|TERRACE|PKWY)\b\.?(?:,? *(?:Apt|APT|Unit|UNIT|Suite|SUITE|Ste|STE|#) *[\w-]+)?(?=[ \t]*(?:,|\n|$|[A-Z][A-Za-z]+,))/g, "[address removed]"],
    [/(?:\b[A-Z][A-Za-z]+(?: [A-Z][A-Za-z]+)?, *)?\bCA +\d{5}(?:-\d{4})?\b/g, "[address removed]"],
    // long numbers, but not gum readings (323323434) or visit dates (20260421)
    [/\b(?!(?:[1-6]{3}){3,}\b)(?!20[0-4]\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\b)\d{7,}\b/g, "[number removed]"]
  ];

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  // names: what the reader typed, separated by commas
  function clean(text, names) {
    var n = 0, out = String(text || "");
    function sub(re, to) {
      out = out.replace(re, function () {
        n++;
        var g = arguments;
        return to.replace(/\$(\d)/g, function (_, i) { return g[+i] || ""; });
      });
    }
    String(names || "").split(/[,，、;\n]/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 1; })
      .forEach(function (name) {
        if (/[\u3400-\u9fff]/.test(name)) return sub(new RegExp(esc(name), "g"), "[name removed]");
        var edge = function (s, f) { return new RegExp("(?<![\\p{L}\\p{N}])" + esc(s) + "(?![\\p{L}\\p{N}])", f); };
        var parts = name.split(/\s+/);
        sub(edge(name, "giu"), "[name removed]");
        if (parts.length > 1) sub(new RegExp("(?<![\\p{L}\\p{N}])" + esc(parts[parts.length - 1]) + ", *" + esc(parts[0]) + "(?![\\p{L}\\p{N}])", "giu"), "[name removed]");
        // single parts keep their case, and two-letter parts are never matched in capitals:
        // "An" must not eat "an", and "Do" must not eat DO (a tooth surface)
        parts.filter(function (p) { return p.length > 1; }).forEach(function (p) {
          var cap = p[0].toUpperCase() + p.slice(1);
          if (cap !== cap.toUpperCase() || p.length > 2) sub(edge(cap, "gu"), "[name removed]");
          if (p.length > 2 && cap !== p.toUpperCase()) sub(edge(p.toUpperCase(), "gu"), "[name removed]");
        });
      });
    RULES.forEach(function (r) { sub(r[0], r[1]); });
    return { text: out, removed: n };
  }

  if (typeof module !== "undefined") module.exports = { clean: clean };
  else root.ClearClean = clean;
})(this);
