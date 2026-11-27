# 🎬 MovieApp – Movie Discovery Platform

A responsive movie discovery web application built with **Angular** and integrated with **The Movie Database (TMDB) API**.

MovieApp allows users to discover movies, explore different genres, search for specific titles, and view detailed movie information through a clean and user-friendly interface.

---

## 🌐 Live Demo

**Live Application:** [MovieApp](https://mohamed-ahmed147.github.io/MovieApp/)

**GitHub Repository:** [MovieApp](https://github.com/mohamed-ahmed147/MovieApp)

---

## 📌 Project Overview

MovieApp is a front-end web application designed to make discovering movies easier and more enjoyable.

The application retrieves movie data dynamically from TMDB and organizes it into different sections and genres. Users can browse available movies, search for titles, and navigate to individual movie detail pages.

The project focuses on:
- Building a responsive Angular application.
- Consuming external REST APIs.
- Organizing application logic using Angular services.
- Implementing client-side navigation.
- Creating reusable and maintainable components.
- Displaying dynamic movie data.

---

## ✨ Features

### 🎥 Movie Discovery
- Browse movies using dynamically retrieved data.
- Explore different movie categories.
- View movie posters and available movie information.
- Navigate through movie collections.

### 🔎 Search Functionality
- Search for movies by title.
- Retrieve matching results from the movie database.
- Browse search results through the application interface.

### 🎭 Genre Exploration
- Explore movies across different genres.
- Browse dedicated genre pages.
- Navigate between categories and movie listings.

### 📄 Movie Details
- Open individual movie detail pages.
- View available information about selected movies.
- Navigate between movie listings and their corresponding details.

### 📱 Responsive Design
- Responsive layouts for desktop, tablet, and mobile devices.
- User-friendly navigation.
- Flexible movie layouts and presentation.

### 🔗 API Integration
- Integration with TMDB REST API.
- Dynamic data retrieval using Angular services.
- Asynchronous HTTP requests using Angular HttpClient and RxJS.

---

## 🛠️ Technologies & Tools

| Technology | Purpose |
|---|---|
| Angular | Front-end framework |
| TypeScript | Application development |
| JavaScript | Programming language |
| HTML5 | Application structure |
| CSS3 | Styling and layouts |
| Bootstrap | Responsive UI styling |
| RxJS | Reactive programming and asynchronous data handling |
| Angular Router | Client-side navigation |
| Angular HttpClient | HTTP requests and API integration |
| Font Awesome | Icons |
| TMDB API | Movie data provider |
| Git & GitHub | Version control and source code hosting |
| GitHub Pages | Static website hosting |

---

## 🏗️ Application Architecture

The application follows Angular's component-based architecture.

### Main Application Areas

- **Components:** Handle the user interface and application views.
- **Services:** Manage API communication and movie data retrieval.
- **Routing:** Handles navigation between application pages.
- **Templates:** Define the structure of each application view.
- **Styling:** Provides responsive layouts and visual consistency.

### Data Flow

1. The user opens a page or searches for a movie.
2. The Angular component requests the required data through a service.
3. The service sends an HTTP request to the TMDB API.
4. TMDB returns the requested movie information.
5. The application displays the retrieved data in the interface.

---

## 📂 Project Structure

```text
MovieApp/
│
├── src/
│   ├── app/
│   │   ├── Components/
│   │   ├── Services/
│   │   │   ├── s-tmdb.service.ts
│   │   │   └── tmdb.service.ts
│   │   ├── app.component.ts
│   │   └── app.routes.ts
│   │
│   ├── assets/
│   ├── index.html
│   ├── main.ts
│   └── styles.css
│
├── angular.json
├── package.json
├── tsconfig.json
└── README.md
```

*Note: The structure above represents the main application areas; individual files and folders may vary depending on the project configuration.*

---

## 🚀 Getting Started

Follow these steps to run MovieApp locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm (included with Node.js)
- Angular CLI

### 1. Clone the Repository

```bash
git clone https://github.com/mohamed-ahmed147/MovieApp.git
```

### 2. Navigate to the Project Directory

```bash
cd MovieApp
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Development Server

```bash
ng serve
```

Alternatively:

```bash
npx ng serve
```

### 5. Open the Application

Navigate to:

```text
http://localhost:4200/
```

The development server automatically reloads the application when source files are changed.

---

## 🎬 TMDB API Integration

MovieApp uses **The Movie Database (TMDB)** to retrieve movie-related information.

TMDB provides the application with access to movie data through REST API endpoints.

Official resources:

- [TMDB Website](https://www.themoviedb.org/)
- [TMDB API Documentation](https://developer.themoviedb.org/docs)
- [TMDB API Getting Started](https://developer.themoviedb.org/docs/getting-started)

### API Configuration

A valid TMDB API key is required for API requests.

For local development:
1. Obtain an API key from TMDB.
2. Configure the key in the application's TMDB service configuration.
3. Make sure the key is valid and the API requests are authorized.

**Security Note:** API keys included in front-end applications are publicly accessible through browser developer tools and downloaded JavaScript files. Never use private server credentials in client-side code. Avoid committing personal API credentials to public repositories.

---

## 📡 Data Provider & Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.

Movie data and images are provided by [The Movie Database (TMDB)](https://www.themoviedb.org/).

For more information, visit the official [TMDB API documentation](https://developer.themoviedb.org/docs).

---

## 🎯 Project Goals

This project demonstrates practical experience with:

- Angular application development.
- TypeScript and component-based architecture.
- REST API consumption and integration.
- Angular services and dependency injection.
- HTTP communication and RxJS.
- Client-side routing.
- Dynamic data rendering.
- Responsive web design.
- Git and GitHub workflows.
- Deploying static Angular applications using GitHub Pages.

---

## 👨‍💻 Developer

**Mohamed Ahmed**

Full-Stack Developer | Angular & .NET

- GitHub: [mohamed-ahmed147](https://github.com/mohamed-ahmed147)
- Repository: [MovieApp](https://github.com/mohamed-ahmed147/MovieApp)

---

## 📄 License

This project was created for learning and development purposes.

Movie data and images are provided by TMDB and remain subject to their respective terms and policies.
