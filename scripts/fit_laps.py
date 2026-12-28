# Tours d'une séance, lus dans le fichier d'origine de la montre (zip contenant un .fit, ou .fit seul).
# Garmin a fermé la page « details » le 17 décembre 2026 : c'est la seule source qui reste.
# Écrit une liste JSON : [secondes, mètres, FC moyenne, FC max, D+ en mètres], comme data/laps.js.
#   - séance programmée sur la montre, ou bouton « tour » utilisé : les tours de la montre ;
#   - course libre (seulement des tours automatiques de 1 km) : découpée quand l'allure change de plus
#     de 15 % pendant 30 s, ou après 1 km, pour retrouver les accélérations.
# Aucune position GPS ni information personnelle n'est lue.
# Usage : python3 fit_laps.py seance.zip
import io, json, struct, sys, zipfile

SIZE = {0: 1, 1: 1, 2: 1, 3: 2, 4: 2, 5: 4, 6: 4, 7: 1, 8: 4, 9: 8, 10: 1, 11: 2, 12: 4, 13: 1, 14: 8, 15: 8, 16: 8}
CODE = {0: 'B', 1: 'b', 2: 'B', 3: 'h', 4: 'H', 5: 'i', 6: 'I', 8: 'f', 9: 'd', 10: 'B', 11: 'H', 12: 'I', 13: 'B', 14: 'q', 15: 'Q', 16: 'Q'}
NONE = {0: 0xFF, 1: 0x7F, 2: 0xFF, 3: 0x7FFF, 4: 0xFFFF, 5: 0x7FFFFFFF, 6: 0xFFFFFFFF, 10: 0, 11: 0, 12: 0, 14: 2**63 - 1, 15: 2**64 - 1, 16: 0}
RECORD, LAP, EVENT, STEP = 20, 19, 21, 27


def messages(b):
    """Rend (numéro du message, {numéro du champ: valeur}) pour les messages utiles."""
    pos = 0
    while pos + 12 <= len(b):  # plusieurs fichiers peuvent se suivre
        head = b[pos]
        size = struct.unpack_from('<I', b, pos + 4)[0]
        if b[pos + 8:pos + 12] != b'.FIT':
            raise ValueError('pas un fichier FIT')
        p, end, defs, last = pos + head, pos + head + size, {}, 0
        while p < end:
            h = b[p]; p += 1
            stamp = None
            if h & 0x80:  # en-tête compressé : 5 bits de temps
                local, off = (h >> 5) & 3, h & 0x1F
                stamp = (last & ~0x1F) + off + (0x20 if off < (last & 0x1F) else 0)
            elif h & 0x40:
                order = '>' if b[p + 1] else '<'
                num, n = struct.unpack_from(order + 'H', b, p + 2)[0], b[p + 4]
                p += 5
                fields = [(b[p + 3 * i], b[p + 3 * i + 1], b[p + 3 * i + 2] & 0x1F) for i in range(n)]
                p += 3 * n
                extra = 0
                if h & 0x20:
                    extra = sum(b[p + 1 + 3 * i + 1] for i in range(b[p]))
                    p += 1 + 3 * b[p]
                defs[h & 15] = (order, num, fields, extra)
                continue
            else:
                local = h & 15
            order, num, fields, extra = defs[local]
            out = {}
            for f, size_f, base in fields:
                if (num in (RECORD, LAP, EVENT) or f == 253) and base in CODE and size_f == SIZE[base]:
                    v = struct.unpack_from(order + CODE[base], b, p)[0]
                    if v == v and v != NONE.get(base):
                        out[f] = v
                p += size_f
            p += extra
            if stamp is not None:
                out[253] = stamp
            if 253 in out:
                last = out[253]
            if num in (RECORD, LAP, EVENT, STEP):
                yield num, out
        pos = end + 2


def read(raw):
    if raw[:2] == b'PK':
        z = zipfile.ZipFile(io.BytesIO(raw))
        raw = z.read(next(n for n in z.namelist() if n.lower().endswith('.fit')))
    t0 = stop = None
    paused, steps, rec, laps = 0, 0, [], []
    for num, m in messages(raw):
        if num == EVENT and m.get(0) == 0 and 253 in m:  # chronomètre : 0 départ, 1 et 4 arrêt
            if m.get(1) == 0:
                if t0 is None: t0 = m[253]
                if stop is not None: paused += m[253] - stop; stop = None
            elif m.get(1) in (1, 4) and stop is None:
                stop = m[253]
        elif num == RECORD and 5 in m and 253 in m:
            if t0 is None: t0 = m[253]
            alt = m.get(78, m.get(2))
            t = (stop if stop is not None else m[253]) - t0 - paused
            rec.append((t, m[5] / 100, m.get(3), None if alt is None else alt / 5 - 500))
        elif num == STEP:
            steps += 1
        elif num == LAP and m.get(8):
            laps.append([round(m[8] / 1000, 1), round(m.get(9, 0) / 100), m.get(15) or 0, m.get(16) or 0, m.get(21) or 0])
    manual = any(abs(l[1] - 1000) > 15 for l in laps[:-1])
    return laps if laps and (steps or manual) else cut(rec)


def cut(rec):
    """Course libre : reconstruit les tours à partir des mesures, sur une grille de 5 s."""
    BIN, AHEAD = 5, 6
    ts, ds, hs, es, h, e = [], [], [], [], 0, 0
    for t, d, hr, alt in rec:
        h, e = hr or h, e if alt is None else alt
        if ts and t <= ts[-1]:
            continue
        ts.append(t); ds.append(max(d, ds[-1] if ds else 0)); hs.append(h); es.append(e)
    nb = int(ts[-1] // BIN) if len(ts) >= 10 else 0
    if nb < 6:
        return []
    D, H, E, j = [], [], [], 0
    for k in range(nb + 1):
        t = k * BIN
        while j < len(ts) - 2 and ts[j + 1] < t:
            j += 1
        x = min(1, max(0, (t - ts[j]) / (ts[j + 1] - ts[j])))
        n = j + 1 if x == 1 else j
        D.append(ds[j] + (ds[j + 1] - ds[j]) * x); H.append(hs[n]); E.append(es[n])
    out = []

    def close(a, b):
        asc, prev = 0, E[a]
        for q in range(a + 1, b + 1):
            if (q - a) % 6 == 0 or q == b:
                asc += max(0, E[q] - prev); prev = E[q]
        out.append([(b - a) * BIN, round(D[b] - D[a]), round(sum(H[a + 1:b + 1]) / (b - a)), max(H[a + 1:b + 1]), round(asc)])

    speed = lambda a, b: (D[b] - D[a]) / ((b - a) * BIN) if b > a else 0
    start, k = 0, 1
    while k < nb:
        at, end = 0, min(nb, k + AHEAD)
        if D[k] - D[start] >= 1000:
            at = k
        elif (k - start) * BIN >= 30 and end - k >= 3:
            v, w = speed(start, k), speed(k, end)
            # Arrêt ou marche des deux côtés (moins de 1,2 m/s) : une seule récupération
            if not (v < 1.2 and w < 1.2) and abs(w - v) > 0.15 * max(v, 0.8):
                at = max(range(k, end), key=lambda q: abs(speed(q, min(nb, q + 2)) - speed(max(start, q - 2), q)))
        if at > start:
            close(start, at); start, k = at, at + 1
        else:
            k += 1
    close(start, nb)
    return out


if __name__ == '__main__':
    with open(sys.argv[1], 'rb') as f:
        json.dump(read(f.read()), sys.stdout, separators=(',', ':'))
