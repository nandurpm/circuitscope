#!/usr/bin/env python3
"""Estimate runtime from a real representative shot; never equate a tool check with capacity."""
import argparse, json, math, os

def estimate(seconds_per_frame, duration, fps=30, budget_seconds=300, overhead=1.35):
    if not all(math.isfinite(v) and v>0 for v in (seconds_per_frame,duration,fps,budget_seconds,overhead)):
        raise ValueError("positive finite measurements required")
    frames = math.ceil(duration*fps)
    estimated = frames*seconds_per_frame*overhead
    batch = math.floor(budget_seconds/(seconds_per_frame*overhead))
    return {"frames":frames,"estimated_seconds":round(estimated,2),
            "frames_per_batch":max(0,batch),"batches":math.ceil(frames/batch) if batch else None,
            "fits_one_command":estimated<=budget_seconds,"frame_fits":batch>=1,
            "cpu_count":os.cpu_count(),"status":"choose cheaper renderer if estimate is impractical; preserve resolution of final text"}

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--seconds-per-frame",type=float,required=True)
    p.add_argument("--duration",type=float,required=True)
    p.add_argument("--fps",type=float,default=30)
    p.add_argument("--budget-seconds",type=float,default=300)
    a=p.parse_args()
    print(json.dumps(estimate(a.seconds_per_frame,a.duration,a.fps,a.budget_seconds),indent=2))
