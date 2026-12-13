"""Score for the form tester film: a quiet chord bed, a soft motor under every scan (the table turning),
a click on every button the operator presses and a low thud when the probe sets down.

    python run_sfx.py <repo>/tools/rigs/formtester-shared/score.py

Times from formtester-shared/film.js (SCRIPT, APPROACH, scan durations from model.js).
"""

import os

from sfx.score_kit import bed, chords, hz, motor, thud
from sfx.synth import click

TIMELINE = "../formtester-film/timeline.json"
OUT = os.path.join(os.environ.get("TEARDOWN_OUT", "teardown-out"), "formtester-score.wav")
TARGET_LUFS = -14.0
SEED = 23

CHORDS = chords("Cmaj9:C2 G2 B2 D3 E3/C1", "Am9:A1 E2 G2 B2 C3/A0", "Fmaj7:F2 C3 E3 A3/F1", "G6sus:G2 C3 D3 E3 A3/G1")
MOTIF = [(0.5, hz("E5")), (1.5, hz("G5")), (2.5, hz("D5"))]
APPROACH = 1.2
REV = 3.5
# (start, scan seconds) per measurement in the film script
SCANS = ((0.0, REV), (10.0, REV), (17.0, REV), (22.6, 3 * REV), (34.0, 6.0))
CLICKS = (3.2, 6.2, 6.8, 9.6, 10.0, 13.4, 16.6, 17.0, 22.6, 30.0, 30.4, 33.4, 34.0)


def score(mix, tl):
    dur = tl["duration"]
    left, right, low, drums = bed(dur, 88, CHORDS, MOTIF, motif_voice="epiano", kicks=(0,), snares=(), hats=8, swing=0.0, keys_vel=0.6, keys_lp=3200)
    mix.put_stereo(0, left, right, 0.11)
    mix.put(0, low, 0.11)
    mix.put(0, drums, 0.035)
    for t0, scan in SCANS:
        if t0 > 0:
            mix.put(t0 + APPROACH - 0.05, thud(110, 0.04, 0.3), 0.05)
        mix.put(t0 + APPROACH, motor(min(scan, dur - t0 - APPROACH - 0.2), 120, 900, 8), 0.012)
    for t in CLICKS:
        mix.put(t, click(2400, 0.025), 0.05)
