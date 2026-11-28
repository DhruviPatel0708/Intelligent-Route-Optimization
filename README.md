# Intelligent Route Optimization System (IRO)

### A Greedy Algorithm-Based Multi-Vehicle Delivery Management System

## 1. Project Overview

The **Intelligent Route Optimization System (IRO)** is a web-based delivery management and route optimization application designed to improve the efficiency of delivery operations.

The project focuses on a common challenge faced by delivery companies: managing multiple customer orders, assigning them to available vehicles, and determining efficient delivery routes while considering practical constraints such as vehicle capacity, delivery priorities, and delivery time windows.

The system uses **Greedy Algorithm-based optimization techniques** to assign orders to vehicles and organize delivery routes. It combines algorithmic problem-solving with a web-based interface, backend services, database management, and map-based route visualization.

The project is designed around delivery operations across Gujarat, India.

## 2. Why Did I Choose This Project?

Delivery services have become an important part of everyday life. Businesses regularly receive multiple orders from different locations, and managing these deliveries manually can become difficult as the number of orders increases.

Traditional manual planning can create several challenges:

- Inefficient allocation of orders to vehicles.
- Unnecessary travel between delivery locations.
- Overloading vehicles beyond their capacity.
- Difficulty handling urgent or high-priority orders.
- Delays caused by poorly organized delivery schedules.
- Difficulty monitoring vehicles, drivers, and customer orders.

I chose this project to explore how **Data Structures and Algorithms (DSA), particularly Greedy Algorithms, can solve practical real-world optimization problems.**

Instead of treating route optimization only as a theoretical algorithmic problem, I wanted to develop a complete working application that connects algorithmic logic with frontend development, backend development, database management, and geographical data.

This project gave me an opportunity to understand how software engineering concepts can be applied to a real-world logistics problem.

## 3. Purpose and Objectives

The main purpose of this project is to develop a system that helps delivery companies organize orders, allocate vehicles, and manage delivery operations more efficiently.

### Key objectives

1. **Efficient Order Assignment:** Assign customer orders to suitable vehicles based on available capacity and delivery constraints.
2. **Route Optimization:** Organize delivery locations into efficient routes using Greedy Algorithm-based techniques.
3. **Vehicle Capacity Management:** Ensure that assigned orders do not exceed the carrying capacity of vehicles.
4. **Priority-Based Delivery:** Give appropriate consideration to urgent and high-priority orders.
5. **Time Window Management:** Consider delivery time constraints while planning routes.
6. **Dynamic Route Management:** Support route updates and reassignment when delivery conditions change.
7. **Real-Time Operational Visibility:** Provide dashboards and map-based views for monitoring delivery operations.
8. **Role-Based Access:** Provide separate interfaces and permissions for administrators, drivers, and customers.

## 4. How Did I Develop This Project?

The project was developed by dividing the system into multiple interconnected components.

### Step 1: Problem Analysis

First, I studied the delivery management problem and identified its major requirements:

- Multiple customer orders.
- Multiple delivery vehicles.
- Different delivery locations.
- Different vehicle capacities.
- Delivery priorities.
- Delivery time windows.
- Route and vehicle management.

Based on these requirements, I designed the system around a multi-vehicle delivery scenario.

### Step 2: Dataset Preparation

I prepared and validated datasets representing delivery locations, customer orders, and vehicles.

The finalized datasets contain:

| Dataset | Records | Columns |
|---|---:|---:|
| Gujarat Locations | 7,895 | 11 |
| Orders | 50 | 18 |
| Vehicles | 5 | 10 |

The dataset represents a delivery scenario involving 50 orders and 5 vehicles across Gujarat.

I also performed data validation and checked the relationship between total order weight and available fleet capacity.

**Capacity validation:**
- Total order weight: 465 kg
- Maximum fleet capacity: 560 kg

This confirmed that the prepared order dataset could fit within the combined capacity of the available fleet.

### Step 3: Algorithm Development

The core optimization logic was developed using Python.

Instead of depending entirely on a ready-made optimization library, I implemented Greedy Algorithm-based logic to understand and control the decision-making process.

The algorithmic components include:

- Vehicle selection.
- Order assignment.
- Capacity checking.
- Priority handling.
- Time window checking.
- Candidate selection.
- Route optimization.
- Route recalculation.
- Emergency detection and handling.
- Dynamic route updating.
- Unassigned order handling.
- Vehicle failure handling.
- Remaining order reassignment.

The system evaluates available choices and selects suitable options based on the defined constraints and scoring logic.

**Why Greedy Algorithms?**

A Greedy Algorithm makes a decision at each step by selecting an option that appears best according to the current selection criteria.

I selected this approach because it provides a practical way to develop understandable, modular decision-making logic for order assignment and route planning.

The approach is designed to produce practical route plans; it does not guarantee a mathematically global optimum for every possible delivery scenario.

### Step 4: Backend Development

I developed the backend using Python and FastAPI.

The backend handles the application's main processing and communication between the frontend, algorithms, and database.

Its responsibilities include:

- User authentication.
- API development.
- Order management.
- Vehicle management.
- Route management.
- Customer tracking.
- Notifications.
- Emergency management.
- Database communication.
- Integration with route optimization services.

### Step 5: Database Integration

MongoDB is used as the database for storing and managing application information.

The database layer includes repositories for managing:

- Users.
- Orders.
- Vehicles.
- Routes.
- Notifications.
- Emergencies.
- Customer support.

This structure separates database operations from the main business logic and makes the backend easier to maintain.

### Step 6: Frontend Development

The frontend was developed using React and TypeScript with Vite.

The interface provides separate dashboards for three types of users:

**Administrator**
- Dashboard overview.
- Order management.
- Vehicle management.
- Driver management.
- Route management.
- Route optimization.
- Gujarat operations map.
- Analytics and reports.
- Notifications.
- Help and support.
- Profile and settings.

**Driver**
- Driver dashboard.
- Assigned orders.
- Delivery routes.
- Map-based navigation view.
- Delivery history.
- Vehicle information.
- Emergency functionality.

**Customer**
- Customer dashboard.
- Place new order.
- My orders.
- Order details.
- Delivery tracking.
- Order history.
- Customer support.

Role-based authentication and protected routes help control access to the appropriate application sections.

### Step 7: Map and Routing Integration

The project uses geographical location data and map-based visualization to represent delivery locations and routes.

OpenStreetMap-based mapping and the OSRM routing service are used in the map and routing integration.

This helps users visualize delivery locations and understand the planned routes geographically.

### Step 8: Testing and Validation

I developed tests for important algorithmic and backend components.

Testing covers areas such as:

- Vehicle capacity validation.
- Greedy route optimization.
- Emergency handling.
- Time window constraints.
- Authentication.
- Order management.
- Vehicle management.
- Route management.
- Routing service integration.

The objective is to verify that the application handles its defined requirements and constraints correctly.

## 5. Technologies Used

### Programming Languages

| Technology | Purpose |
|---|---|
| Python | Backend development and optimization algorithms |
| TypeScript | Frontend application development |
| JavaScript | Frontend functionality |
| HTML5 | Web page structure |
| CSS3 | Styling and responsive layouts |

### Frontend Technologies

- React.js
- TypeScript
- Vite
- Axios
- React Router
- CSS3

### Backend Technologies

- Python
- FastAPI
- Pydantic
- PyMongo
- REST APIs
- JWT Authentication

### Database

- MongoDB
- MongoDB Atlas

### Algorithms and Concepts

- Greedy Algorithms
- Order Assignment
- Vehicle Selection
- Capacity Checking
- Priority-Based Selection
- Time Window Constraints
- Route Optimization
- Dynamic Route Recalculation
- Data Validation

### Mapping and Routing

- OpenStreetMap
- OSRM (Open Source Routing Machine)
- Geographical Coordinates
- Route Visualization

### Development and Testing Tools

- PyCharm
- Visual Studio Code
- Git
- GitHub
- Postman
- Python Testing Tools
- npm

## 6. System Architecture

The application follows a frontend-backend-database architecture with a separate algorithmic layer.

```text
                 USER
                   |
                   v
        REACT + TYPESCRIPT FRONTEND
                   |
                   v
             FASTAPI BACKEND
                   |
          +--------+---------+
          |                  |
          v                  v
    ALGORITHM LAYER      DATABASE LAYER
          |                  |
          v                  v
    GREEDY ALGORITHMS      MONGODB
          |
          v
    ROUTE AND VEHICLE
       OPTIMIZATION
          |
          v
    OSRM / MAP SERVICES
          |
          v
    ROUTE VISUALIZATION
```

### Architecture Explanation

1. The user interacts with the React frontend.
2. The frontend sends requests to the FastAPI backend through REST APIs.
3. The backend validates requests and processes business logic.
4. The algorithm layer performs order assignment and route optimization.
5. MongoDB stores and retrieves application information.
6. Routing services provide geographical route information.
7. The frontend displays the resulting information through dashboards, maps, and delivery management interfaces.

## 7. Project Structure

```text
Intelligent-Route-Optimization/
│
├── algorithm/
│   ├── distance/
│   ├── greedy/
│   └── tests/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   └── schemas/
│   │
│   ├── services/
│   ├── tests/
│   └── requirements.txt
│
├── data/
│   ├── raw/
│   ├── processed/
│   └── final/
│
├── docs/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   │
│   ├── package.json
│   └── vite.config.ts
│
├── scripts/
├── requirements.txt
├── check_order_ownership.py
├── .env.example
└── .gitignore
```

## 8. How to Run the Project

### Prerequisites

Install the following before running the project:

- Python 3.12 or compatible version.
- Node.js and npm.
- MongoDB Atlas account or a MongoDB deployment.
- Git.

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/Intelligent-Route-Optimization.git
cd Intelligent-Route-Optimization
```

### Step 2: Set Up the Python Environment

```bash
python -m venv .venv
```

Activate the environment.

**macOS / Linux:**

```bash
source .venv/bin/activate
```

**Windows:**

```bash
.venv\Scripts\activate
```

### Step 3: Install Backend Dependencies

```bash
pip install -r requirements.txt
```

If you are setting up the backend independently, you can also install its dependencies using:

```bash
pip install -r backend/requirements.txt
```

### Step 4: Configure Environment Variables

Create a `.env` file in the backend directory and configure the database connection and other required application settings.

Example:

```env
MONGODB_URI=your_mongodb_connection_string
DATABASE_NAME=intelligent_route_optimization
```

Configure any additional variables required by the backend configuration.

Do not upload real database credentials, secret keys, or passwords to GitHub.

### Step 5: Start the Backend

From the project root:

```bash
uvicorn app.main:app --reload --app-dir backend
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### Step 6: Install Frontend Dependencies

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

### Step 7: Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 9. Key Features

- Multi-vehicle delivery management.
- Greedy Algorithm-based route optimization.
- Automated order-to-vehicle assignment.
- Vehicle capacity validation.
- Priority-based order handling.
- Delivery time window checking.
- Dynamic route updates.
- Emergency and vehicle failure handling.
- Separate administrator, driver, and customer dashboards.
- Customer order tracking.
- Driver and vehicle management.
- Map-based delivery visualization.
- Database-backed order and route management.
- Authentication and role-based access control.

## 10. Learning Outcomes

Developing this project helped me gain practical experience in:

- Applying Data Structures and Algorithms to real-world problems.
- Understanding Greedy Algorithm-based optimization.
- Developing REST APIs using FastAPI.
- Building frontend applications using React and TypeScript.
- Integrating frontend and backend systems.
- Working with MongoDB and database repositories.
- Managing authentication and role-based access.
- Working with geographical datasets and routing services.
- Testing algorithms and validating application functionality.
- Organizing a full-stack project into modular components.

## 11. Future Scope

The system can be extended in several ways:

- Advanced optimization techniques for comparing route quality.
- Live GPS-based vehicle tracking.
- Traffic-aware route planning.
- Delivery time prediction.
- Historical delivery performance analysis.
- More advanced analytics and reporting.
- Scalability for larger fleets and order volumes.

## 12. Conclusion

The Intelligent Route Optimization System demonstrates how algorithmic problem-solving can be integrated into a practical full-stack application.

The project addresses important delivery management challenges through Greedy Algorithm-based order assignment, vehicle capacity checking, priority handling, time window constraints, and route management.

By combining Python, FastAPI, React, TypeScript, MongoDB, and map-based routing services, I developed a system that connects theoretical DSA concepts with practical software development.

**The main motivation behind this project was to understand how algorithms can be used to solve real-world logistics problems and to gain hands-on experience in developing a complete full-stack application.**

---

### Developed as an academic and practical software development project.

**Project Name:** Intelligent Route Optimization System (IRO)
**Domain:** Full-Stack Development | Data Structures and Algorithms | Logistics and Route Optimization
**Geographical Focus:** Gujarat, India
