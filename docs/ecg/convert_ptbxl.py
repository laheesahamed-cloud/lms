"""Convert chosen PTB-XL records (WFDB, 500 Hz) to the app's compact ECG1 binary.

PTB-XL, PhysioNet, CC BY 4.0. Display filtering: 0.67 Hz zero-phase high-pass
(AHA-accepted for linear-phase filters), 50 Hz notch, 100 Hz low-pass; then
250 Hz. Paced records keep 500 Hz and skip the low-pass so spikes stay.

ECG1 layout (little-endian): b"ECG1", u16 fs, u16 leads(12), u32 samples,
u16 microvolts per unit, then int16 samples lead by lead (I II III aVR aVL aVF V1..V6).

usage: python3 -I convert_ptbxl.py <rec_dir> <out_dir>
"""
import os, struct, sys
import numpy as np
from scipy.signal import butter, filtfilt, iirnotch

CHOSEN = {317: 0, 12: 0, 698: 0, 8215: 0, 23: 0, 2051: 0, 628: 0, 3496: 0, 14009: 0, 959: 0, 10109: 0,
          621: 0, 286: 0, 41: 0, 7419: 0, 2145: 0, 1641: 1, 3425: 0, 2417: 0, 532: 0, 11944: 0}
UV = 5

def load(path):
    hdr = open(path + '.hea').read().split('\n')
    n = int(hdr[0].split()[1])
    gains = [float(l.split()[2].split('(')[0].split('/')[0]) for l in hdr[1:n + 1]]
    base = [int(l.split()[4]) for l in hdr[1:n + 1]]
    raw = np.fromfile(path + '.dat', dtype='<i2').reshape(-1, n)
    return (raw - np.array(base)) / np.array(gains)

def convert(x, paced):
    fs = 500
    b, a = butter(2, 0.67 / (fs / 2), 'high'); x = filtfilt(b, a, x, axis=0)
    b, a = iirnotch(50, 30, fs); x = filtfilt(b, a, x, axis=0)
    if paced:
        return fs, x
    b, a = butter(4, 100 / (fs / 2), 'low'); x = filtfilt(b, a, x, axis=0)
    return 250, x[::2]

def main(src, dst):
    os.makedirs(dst, exist_ok=True)
    for rid, paced in CHOSEN.items():
        fs, x = convert(load(os.path.join(src, f'{rid:05d}_hr')), paced)
        q = np.clip(np.round(x * 1000 / UV), -32768, 32767).astype('<i2')
        blob = b'ECG1' + struct.pack('<HHIH', fs, 12, q.shape[0], UV) + q.T.tobytes()
        open(os.path.join(dst, f'real-{rid:05d}.ecg'), 'wb').write(blob)
        print(rid, fs, q.shape, len(blob))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
