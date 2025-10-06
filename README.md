# Dynamic Onboarding Form System (Next.js/React & Django DRF)

This project implements a flexible, dynamic form generation and submission system designed for a financial services firm's evolving onboarding needs. The system allows an administrator to define form schemas via a drag-and-drop UI, and clients to fill out the rendered forms, with data stored in a scalable JSON format.

## 🚀 Key Features

* **Dynamic Schema:** Form fields are defined using a JSON schema stored in the Django backend.
* **WYSIWYG Admin:** The main view acts as both the **Client Submission Form** and the **Admin Designer**. Simply navigate to the application URL to access both modes.
* **Decoupled Data:** Submitted data is stored as a JSON object, ensuring old submissions never break when the form schema changes.
* **Full Stack:** Separated frontend (Next.js/React) and backend (Django REST Framework).

## 🛠️ Prerequisites

To run this project, you need:

1.  **Docker** and **Docker Compose** installed on your system (recommended for seamless setup).
2.  **WSL (Windows Subsystem for Linux)** if you are on Windows, as this environment was used for development.

## ⚙️ Local Setup and Running the Project

This project uses Docker Compose to manage both the Next.js frontend and the Django DRF backend, along with a PostgreSQL database.

### 1. Configure Environment Variables

1.  In the root directory of the project (`Karibu`), create a file named **`.env`**.
2.  Copy the following structure into your `.env` file, replacing `YOUR_DB_PASSWORD` with a strong, secure password:

    ```env
    # --- Django/Backend Settings ---
    SECRET_KEY=a-random-secret-key-for-django
    DEBUG=True
    ALLOWED_HOSTS=127.0.0.1,localhost

    # --- Database (PostgreSQL) Settings ---
    POSTGRES_DB=onboarding_db
    POSTGRES_USER=onboarding_user
    POSTGRES_PASSWORD=YOUR_DB_PASSWORD  # <-- **MUST REPLACE**
    DB_HOST=db
    DB_PORT=5432
    ```

### 2. Launch the Application

Navigate to the root project directory (`Karibu`) in your **WSL terminal** and run Docker Compose:

```bash
docker-compose up --build -d

# Apply database migrations
docker exec -it karibu_backend python manage.py migrate

# Create a Django superuser (optional, but good practice)
# Follow the prompts to set username, email, and password.
docker exec -it karibu_backend python manage.py createsuperuser

Client/Admin UI (Next.js)	http://localhost:3000	3000	This is the main application interface.
Django DRF API	http://localhost:8001/api/forms/	8001	Base API endpoint for form management.
Django Admin Panel	http://localhost:8001/admin/	8001	Standard Django admin interface (login with superuser credentials).


Here is a complete README.md file for your Dynamic Onboarding Form System. This file uses Docker Compose for quick setup, as the project involves a Next.js/React frontend and a Django/DRF backend, which is the most reliable way to run both services together.

Copy the content below and save it as a file named README.md in the root of your Karibu project directory.

Markdown

# Dynamic Onboarding Form System (Next.js/React & Django DRF)

This project implements a flexible, dynamic form generation and submission system designed for a financial services firm's evolving onboarding needs. The system allows an administrator to define form schemas via a drag-and-drop UI, and clients to fill out the rendered forms, with data stored in a scalable JSON format.

## 🚀 Key Features

* **Dynamic Schema:** Form fields are defined using a JSON schema stored in the Django backend.
* **WYSIWYG Admin:** The main view acts as both the **Client Submission Form** and the **Admin Designer**. Simply navigate to the application URL to access both modes.
* **Decoupled Data:** Submitted data is stored as a JSON object, ensuring old submissions never break when the form schema changes.
* **Full Stack:** Separated frontend (Next.js/React) and backend (Django REST Framework).

## 🛠️ Prerequisites

To run this project, you need:

1.  **Docker** and **Docker Compose** installed on your system (recommended for seamless setup).
2.  **WSL (Windows Subsystem for Linux)** if you are on Windows, as this environment was used for development.

## ⚙️ Local Setup and Running the Project

This project uses Docker Compose to manage both the Next.js frontend and the Django DRF backend, along with a PostgreSQL database.

### 1. Configure Environment Variables

1.  In the root directory of the project (`Karibu`), create a file named **`.env`**.
2.  Copy the following structure into your `.env` file, replacing `YOUR_DB_PASSWORD` with a strong, secure password:

    ```env
    # --- Django/Backend Settings ---
    SECRET_KEY=a-random-secret-key-for-django
    DEBUG=True
    ALLOWED_HOSTS=127.0.0.1,localhost

    # --- Database (PostgreSQL) Settings ---
    POSTGRES_DB=onboarding_db
    POSTGRES_USER=onboarding_user
    POSTGRES_PASSWORD=YOUR_DB_PASSWORD  # <-- **MUST REPLACE**
    DB_HOST=db
    DB_PORT=5432
    ```

### 2. Launch the Application

Navigate to the root project directory (`Karibu`) in your **WSL terminal** and run Docker Compose:

```bash
docker-compose up --build -d
Command	Description
--build	Forces Docker to rebuild the images (necessary on the first run).
-d	Runs the containers in detached mode (background).

Export to Sheets
3. Apply Django Migrations and Create Superuser
After the containers are running, you must initialize the database schema and create an administrative user (although the admin features are primarily accessible via the frontend UI, this superuser allows access to the standard Django Admin interface).

Bash

# Apply database migrations
docker exec -it karibu_backend python manage.py migrate

# Create a Django superuser (optional, but good practice)
# Follow the prompts to set username, email, and password.
docker exec -it karibu_backend python manage.py createsuperuser
💻 Accessing the Application
The application is now fully running and accessible via your web browser:

Component	URL	Port	Notes
Client/Admin UI (Next.js)	http://localhost:3000	3000	This is the main application interface.
Django DRF API	http://localhost:8001/api/forms/	8001	Base API endpoint for form management.
Django Admin Panel	http://localhost:8001/admin/	8001	Standard Django admin interface (login with superuser credentials).

Export to Sheets
Usage
Open http://localhost:3000 in your browser.

The application will automatically attempt to fetch the form definition with the slug dynamic-onboarding. If no form exists, it will automatically create a default one.

Admin Mode: Use the top panel to add, configure, and reorder fields via the drag-and-drop UI. Changes are debounced and saved automatically to the Django backend via PATCH requests.

Client Mode: Fill out the form and click Submit.

View Submission Data: To view the submitted data, visit the Django Admin panel at http://localhost:8001/admin/ and look under the Submissions sectio
