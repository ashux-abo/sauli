# Sauli

Sauli is a web app that keeps a record of the things you lend to others and the things you borrow from them.

## The problem it solves

You lend a charger to a classmate. A friend borrows your book. You borrow money for lunch. A few weeks later, nobody remembers who has what, or when it was supposed to come back. Asking can feel awkward, especially when you are not sure yourself.

Sauli gives you one place to write it down, so you can check what you lent, what you still need to return, and who is involved.

## Built with

1. React for the screens you see and click
2. Rust for the server that handles your requests
3. PostgreSQL for saving your records

## Installation and setup

### What you need first

1. [Git](https://git-scm.com) to download the project
2. [Node.js](https://nodejs.org) (LTS version) to run the React app
3. [Rust](https://rustup.rs) to run the server
4. [PostgreSQL](https://www.postgresql.org/download/) to run the database

### 1. Download the project

```bash
git clone https://github.com/ashux-abo/sauli.git sauli
cd sauli
```

The first line copies the project into a folder named `sauli`. The second line opens that folder.

### 2. Create the database

```bash
createdb sauli
```

This makes an empty PostgreSQL database named `sauli`. If your computer does not recognize the command, create the database using pgAdmin instead.

### Optional: run the database with Docker

Use this instead of installing PostgreSQL and doing step 2. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/), open it, then run this in the `sauli` folder:

```bash
docker compose up db
```

This starts PostgreSQL and creates the `sauli` database using the settings in `compose.yaml`. Keep that terminal open and use a new one for the next steps. Press Ctrl+C to stop it. Your records stay saved for the next run.

In step 3, use this line instead:

```
DATABASE_URL=postgres://postgres:sauli@localhost:5432/sauli
```

The password `sauli` is only for running the project on your own computer.

### 3. Add your database connection

Inside the `api` folder, create a file named `.env` and add this line:

```
DATABASE_URL=postgres://postgres:yourpassword@localhost:5432/sauli
```

This tells the server where the database is. Replace `yourpassword` with your PostgreSQL password. Do not upload this file to GitHub.

### 4. Start the server

```bash
cd api
cargo run
```

The first line opens the server folder. The second line downloads what Rust needs, builds the server, and starts it. The first run can take a few minutes.

### 5. Start the web app

Open a second terminal in the `sauli` folder, so the server keeps running in the first one.

```bash
cd web
npm install
npm run dev
```

The first line opens the web app folder. The second line downloads the packages it needs. The third line starts the app. Open the link shown in your terminal, usually http://localhost:5173.

## License

Sauli is released under the MIT License. See the [LICENSE](LICENSE) file for the full text.
