# AI Presentation Generator
Needs Java 17+, Maven, Node.js and a running MySQL server.

Terminal 1 (backend, port 8080):
    cd backend
    $env:GROQ_API_KEY="your_key"
    $env:DB_PASSWORD="your_mysql_password"
    mvn spring-boot:run

Terminal 2 (frontend, port 5173):
    cd frontend
    npm install
    npm run dev
