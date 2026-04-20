#pragma once
#include <string>
#include <ctime>

// ============================================================
// OOP CONCEPT: ABSTRACTION
// Abstract base class — cannot be instantiated directly.
// All entities (Student, Batch, Homework, etc.) inherit from this.
// ============================================================
class BaseEntity {
private:
    int id;
    std::string createdAt;

    static int nextId;  // auto-increment ID counter

public:
    BaseEntity();
    virtual ~BaseEntity() {}

    int getId() const { return id; }
    std::string getCreatedAt() const { return createdAt; }

    // OOP: Pure virtual function — forces every subclass to implement this
    virtual std::string getSummary() const = 0;
};
