# Tuition Manager — C++ Backend

## OOP Concepts Demonstrated

| Concept | Where in the code |
|---|---|
| **Abstraction** | `Entity` — abstract base class with pure virtual `getSummary()` and `toJson()`. No one can create an Entity directly. `BatchAssignable` — pure virtual interface class |
| **Encapsulation** | All fields in every class are `private`. Access only via getters/setters. Grade logic is inside `TestResult::calculateGrade()` |
| **Inheritance** | `Batch`, `Student`, `Homework`, `Topic`, `TestResult` all extend `Entity` |
| **Polymorphism** | Every class overrides `getSummary()` and `toJson()` differently. `Homework` and `Topic` both implement `BatchAssignable` and can be treated as the same type |
| **Templates** | `Repository<T>` is a generic in-memory store — C++ equivalent of Java Generics |

---

## How to Run

### Step 1 — Install MinGW (C++ compiler for Windows)
1. Go to: https://winlibs.com
2. Under **"Release versions"** download the latest **Win64 — UCRT** zip (without LLVM)
3. Extract it — you'll get a `mingw64` folder
4. Move it to `C:\mingw64`
5. Add `C:\mingw64\bin` to your system PATH:
   - Search "Environment Variables" in Windows
   - System Variables → Path → Edit → New → `C:\mingw64\bin`
   - Click OK everywhere
6. Open a new terminal and test: `g++ --version`

### Step 2 — Build and Run
Double-click `build.bat` OR run in terminal:
```
cd backend-cpp
build.bat
```

You'll see:
```
🎓 Tuition Manager - C++ Backend
✅ Seed data loaded.
🚀 Running on port 8080
```

### Step 3 — Run the Frontend
In a second terminal:
```
cd frontend
npm start
```

Open http://localhost:3000 — the app will be fully connected!

---

## Data Storage

All backend data is now saved automatically as CSV files in `backend-cpp/data/`.
You can open these files in Excel or Google Sheets to view them like spreadsheets.
Each table has its own sheet-style file, such as `students.csv`, `batches.csv`, `tests.csv`, and `attendance.csv`.
The backend also generates `backend-cpp/data/tuition-workbook.xlsx` with separate tabs for each data table.
If that file is open in Excel or locked by the editor, the latest refreshed copy is also written to `backend-cpp/data/tuition-workbook-latest.xlsx`.

---

## Project Structure
```
tuition-project/
├── backend-cpp/
│   ├── src/
│   │   └── main.cpp     ← All C++ OOP code (single file, easy to read)
│   ├── build.bat        ← Build + run script for Windows
│   └── README.md
└── frontend/            ← React frontend (unchanged)
```
