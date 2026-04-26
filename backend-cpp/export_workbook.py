from pathlib import Path
import sys
import os

import pandas as pd


BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
OUTPUT_FILE = DATA_DIR / "tuition-workbook.xlsx"
FALLBACK_FILE = DATA_DIR / "tuition-workbook-latest.xlsx"
TEMP_FILE = DATA_DIR / "tuition-workbook.tmp.xlsx"

FILES = {
    "Batches": DATA_DIR / "batches.csv",
    "Students": DATA_DIR / "students.csv",
    "Homework": DATA_DIR / "homework.csv",
    "Topics": DATA_DIR / "topics.csv",
    "Tests": DATA_DIR / "tests.csv",
    "Attendance": DATA_DIR / "attendance.csv",
}


def main() -> int:
    if not DATA_DIR.exists():
        DATA_DIR.mkdir(parents=True, exist_ok=True)

    with pd.ExcelWriter(TEMP_FILE, engine="openpyxl") as writer:
        for sheet_name, csv_path in FILES.items():
            if csv_path.exists():
                frame = pd.read_csv(csv_path)
            else:
                frame = pd.DataFrame()
            frame.to_excel(writer, sheet_name=sheet_name, index=False)

    try:
        os.replace(TEMP_FILE, OUTPUT_FILE)
    except PermissionError:
        os.replace(TEMP_FILE, FALLBACK_FILE)
    except OSError:
        os.replace(TEMP_FILE, FALLBACK_FILE)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
