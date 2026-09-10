# Study Buddy

Product Requirements Document (PRD)*  

*Project Title:* Smart Study Planner  

*Version:* 1.0  

*Prepared for:* B.Tech CSE 2nd Year Mini Project  

*Date:* September 2026  

---

### 1. Introduction

*1.1 Purpose*  

The purpose of this document is to define the complete requirements of the *Smart Study Planner* application. This application helps students manage their academic marks, daily tasks, and study schedule in one place.

*1.2 Scope*  

Smart Study Planner is a desktop-based application developed using Python. It allows students to:

- Track subject-wise academic marks and calculate percentage

- Manage a personal To-Do list

- Create and view a weekly study timetable

The system will store all data permanently using SQLite database.

*1.3 Objectives*

- Help students monitor academic performance

- Improve productivity through task management

- Help students plan their studies effectively

- Provide a simple and user-friendly interface

---

### 2. Stakeholders

| Role              | Description                          |

|-------------------|--------------------------------------|

| Student (User)    | Primary user of the application      |

| Developer         | B.Tech CSE 2nd Year Student          |

| Faculty / Evaluator | Will evaluate the project           |

---

### 3. Product Overview

Smart Study Planner is a GUI-based desktop application that combines three important academic tools:

1. *Academic Marks Tracker*

2. *To-Do List Manager*

3. *Study Planner / Timetable*

All modules are connected to a single SQLite database.

---

### 4. Features & Functional Requirements

#### 4.1 Main Dashboard

- Display application name and welcome message

- Provide navigation buttons to:

  - Track Academic Marks

  - To-Do List

  - Study Planner

  - Exit Application

#### 4.2 Academic Marks Tracker Module

*Functional Requirements:*

- User can add a new subject with:

  - Subject Name

  - Total Marks

  - Obtained Marks

  - Semester

- System should automatically calculate percentage

- User can view all saved subjects in a table

- User can delete any subject record

- Data should be stored permanently in the database

*Business Rules:*

- Obtained marks cannot be greater than total marks

- Subject name cannot be empty

#### 4.3 To-Do List Module

*Functional Requirements:*

- User can add a new task with:

  - Task Title

  - Due Date

  - Priority (High / Medium / Low)

- User can view all tasks

- User can mark a task as “Completed”

- User can delete a task

- Tasks should show current status (Pending / Completed)

#### 4.4 Study Planner Module

*Functional Requirements:*

- User can add a study slot with:

  - Day (Monday to Sunday)

  - Time Slot

  - Subject

  - Topic

- User can view the complete weekly timetable

- User can delete any study slot

---

### 5. Non-Functional Requirements

| Category              | Requirement                                      |

|-----------------------|--------------------------------------------------|

| Usability             | Simple and clean GUI using Tkinter               |

| Performance           | Fast response time (less than 1 second)          |

| Reliability           | Data should not be lost after closing the app    |

| Scalability           | Can store hundreds of records without issue      |

| Platform              | Works on Windows (Python installed)              |

| Security              | Basic (No login required in current version)     |

---

### 6. System Architecture

*Technology Stack:*

| Layer             | Technology          |

|-------------------|---------------------|

| Frontend (GUI)    | Tkinter             |

| Backend Logic     | Python 3            |

| Database          | SQLite3             |

| IDE               | VS Code / PyCharm   |

*High-Level Architecture:*

User → Tkinter GUI → Python Logic → SQLite Database

---

### 7. Database Design

*Database Name:* study_planner.db

#### Table 1: subjects

| Column Name      | Data Type | Description              |

|------------------|-----------|--------------------------|

| id               | INTEGER   | Primary Key              |

| subject_name     | TEXT      | Name of the subject      |

| total_marks      | REAL      | Maximum marks            |

| obtained_marks   | REAL      | Marks obtained           |

| semester         | TEXT      | Semester name/number     |

#### Table 2: tasks

| Column Name   | Data Type | Description                  |

|---------------|-----------|------------------------------|

| id            | INTEGER   | Primary Key                  |

| task_title    | TEXT      | Title of the task            |

| description   | TEXT      | Optional details             |

| due_date      | TEXT      | Due date                     |

| status        | TEXT      | Pending / Completed          |

| priority      | TEXT      | High / Medium / Low          |

#### Table 3: timetable

| Column Name  | Data Type | Description           |

|--------------|-----------|-----------------------|

| id           | INTEGER   | Primary Key           |

| day          | TEXT      | Day of the week       |

| time_slot    | TEXT      | Time (e.g. 6-8 PM)    |

| subject      | TEXT      | Subject name          |

| topic        | TEXT      | Topic to study        |

---

### 8. User Interface Requirements

- Clean and modern look

- Consistent color scheme (Blue, Green, Orange, Red)

- Proper headings and labels

- Tables (Treeview) to display data

- Buttons with clear actions

- Message boxes for success/error

---

### 9. Future Enhancements (Optional)

- User Login / Signup system

- Dashboard showing average percentage and pending tasks

- Generate PDF report of marks

- Dark mode

- Reminder notifications

- Mobile version (using Kivy or Flutter later)

---

### 10. Assumptions & Constraints

*Assumptions:*

- User has Python installed

- User knows basic operation of the application

*Constraints:*

- Application is desktop-based only

- No internet connection required

- Developed as a mini project (limited time)

---

### 11. Success Metrics

The project will be considered successful if:

- All three modules work correctly

- Data is stored and retrieved properly

- GUI is user-friendly

- Code is well-structured and documented

- Project can be demonstrated easily in viva

---

### 12. Conclusion

Smart Study Planner is a practical and useful mini project that helps students manage academics, tasks, and study schedules efficiently. It covers important concepts such as *GUI development, Database management, and Modular programming* using Python.

---

Would you like me to also give you:

1. *ER Diagram* description  

2. *Use Case Diagram* description  

3. *Project Report Index* (for final submission)

Just tell me what you need next

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://marks-and-mastery.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/80597159-182e-4ff1-8e06-4249b65a486c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
