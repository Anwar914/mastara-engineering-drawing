# Prüfstände (3D)

Vier Messplätze für `dist/pruefen.html`, Abschnitt „Prüfstände in 3D“.

| Seite | Werkzeug | Quelle |
|---|---|---|
| `dist/rigs/formmessgeraet.html` + `.mp4` | teardown-Skill (zerlegbares 3D-Modell, 60-fps-Film mit Ton) | `tools/rigs/formtester-*` |
| `dist/rigs/kmg.html` + `.mp4` | machine-Skill | die HTML-Datei selbst (zweiter Skriptblock) |
| `dist/rigs/sinuslineal.html` + `.mp4` | machine-Skill | die HTML-Datei selbst |
| `dist/rigs/messplatte.html` + `.mp4` | machine-Skill | die HTML-Datei selbst |

Formmessgerät neu bauen (teardown-Skill installiert unter `~/.claude/skills/teardown`):

```
TEARDOWN_OUT=tools/rigs/out node ~/.claude/skills/teardown/sims/build.mjs ./tools/rigs/formtester-live ./tools/rigs/formtester-film
cp tools/rigs/out/dist/formtester-live.html dist/rigs/formmessgeraet.html
```

Die machine-Seiten laden three.js 0.170 von jsDelivr; `rig-de.js` übersetzt die Bedienelemente des Kits ins Deutsche.
