"""Run with python scripts/test_sound_bank.py [private-pack.zip]."""
import hashlib
import sys
import numpy as np
import build_sfx as fx


def check(pack=None):
    cues = fx.library(pack)
    assert len(cues) == 233
    assert len(fx.SOUNDS) == 17
    assert sum(k.startswith("bank_") for k in cues) == (216 if pack else 60)
    hashes = set()
    for key, render in cues.items():
        samples = render(seed=123)
        assert samples.ndim == 1 and np.isfinite(samples).all() and np.max(abs(samples)) > 0, key
        hashes.add(hashlib.sha256(samples.tobytes()).digest())
    print(len(cues), "working cues,", len(hashes), "distinct waveforms")
    assert len(hashes) == len(cues)


if __name__ == "__main__":
    check()
    if len(sys.argv) > 1:
        check(sys.argv[1])
