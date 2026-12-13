// Deutsche Beschriftung der Bedienelemente des Machine-Kits (Mastara Prüfstände).
const map = { 'Pause': 'Pause', 'Play': 'Weiter', 'Explode': 'Zerlegen', 'Cut away': 'Aufschneiden', 'X-ray': 'Röntgen', 'Slow': 'Zeitlupe', 'Labels': 'Beschriftung', 'How it is computed': 'So wird gerechnet', 'Reset': 'Zurücksetzen', 'Building · ': 'Aufbau · ' }
const fix = (root) => {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.nodeValue
    if (map[t.trim()] && t.trim() !== map[t.trim()]) n.nodeValue = t.replace(t.trim(), map[t.trim()])
    else if (/^of [\d,.]+ parts$/.test(t)) n.nodeValue = t.replace('of', 'von').replace('parts', 'Teilen')
    else if (/ triangles · \d+ materials$/.test(t)) n.nodeValue = t.replace('triangles', 'Dreiecke').replace('materials', 'Werkstoffe')
  }
}
new MutationObserver(() => { const ui = document.querySelector('.lab-ui'); if (ui) fix(ui) }).observe(document.documentElement, { subtree: true, childList: true, characterData: true })
