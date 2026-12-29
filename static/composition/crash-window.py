"""Local crash experiment. Python 3.9+, standard library. Run without -O."""
import os
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile


def child(role):
    return [sys.executable, str(Path(__file__).resolve()), role]


def append():
    with open("destination", "ab") as out:
        out.write(b"question-7\n")
        out.flush()
        os.fsync(out.fileno())


def run(cut):
    with sqlite3.connect("owner.db") as db:
        db.execute("create table if not exists work (id integer primary key, state text)")
        db.execute("insert or ignore into work values (7, 'queued')")
    with db:
        won = db.execute("update work set state='possible' where id=7 and state='queued'").rowcount
    if not won and cut != "blind":
        return
    if cut == "before":
        os._exit(71)
    subprocess.run(child("append"), check=True)
    if cut == "after":
        os._exit(71)
    with db:
        db.execute("update work set state='received' where id=7")


def trial(cut, restart):
    with tempfile.TemporaryDirectory() as folder:
        def state():
            with sqlite3.connect(Path(folder, "owner.db")) as db:
                return db.execute("select state from work where id=7").fetchone()[0]

        def writes():
            dest = Path(folder, "destination")
            return len(dest.read_bytes().splitlines()) if dest.exists() else 0

        status = subprocess.run(child(cut), cwd=folder).returncode
        assert status == (0 if cut == "normal" else 71)
        before = state(), writes()
        subprocess.run(child(restart), cwd=folder, check=True)
        after = state(), writes()
        print(cut, restart, before, "->", after)
        assert before == ("received" if cut == "normal" else "possible", int(cut != "before"))
        assert after == (("received", 2) if restart == "blind" else before)


if __name__ == "__main__":
    if len(sys.argv) == 1:
        for point in ("normal", "before", "after"):
            trial(point, "recover")
        trial("after", "blind")
    elif sys.argv[1] == "append":
        append()
    elif sys.argv[1] in ("normal", "before", "after", "recover", "blind"):
        run(sys.argv[1])
