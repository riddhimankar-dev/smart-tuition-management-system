#include "BaseEntity.h"
#include <ctime>

int BaseEntity::nextId = 1;

BaseEntity::BaseEntity() {
    id = nextId++;
    time_t now = time(0);
    createdAt = std::string(ctime(&now));
    // Remove trailing newline from ctime
    if (!createdAt.empty() && createdAt.back() == '\n')
        createdAt.pop_back();
}
