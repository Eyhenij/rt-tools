# Scenarios — the shared types of the kit

### SC-UKV-2091 — an old import builds as before

Given an application that takes a shared type or a name of the table from the root or from `core`
When the kit is built with the types moved
Then the names of the moved types and values are given, and the enumerations of the table keep their values

### SC-UKV-2092 — the model of the table is the same from every entry

Given the names of the table taken from its own entry, from the table, from `core` and from the root
When they are compared
Then each is one and the same object, and the look in the settings takes the values of the look in the model

### SC-UKV-2093 — a component taken by the shared module is refused

Given the files of the shared module and of the model of the table
When one of them imports a component by a path or by the name of its entry, or a shared type imports `core`
Then the check names the file, and the old names of the table in `core` are the only ones let through

### SC-UKV-2094 — the line of the table in `core` is marked as outdated

Given the line by which `core` gives out the model of the table
When the line and the names of the model are read
Then the line is marked as outdated and says where to take the names from, and gives the old names alone
