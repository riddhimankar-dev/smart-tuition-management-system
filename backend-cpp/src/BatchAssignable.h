#pragma once
#include <vector>
#include <string>

// ============================================================
// OOP CONCEPT: INTERFACE (via pure abstract class in C++)
// C++ doesn't have a separate "interface" keyword like Java.
// We simulate it using a class with only pure virtual functions.
// Both Homework and Topic implement this interface.
// ============================================================
class BatchAssignable {
public:
    virtual ~BatchAssignable() {}

    virtual std::vector<std::string> getBatchNames() const = 0;
    virtual void setBatchNames(const std::vector<std::string>& batches) = 0;
    virtual bool isAssignedToBatch(const std::string& batchName) const = 0;
    virtual std::string getSubject() const = 0;
};
