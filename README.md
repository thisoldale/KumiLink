# Web-Based Manga Translation Collaboration Tool

This is the initial setup for a web-based manga translation collaboration tool. It includes a React frontend, a Node.js/Express backend, and a PostgreSQL database, all orchestrated with Docker.

## Getting Started

To get the application running, you need to have Docker and Docker Compose installed on your machine.

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd <repository-name>
    ```

2.  **Build and run the application:**
    ```bash
    docker-compose up --build
    ```

Once the containers are up and running, you can access the application at `http://localhost`. The React frontend is served on port 80, and the backend API is available on port 3001.
