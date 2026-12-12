"""Optional: stellt die Person auf deinen Seitenfotos frei (fuer die Koerperreise).

Laeuft komplett lokal. Beim ersten Start laedt rembg einmalig ein
Freistellungs-Modell herunter, deine Fotos verlassen den Rechner nicht.

Einmalig installieren:
    pip install -r werkzeuge/freistellen-requirements.txt

Aufruf:
    python werkzeuge/seite_freistellen.py           # alle Wochen ohne Freisteller
    python werkzeuge/seite_freistellen.py --neu     # alle neu erzeugen

Aus side.jpg wird seite-freigestellt.png im selben Ordner. Das Original
bleibt unveraendert.
"""

from __future__ import annotations

import argparse
import sys

from tagebuch import MEINE_DATEN, finde_bild


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--neu", action="store_true", help="vorhandene Freisteller ueberschreiben")
    args = parser.parse_args()

    try:
        import numpy as np
        from PIL import Image, ImageOps
        from rembg import new_session, remove
        from scipy import ndimage
    except ImportError:
        print("Bitte zuerst installieren: pip install -r werkzeuge/freistellen-requirements.txt")
        return

    def nur_die_person(bild: Image.Image) -> Image.Image:
        # Groesste zusammenhaengende Flaeche behalten, Loecher fuellen, Kante leicht weich.
        rgba = np.asarray(bild.convert("RGBA")).copy()
        vordergrund = rgba[:, :, 3] >= 128
        teile, anzahl = ndimage.label(vordergrund)
        if anzahl == 0:
            raise ValueError("keine Person erkannt")
        groessen = np.bincount(teile.ravel())
        groessen[0] = 0
        person = ndimage.binary_fill_holes(ndimage.binary_closing(teile == groessen.argmax(), iterations=1))
        alpha = ndimage.gaussian_filter(person.astype(np.float32), sigma=0.65)
        rgba[:, :, 3] = np.clip(alpha * 255, 0, 255).astype(np.uint8)
        rgba[rgba[:, :, 3] == 0, :3] = 0
        return Image.fromarray(rgba, "RGBA")

    sitzung = new_session("u2net_human_seg")
    ordner = [MEINE_DATEN / "start"] + sorted((MEINE_DATEN / "wochen").glob("*"))
    for o in ordner:
        quelle = finde_bild(o, "side")
        ziel = o / "seite-freigestellt.png"
        if quelle is None or quelle.suffix == ".svg" or (ziel.exists() and not args.neu):
            continue
        with Image.open(quelle) as geoeffnet:
            bild = ImageOps.exif_transpose(geoeffnet).convert("RGBA")
        bild.thumbnail((1800, 1800), Image.Resampling.LANCZOS)
        freigestellt = nur_die_person(remove(bild, session=sitzung))
        rand = freigestellt.getchannel("A").getbbox()
        if rand:
            freigestellt = freigestellt.crop(rand)
        freigestellt.save(ziel, "PNG", optimize=True)
        print(f"{ziel.relative_to(MEINE_DATEN.parent)}")
    print("Fertig. Jetzt: python werkzeuge/buch_bauen.py")


if __name__ == "__main__":
    sys.exit(main())
