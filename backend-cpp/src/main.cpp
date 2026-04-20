/*
 * Tuition Manager - C++ Backend
 * Demonstrates all OOP concepts:
 *   - Abstraction    : Abstract base class Entity
 *   - Encapsulation  : Private fields, public methods
 *   - Inheritance    : Student, Batch, Homework, etc. extend Entity
 *   - Polymorphism   : getSummary() overridden in every class
 *   - Interfaces     : BatchAssignable pure virtual class
 */

#include <iostream>
#include <string>
#include <vector>
#include <map>
#include <algorithm>
#include <sstream>
#include <fstream>
#include <ctime>

#ifdef _WIN32
    #include <winsock2.h>
    #include <ws2tcpip.h>
    #pragma comment(lib, "ws2_32.lib")
    #define CLOSESOCKET closesocket
#else
    #include <sys/socket.h>
    #include <netinet/in.h>
    #include <unistd.h>
    #define CLOSESOCKET close
    #define SOCKET int
    #define INVALID_SOCKET -1
    #define SOCKET_ERROR -1
#endif

// ─── JSON helpers ────────────────────────────────────────────────
std::string jsonStr(const std::string& s) {
    std::string r = "\"";
    for (char c : s) {
        if (c == '"') r += "\\\"";
        else if (c == '\\') r += "\\\\";
        else if (c == '\n') r += "\\n";
        else r += c;
    }
    return r + "\"";
}
std::string jsonBool(bool b) { return b ? "true" : "false"; }
std::string jsonInt(int n) { return std::to_string(n); }

std::string getToday() {
    time_t t = time(nullptr);
    char buf[20];
    strftime(buf, sizeof(buf), "%Y-%m-%d", localtime(&t));
    return std::string(buf);
}

// ════════════════════════════════════════════════════════════════
// OOP: ABSTRACTION — Abstract base class
// No one can create an Entity directly.
// Every subclass MUST implement getSummary().
// ════════════════════════════════════════════════════════════════
class Entity {
protected:
    int id;
    std::string createdAt;

public:
    Entity() : id(0), createdAt(getToday()) {}
    virtual ~Entity() {}

    // OOP: ENCAPSULATION — getters/setters for private-like data
    int getId() const { return id; }
    void setId(int i) { id = i; }
    std::string getCreatedAt() const { return createdAt; }

    // OOP: ABSTRACTION — pure virtual = must be overridden
    virtual std::string getSummary() const = 0;

    // OOP: ABSTRACTION — every entity must be serializable to JSON
    virtual std::string toJson() const = 0;
};

// ════════════════════════════════════════════════════════════════
// OOP: INTERFACE (pure virtual class) — BatchAssignable
// Any class implementing this MUST provide these methods.
// ════════════════════════════════════════════════════════════════
class BatchAssignable {
public:
    virtual ~BatchAssignable() {}
    virtual std::vector<std::string> getBatchNames() const = 0;
    virtual void setBatchNames(const std::vector<std::string>& names) = 0;
    virtual bool isAssignedToBatch(const std::string& batchName) const = 0;
    virtual std::string getSubject() const = 0;
};

// ════════════════════════════════════════════════════════════════
// OOP: INHERITANCE — Batch extends Entity
// OOP: ENCAPSULATION — all fields private
// ════════════════════════════════════════════════════════════════
class Batch : public Entity {
private:
    std::string name;
    int studentCount; // updated externally

public:
    Batch() : studentCount(0) {}
    Batch(int id, const std::string& name) : studentCount(0) {
        this->id = id;
        this->name = name;
    }

    // OOP: ENCAPSULATION
    std::string getName() const { return name; }
    void setName(const std::string& n) { name = n; }
    int getStudentCount() const { return studentCount; }
    void setStudentCount(int c) { studentCount = c; }

    // OOP: POLYMORPHISM — overrides Entity::getSummary()
    std::string getSummary() const override {
        return "Batch " + name + " (" + std::to_string(studentCount) + " students)";
    }

    std::string toJson() const override {
        return "{\"id\":" + jsonInt(id) +
               ",\"name\":" + jsonStr(name) +
               ",\"studentCount\":" + jsonInt(studentCount) + "}";
    }
};

// ════════════════════════════════════════════════════════════════
// OOP: INHERITANCE — Student extends Entity
// ════════════════════════════════════════════════════════════════
class Student : public Entity {
private:
    std::string name;
    std::string phone;
    std::string photoUrl;
    bool feesPaid;
    bool verified;
    std::string batchName;
    int batchId;

public:
    Student() : feesPaid(false), verified(false), batchId(0) {}
    Student(int id, const std::string& name, const std::string& phone,
            const std::string& batchName, int batchId)
        : feesPaid(false), verified(false), batchId(batchId) {
        this->id = id;
        this->name = name;
        this->phone = phone;
        this->batchName = batchName;
    }

    // OOP: ENCAPSULATION
    std::string getName() const { return name; }
    void setName(const std::string& n) { name = n; }
    std::string getPhone() const { return phone; }
    void setPhone(const std::string& p) { phone = p; }
    std::string getPhotoUrl() const { return photoUrl; }
    void setPhotoUrl(const std::string& u) { photoUrl = u; }
    bool isFeesPaid() const { return feesPaid; }
    void setFeesPaid(bool f) { feesPaid = f; }
    bool isVerified() const { return verified; }
    void setVerified(bool v) { verified = v; }
    std::string getBatchName() const { return batchName; }
    void setBatchName(const std::string& b) { batchName = b; }
    int getBatchId() const { return batchId; }
    void setBatchId(int b) { batchId = b; }

    // OOP: ENCAPSULATION — business logic inside the class
    bool isFullyEnrolled() const { return verified && feesPaid; }

    // OOP: POLYMORPHISM
    std::string getSummary() const override {
        return name + " | Batch: " + batchName + " | Verified: " + (verified ? "Yes" : "No");
    }

    std::string toJson() const override {
        return "{\"id\":" + jsonInt(id) +
               ",\"name\":" + jsonStr(name) +
               ",\"phone\":" + jsonStr(phone) +
               ",\"photoUrl\":" + jsonStr(photoUrl) +
               ",\"feesPaid\":" + jsonBool(feesPaid) +
               ",\"verified\":" + jsonBool(verified) +
               ",\"batch\":{\"id\":" + jsonInt(batchId) + ",\"name\":" + jsonStr(batchName) + "}}";
    }
};

// ════════════════════════════════════════════════════════════════
// OOP: INHERITANCE + INTERFACE IMPLEMENTATION
// Homework extends Entity AND implements BatchAssignable
// ════════════════════════════════════════════════════════════════
class Homework : public Entity, public BatchAssignable {
private:
    std::string subject;
    std::string question;
    std::string date;
    std::vector<std::string> batchNames;

public:
    Homework() {}
    Homework(int id, const std::string& subject, const std::string& question,
             const std::string& date, const std::vector<std::string>& batches) {
        this->id = id;
        this->subject = subject;
        this->question = question;
        this->date = date;
        this->batchNames = batches;
    }

    // OOP: INTERFACE IMPLEMENTATION
    std::string getSubject() const override { return subject; }
    void setSubject(const std::string& s) { subject = s; }
    std::string getQuestion() const { return question; }
    void setQuestion(const std::string& q) { question = q; }
    std::string getDate() const { return date; }
    void setDate(const std::string& d) { date = d; }
    std::vector<std::string> getBatchNames() const override { return batchNames; }
    void setBatchNames(const std::vector<std::string>& names) override { batchNames = names; }

    bool isAssignedToBatch(const std::string& batchName) const override {
        return std::find(batchNames.begin(), batchNames.end(), batchName) != batchNames.end();
    }

    // OOP: POLYMORPHISM
    std::string getSummary() const override {
        return subject + " homework on " + date;
    }

    std::string toJson() const override {
        std::string batches = "[";
        for (size_t i = 0; i < batchNames.size(); i++) {
            if (i > 0) batches += ",";
            batches += jsonStr(batchNames[i]);
        }
        batches += "]";
        return "{\"id\":" + jsonInt(id) +
               ",\"subject\":" + jsonStr(subject) +
               ",\"question\":" + jsonStr(question) +
               ",\"date\":" + jsonStr(date) +
               ",\"batchNames\":" + batches + "}";
    }
};

// ════════════════════════════════════════════════════════════════
// OOP: INHERITANCE + INTERFACE — Topic (same pattern as Homework)
// ════════════════════════════════════════════════════════════════
class Topic : public Entity, public BatchAssignable {
private:
    std::string subject;
    std::string topicName;
    std::string notes;
    std::string date;
    std::vector<std::string> batchNames;

public:
    Topic() {}
    Topic(int id, const std::string& subject, const std::string& topicName,
          const std::string& notes, const std::string& date,
          const std::vector<std::string>& batches) {
        this->id = id;
        this->subject = subject;
        this->topicName = topicName;
        this->notes = notes;
        this->date = date;
        this->batchNames = batches;
    }

    std::string getSubject() const override { return subject; }
    void setSubject(const std::string& s) { subject = s; }
    std::string getTopicName() const { return topicName; }
    void setTopicName(const std::string& t) { topicName = t; }
    std::string getNotes() const { return notes; }
    void setNotes(const std::string& n) { notes = n; }
    std::string getDate() const { return date; }
    void setDate(const std::string& d) { date = d; }
    std::vector<std::string> getBatchNames() const override { return batchNames; }
    void setBatchNames(const std::vector<std::string>& names) override { batchNames = names; }

    bool isAssignedToBatch(const std::string& batchName) const override {
        return std::find(batchNames.begin(), batchNames.end(), batchName) != batchNames.end();
    }

    std::string getSummary() const override {
        return subject + ": " + topicName + " on " + date;
    }

    std::string toJson() const override {
        std::string batches = "[";
        for (size_t i = 0; i < batchNames.size(); i++) {
            if (i > 0) batches += ",";
            batches += jsonStr(batchNames[i]);
        }
        batches += "]";
        return "{\"id\":" + jsonInt(id) +
               ",\"subject\":" + jsonStr(subject) +
               ",\"topicName\":" + jsonStr(topicName) +
               ",\"notes\":" + jsonStr(notes) +
               ",\"date\":" + jsonStr(date) +
               ",\"batchNames\":" + batches + "}";
    }
};

// ════════════════════════════════════════════════════════════════
// OOP: INHERITANCE — TestResult extends Entity
// Encapsulates grade calculation logic
// ════════════════════════════════════════════════════════════════
class TestResult : public Entity {
private:
    std::string subject;
    std::string date;
    int totalMarks;
    std::string batchName;
    std::map<int, int> marks; // studentId -> marks

public:
    TestResult() : totalMarks(0) {}
    TestResult(int id, const std::string& subject, const std::string& date,
               int totalMarks, const std::string& batchName) : totalMarks(totalMarks) {
        this->id = id;
        this->subject = subject;
        this->date = date;
        this->batchName = batchName;
    }

    std::string getSubject() const { return subject; }
    void setSubject(const std::string& s) { subject = s; }
    std::string getDate() const { return date; }
    void setDate(const std::string& d) { date = d; }
    int getTotalMarks() const { return totalMarks; }
    void setTotalMarks(int t) { totalMarks = t; }
    std::string getBatchName() const { return batchName; }
    void setBatchName(const std::string& b) { batchName = b; }
    std::map<int, int>& getMarks() { return marks; }

    // OOP: ENCAPSULATION — grade logic lives inside the class
    std::string calculateGrade(int studentId) const {
        auto it = marks.find(studentId);
        if (it == marks.end()) return "N/A";
        double pct = (it->second * 100.0) / totalMarks;
        if (pct >= 90) return "A+";
        if (pct >= 75) return "A";
        if (pct >= 60) return "B";
        if (pct >= 45) return "C";
        if (pct >= 33) return "D";
        return "F";
    }

    void addMark(int studentId, int mark) {
        if (mark >= 0 && mark <= totalMarks)
            marks[studentId] = mark;
    }

    std::string getSummary() const override {
        return subject + " test for Batch " + batchName + " (/" + std::to_string(totalMarks) + ")";
    }

    std::string toJson() const override {
        std::string marksJson = "{";
        bool first = true;
        for (auto& kv : marks) {
            if (!first) marksJson += ",";
            marksJson += "\"" + std::to_string(kv.first) + "\":" + std::to_string(kv.second);
            first = false;
        }
        marksJson += "}";
        return "{\"id\":" + jsonInt(id) +
               ",\"subject\":" + jsonStr(subject) +
               ",\"date\":" + jsonStr(date) +
               ",\"totalMarks\":" + jsonInt(totalMarks) +
               ",\"batchName\":" + jsonStr(batchName) +
               ",\"marks\":" + marksJson + "}";
    }
};

// ════════════════════════════════════════════════════════════════
// OOP: INHERITANCE — Attendance extends Entity
// ════════════════════════════════════════════════════════════════
class Attendance : public Entity {
private:
    std::string date;
    std::string topicTaught;
    std::string batchName;
    std::map<int, bool> records; // studentId -> isPresent

public:
    Attendance() {}
    Attendance(int id, const std::string& date, const std::string& topicTaught, const std::string& batchName) {
        this->id = id;
        this->date = date;
        this->topicTaught = topicTaught;
        this->batchName = batchName;
    }

    std::string getDate() const { return date; }
    void setDate(const std::string& d) { date = d; }
    std::string getTopicTaught() const { return topicTaught; }
    void setTopicTaught(const std::string& t) { topicTaught = t; }
    std::string getBatchName() const { return batchName; }
    void setBatchName(const std::string& b) { batchName = b; }
    std::map<int, bool>& getRecords() { return records; }

    void setPresence(int studentId, bool isPresent) {
        records[studentId] = isPresent;
    }

    std::string getSummary() const override {
        return "Attendance for " + batchName + " on " + date + " - " + topicTaught;
    }

    std::string toJson() const override {
        std::string recordsJson = "{";
        bool first = true;
        for (auto& kv : records) {
            if (!first) recordsJson += ",";
            recordsJson += "\"" + std::to_string(kv.first) + "\":" + jsonBool(kv.second);
            first = false;
        }
        recordsJson += "}";
        return "{\"id\":" + jsonInt(id) +
               ",\"date\":" + jsonStr(date) +
               ",\"topicTaught\":" + jsonStr(topicTaught) +
               ",\"batchName\":" + jsonStr(batchName) +
               ",\"records\":" + recordsJson + "}";
    }
};

// ════════════════════════════════════════════════════════════════
// OOP: TEMPLATE CLASS — Repository<T>
// Generic in-memory storage for any Entity type.
// Demonstrates C++ templates (equivalent to Java Generics).
// ════════════════════════════════════════════════════════════════
template<typename T>
class Repository {
private:
    std::vector<T> items;
    int nextId;

public:
    Repository() : nextId(1) {}

    T& save(T item) {
        item.setId(nextId++);
        items.push_back(item);
        return items.back();
    }

    std::vector<T>& findAll() { return items; }

    T* findById(int id) {
        for (auto& item : items) {
            if (item.getId() == id) return &item;
        }
        return nullptr;
    }

    bool deleteById(int id) {
        auto it = std::remove_if(items.begin(), items.end(),
            [id](const T& item) { return item.getId() == id; });
        if (it != items.end()) { items.erase(it, items.end()); return true; }
        return false;
    }

    int getNextId() const { return nextId; }
};

// ════════════════════════════════════════════════════════════════
// DATA STORE — holds all repositories
// ════════════════════════════════════════════════════════════════
struct DataStore {
    Repository<Batch> batches;
    Repository<Student> students;
    Repository<Homework> homework;
    Repository<Topic> topics;
    Repository<TestResult> tests;
    Repository<Attendance> attendance;

    void seed() {
        // Seed batches
        batches.save(Batch(0, "8.1"));
        batches.save(Batch(0, "9.1"));
        batches.save(Batch(0, "9.2"));
        batches.save(Batch(0, "10.1"));

        // Seed students
        Student priya(0, "Priya Sharma", "9876543210", "9.1", 2);
        priya.setVerified(true); priya.setFeesPaid(false);
        students.save(priya);

        Student rahul(0, "Rahul Mehta", "9812345678", "10.1", 4);
        rahul.setVerified(true); rahul.setFeesPaid(true);
        students.save(rahul);

        Student ananya(0, "Ananya Singh", "9098765432", "9.2", 3);
        ananya.setVerified(true); ananya.setFeesPaid(false);
        students.save(ananya);

        // Seed homework
        homework.save(Homework(0, "Mathematics",
            "Solve: x^2 + 5x + 6 = 0 using factorization.",
            getToday(), {"9.1", "9.2"}));
        homework.save(Homework(0, "Physics",
            "Write notes on Newton's three laws of motion.",
            getToday(), {"10.1"}));

        // Seed topics
        topics.save(Topic(0, "Mathematics", "Quadratic Equations",
            "Covered factorization and discriminant method.",
            getToday(), {"9.1", "9.2"}));
        topics.save(Topic(0, "Physics", "Newton's Laws of Motion",
            "Explained all three laws with examples.",
            getToday(), {"10.1"}));

        // Seed test
        TestResult t(0, "Mathematics", getToday(), 50, "9.1");
        t.addMark(1, 42); // Priya's mark
        tests.save(t);

        // Seed attendance
        Attendance a(0, getToday(), "Algebra Introduction", "9.1");
        a.setPresence(1, true); // Priya
        attendance.save(a);

        std::cout << "✅ Seed data loaded.\n";
    }
};

// ════════════════════════════════════════════════════════════════
// HTTP SERVER
// ════════════════════════════════════════════════════════════════
DataStore db;

std::string parseJsonField(const std::string& json, const std::string& key) {
    std::string search = "\"" + key + "\":\"";
    size_t pos = json.find(search);
    if (pos == std::string::npos) return "";
    pos += search.size();
    size_t end = json.find("\"", pos);
    if (end == std::string::npos) return "";
    return json.substr(pos, end - pos);
}

bool parseJsonBool(const std::string& json, const std::string& key) {
    std::string search = "\"" + key + "\":";
    size_t pos = json.find(search);
    if (pos == std::string::npos) return false;
    pos += search.size();
    return json.substr(pos, 4) == "true";
}

int parseJsonInt(const std::string& json, const std::string& key) {
    std::string search = "\"" + key + "\":";
    size_t pos = json.find(search);
    if (pos == std::string::npos) return 0;
    pos += search.size();
    return std::stoi(json.substr(pos));
}

std::vector<std::string> parseJsonArray(const std::string& json, const std::string& key) {
    std::vector<std::string> result;
    std::string search = "\"" + key + "\":[";
    size_t pos = json.find(search);
    if (pos == std::string::npos) return result;
    pos += search.size();
    size_t end = json.find("]", pos);
    std::string arr = json.substr(pos, end - pos);
    size_t p = 0;
    while ((p = arr.find("\"", p)) != std::string::npos) {
        p++;
        size_t e = arr.find("\"", p);
        if (e == std::string::npos) break;
        result.push_back(arr.substr(p, e - p));
        p = e + 1;
    }
    return result;
}

std::string makeResponse(int code, const std::string& body) {
    std::string status = (code == 200) ? "200 OK" :
                         (code == 201) ? "201 Created" :
                         (code == 204) ? "204 No Content" :
                         (code == 400) ? "400 Bad Request" : "404 Not Found";
    return "HTTP/1.1 " + status + "\r\n"
           "Content-Type: application/json\r\n"
           "Access-Control-Allow-Origin: *\r\n"
           "Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS\r\n"
           "Access-Control-Allow-Headers: Content-Type\r\n"
           "Content-Length: " + std::to_string(body.size()) + "\r\n"
           "Connection: close\r\n\r\n" + body;
}

std::string handleRequest(const std::string& method, const std::string& path, const std::string& body) {
    // ── BATCHES ───────────────────────────────────────────────────
    if (path == "/api/batches" && method == "GET") {
        // Update student counts
        for (auto& b : db.batches.findAll()) {
            int count = 0;
            for (auto& s : db.students.findAll())
                if (s.getBatchName() == b.getName()) count++;
            b.setStudentCount(count);
        }
        std::string json = "[";
        bool first = true;
        for (auto& b : db.batches.findAll()) {
            if (!first) json += ",";
            json += b.toJson();
            first = false;
        }
        return makeResponse(200, json + "]");
    }

    if (path == "/api/batches/names" && method == "GET") {
        std::string json = "[";
        bool first = true;
        for (auto& b : db.batches.findAll()) {
            if (!first) json += ",";
            json += jsonStr(b.getName());
            first = false;
        }
        return makeResponse(200, json + "]");
    }

    if (path == "/api/batches" && method == "POST") {
        std::string name = parseJsonField(body, "name");
        if (name.empty()) return makeResponse(400, "{\"error\":\"name required\"}");
        for (auto& b : db.batches.findAll())
            if (b.getName() == name) return makeResponse(400, "{\"error\":\"Batch already exists\"}");
        Batch b(0, name);
        db.batches.save(b);
        return makeResponse(201, db.batches.findAll().back().toJson());
    }

    if (path.find("/api/batches/") == 0 && method == "DELETE") {
        int id = std::stoi(path.substr(13));
        db.batches.deleteById(id);
        return makeResponse(204, "");
    }

    // ── STUDENTS ──────────────────────────────────────────────────
    if (path == "/api/students" && method == "GET") {
        std::string json = "[";
        bool first = true;
        for (auto& s : db.students.findAll()) {
            if (!first) json += ",";
            json += s.toJson();
            first = false;
        }
        return makeResponse(200, json + "]");
    }

    if (path == "/api/students/pending" && method == "GET") {
        std::string json = "[";
        bool first = true;
        for (auto& s : db.students.findAll()) {
            if (!s.isVerified()) {
                if (!first) json += ",";
                json += s.toJson();
                first = false;
            }
        }
        return makeResponse(200, json + "]");
    }

    if (path.find("/api/students/batch/") == 0 && method == "GET") {
        std::string batchName = path.substr(20);
        std::string json = "[";
        bool first = true;
        for (auto& s : db.students.findAll()) {
            if (s.getBatchName() == batchName) {
                if (!first) json += ",";
                json += s.toJson();
                first = false;
            }
        }
        return makeResponse(200, json + "]");
    }

    if (path == "/api/students/signup" && method == "POST") {
        std::string name = parseJsonField(body, "name");
        std::string phone = parseJsonField(body, "phone");
        std::string batch = parseJsonField(body, "batch");
        std::string photo = parseJsonField(body, "photoUrl");
        if (name.empty() || phone.empty() || batch.empty())
            return makeResponse(400, "{\"error\":\"name, phone and batch required\"}");
        for (auto& s : db.students.findAll())
            if (s.getPhone() == phone)
                return makeResponse(400, "{\"error\":\"Phone number already registered.\"}");
        int batchId = 0;
        for (auto& b : db.batches.findAll())
            if (b.getName() == batch) { batchId = b.getId(); break; }
        Student s(0, name, phone, batch, batchId);
        s.setPhotoUrl(photo);
        s.setVerified(false);
        db.students.save(s);
        return makeResponse(201, db.students.findAll().back().toJson());
    }

    if (path == "/api/students/login" && method == "POST") {
        std::string phone = parseJsonField(body, "phone");
        for (auto& s : db.students.findAll())
            if (s.getPhone() == phone) return makeResponse(200, s.toJson());
        return makeResponse(400, "{\"error\":\"No student found with that phone number.\"}");
    }

    if (path.find("/api/students/") == 0 && path.find("/verify") != std::string::npos && method == "PUT") {
        int id = std::stoi(path.substr(14));
        Student* s = db.students.findById(id);
        if (!s) return makeResponse(404, "{\"error\":\"Student not found\"}");
        s->setVerified(true);
        return makeResponse(200, s->toJson());
    }

    if (path.find("/api/students/") == 0 && path.find("/fees") != std::string::npos && method == "PUT") {
        int id = std::stoi(path.substr(14));
        Student* s = db.students.findById(id);
        if (!s) return makeResponse(404, "{\"error\":\"Student not found\"}");
        s->setFeesPaid(!s->isFeesPaid());
        return makeResponse(200, s->toJson());
    }

    if (path.find("/api/students/") == 0 && method == "DELETE") {
        int id = std::stoi(path.substr(14));
        db.students.deleteById(id);
        return makeResponse(204, "");
    }

    // ── HOMEWORK ──────────────────────────────────────────────────
    if (path == "/api/homework" && method == "GET") {
        std::string json = "[";
        bool first = true;
        for (auto& h : db.homework.findAll()) {
            if (!first) json += ","; json += h.toJson(); first = false;
        }
        return makeResponse(200, json + "]");
    }

    if (path.find("/api/homework/batch/") == 0 && method == "GET") {
        std::string batchName = path.substr(20);
        std::string json = "[";
        bool first = true;
        for (auto& h : db.homework.findAll()) {
            if (h.isAssignedToBatch(batchName)) {
                if (!first) json += ","; json += h.toJson(); first = false;
            }
        }
        return makeResponse(200, json + "]");
    }

    if (path == "/api/homework" && method == "POST") {
        std::string subject = parseJsonField(body, "subject");
        std::string question = parseJsonField(body, "question");
        std::string date = parseJsonField(body, "date");
        std::vector<std::string> batches = parseJsonArray(body, "batchNames");
        Homework h(0, subject, question, date, batches);
        db.homework.save(h);
        return makeResponse(201, db.homework.findAll().back().toJson());
    }

    if (path.find("/api/homework/") == 0 && method == "DELETE") {
        int id = std::stoi(path.substr(14));
        db.homework.deleteById(id);
        return makeResponse(204, "");
    }

    // ── TOPICS ────────────────────────────────────────────────────
    if (path == "/api/topics" && method == "GET") {
        std::string json = "[";
        bool first = true;
        for (auto& t : db.topics.findAll()) {
            if (!first) json += ","; json += t.toJson(); first = false;
        }
        return makeResponse(200, json + "]");
    }

    if (path.find("/api/topics/batch/") == 0 && method == "GET") {
        std::string batchName = path.substr(18);
        std::string json = "[";
        bool first = true;
        for (auto& t : db.topics.findAll()) {
            if (t.isAssignedToBatch(batchName)) {
                if (!first) json += ","; json += t.toJson(); first = false;
            }
        }
        return makeResponse(200, json + "]");
    }

    if (path == "/api/topics" && method == "POST") {
        std::string subject = parseJsonField(body, "subject");
        std::string topicName = parseJsonField(body, "topicName");
        std::string notes = parseJsonField(body, "notes");
        std::string date = parseJsonField(body, "date");
        std::vector<std::string> batches = parseJsonArray(body, "batchNames");
        Topic t(0, subject, topicName, notes, date, batches);
        db.topics.save(t);
        return makeResponse(201, db.topics.findAll().back().toJson());
    }

    if (path.find("/api/topics/") == 0 && method == "DELETE") {
        int id = std::stoi(path.substr(12));
        db.topics.deleteById(id);
        return makeResponse(204, "");
    }

    // ── TESTS ─────────────────────────────────────────────────────
    if (path == "/api/tests" && method == "GET") {
        std::string json = "[";
        bool first = true;
        for (auto& t : db.tests.findAll()) {
            if (!first) json += ","; json += t.toJson(); first = false;
        }
        return makeResponse(200, json + "]");
    }

    if (path.find("/api/tests/batch/") == 0 && method == "GET") {
        std::string batchName = path.substr(17);
        std::string json = "[";
        bool first = true;
        for (auto& t : db.tests.findAll()) {
            if (t.getBatchName() == batchName) {
                if (!first) json += ","; json += t.toJson(); first = false;
            }
        }
        return makeResponse(200, json + "]");
    }

    if (path == "/api/tests" && method == "POST") {
        std::string subject = parseJsonField(body, "subject");
        std::string date = parseJsonField(body, "date");
        int totalMarks = parseJsonInt(body, "totalMarks");
        std::string batchName = parseJsonField(body, "batchName");
        TestResult t(0, subject, date, totalMarks, batchName);
        db.tests.save(t);
        return makeResponse(201, db.tests.findAll().back().toJson());
    }

    if (path.find("/api/tests/") == 0 && path.find("/marks") != std::string::npos && method == "PUT") {
        std::string idStr = path.substr(11, path.find("/marks") - 11);
        int id = std::stoi(idStr);
        TestResult* t = db.tests.findById(id);
        if (!t) return makeResponse(404, "{\"error\":\"Test not found\"}");
        // Parse marks object {"studentId": marks}
        size_t pos = 0;
        while ((pos = body.find("\"", pos)) != std::string::npos) {
            pos++;
            size_t end = body.find("\"", pos);
            if (end == std::string::npos) break;
            std::string key = body.substr(pos, end - pos);
            pos = end + 2; // skip ":
            size_t vend = body.find_first_of(",}", pos);
            std::string val = body.substr(pos, vend - pos);
            try { t->addMark(std::stoi(key), std::stoi(val)); } catch (...) {}
            pos = vend;
        }
        return makeResponse(200, t->toJson());
    }

    if (path.find("/api/tests/") == 0 && method == "DELETE") {
        int id = std::stoi(path.substr(11));
        db.tests.deleteById(id);
        return makeResponse(204, "");
    }

    // ── ATTENDANCE ────────────────────────────────────────────────
    if (path == "/api/attendance" && method == "GET") {
        std::string json = "[";
        bool first = true;
        for (auto& a : db.attendance.findAll()) {
            if (!first) json += ","; json += a.toJson(); first = false;
        }
        return makeResponse(200, json + "]");
    }

    if (path.find("/api/attendance/batch/") == 0 && method == "GET") {
        std::string batchName = path.substr(22);
        std::string json = "[";
        bool first = true;
        for (auto& a : db.attendance.findAll()) {
            if (a.getBatchName() == batchName) {
                if (!first) json += ","; json += a.toJson(); first = false;
            }
        }
        std::cout << "DEBUG GET ATTENDANCE: " << json << "]\n";
        return makeResponse(200, json + "]");
    }

    if (path == "/api/attendance" && method == "POST") {
        std::string date = parseJsonField(body, "date");
        std::string topicTaught = parseJsonField(body, "topicTaught");
        std::string batchName = parseJsonField(body, "batchName");
        Attendance a(0, date, topicTaught, batchName);
        db.attendance.save(a);
        return makeResponse(201, db.attendance.findAll().back().toJson());
    }

    if (path.find("/api/attendance/") == 0 && path.find("/records") != std::string::npos && method == "PUT") {
        std::string idStr = path.substr(16, path.find("/records") - 16);
        int id = std::stoi(idStr);
        Attendance* a = db.attendance.findById(id);
        if (!a) return makeResponse(404, "{\"error\":\"Attendance not found\"}");
        size_t pos = 0;
        while ((pos = body.find("\"", pos)) != std::string::npos) {
            pos++;
            size_t end = body.find("\"", pos);
            if (end == std::string::npos) break;
            std::string key = body.substr(pos, end - pos);
            pos = end + 2; // skip ":
            size_t vend = body.find_first_of(",}", pos);
            if (vend == std::string::npos) break;
            std::string val = body.substr(pos, vend - pos);
            try { a->setPresence(std::stoi(key), val.find("true") != std::string::npos); } catch (...) {}
            pos = vend;
        }
        return makeResponse(200, a->toJson());
    }

    if (path.find("/api/attendance/") == 0 && method == "DELETE") {
        int id = std::stoi(path.substr(16));
        db.attendance.deleteById(id);
        return makeResponse(204, "");
    }

    return makeResponse(404, "{\"error\":\"Not found\"}");
}

void runServer(int port) {
#ifdef _WIN32
    WSADATA wsaData;
    WSAStartup(MAKEWORD(2,2), &wsaData);
#endif

    SOCKET serverSock = socket(AF_INET, SOCK_STREAM, 0);
    if (serverSock == INVALID_SOCKET) {
        std::cerr << "Failed to create socket\n"; return;
    }

    int opt = 1;
#ifdef _WIN32
    setsockopt(serverSock, SOL_SOCKET, SO_REUSEADDR, (char*)&opt, sizeof(opt));
#else
    setsockopt(serverSock, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));
#endif

    sockaddr_in addr{};
    addr.sin_family = AF_INET;
    addr.sin_addr.s_addr = INADDR_ANY;
    addr.sin_port = htons(port);

    if (bind(serverSock, (sockaddr*)&addr, sizeof(addr)) == SOCKET_ERROR) {
        std::cerr << "Bind failed. Is port " << port << " already in use?\n";
        CLOSESOCKET(serverSock); return;
    }

    listen(serverSock, 10);
    std::cout << "🚀 C++ Tuition Manager backend running on port " << port << "\n";
    std::cout << "   Test: http://localhost:" << port << "/api/batches/names\n\n";

    while (true) {
        SOCKET clientSock = accept(serverSock, nullptr, nullptr);
        if (clientSock == INVALID_SOCKET) continue;

        char buffer[8192] = {};
        recv(clientSock, buffer, sizeof(buffer) - 1, 0);
        std::string request(buffer);

        // Parse method, path, body
        std::istringstream ss(request);
        std::string method, path, version;
        ss >> method >> path >> version;

        // Handle CORS preflight
        if (method == "OPTIONS") {
            std::string resp = "HTTP/1.1 200 OK\r\n"
                "Access-Control-Allow-Origin: *\r\n"
                "Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS\r\n"
                "Access-Control-Allow-Headers: Content-Type\r\n"
                "Content-Length: 0\r\n\r\n";
            send(clientSock, resp.c_str(), resp.size(), 0);
            CLOSESOCKET(clientSock);
            continue;
        }

        // Extract body (after \r\n\r\n)
        std::string body;
        size_t bodyPos = request.find("\r\n\r\n");
        if (bodyPos != std::string::npos) body = request.substr(bodyPos + 4);

        std::string response = handleRequest(method, path, body);
        send(clientSock, response.c_str(), response.size(), 0);
        CLOSESOCKET(clientSock);
    }

#ifdef _WIN32
    WSACleanup();
#endif
}

int main() {
    std::cout << "🎓 Tuition Manager - C++ Backend\n";
    std::cout << "   OOP Concepts: Abstraction, Encapsulation, Inheritance, Polymorphism\n\n";
    db.seed();
    runServer(8080);
    return 0;
}
