# Sauli

An open-source web app for keeping track of money and items you lend or borrow.

## Why Sauli

You lend a classmate your charger, a friend borrows a book, or you borrow money for lunch. A few weeks later, it is easy to forget who has what and when it was due, and asking can feel awkward when you are not sure yourself.

Sauli keeps those records in one place: what you lent, what you need to return, and who is involved.

## Features

- **Money and item records:** Log what you lent or borrowed, with an optional due date.
- **Dashboard:** See what you are owed, what you owe, your net balance, and records that are due soon or overdue.
- **Filters:** View all open records, only "Owes you", or only "You owe".
- **Friends list:** Add people while creating a record, and remove them after a confirmation.
- **Returns:** Mark a record as returned to close it. It stays saved in the database.
- **Transaction logs:** Review payments, returned money, and returned items from your Profile.
- **Onboarding:** Choose a display name and take a three-step tour after signing up.
- **Privacy:** Your email and password are masked on Profile. Revealing your email requires typing a confirmation phrase.

## Screenshots

### Dashboard

Summary totals and due reminders.

![Sauli dashboard showing summary totals and due reminders](docs/screenshots/dashboard.png)

### Records

Open records shown as cards with the person, amount or item, due date, and a **Returned** switch.

![Home page showing open records as cards with filters](docs/screenshots/home.png)

### Adding a record

Pick an existing friend or add a new one. Hover over a friend to show the delete button.

![Add record modal with the friend picker and entry form](docs/screenshots/add-record.png)

### Removing a friend

Removal requires confirmation. The friend's past records stay in the database but are hidden from your lists.

![Remove friend confirmation dialog](docs/screenshots/remove-friend.png)

### Marking a record as returned

After you confirm, the record moves from your open list to your transaction logs.

![Mark as returned confirmation dialog](docs/screenshots/return-confirm.png)

### Profile

Update your display name and review your transaction logs.

![Profile page with display name form and transaction logs](docs/screenshots/profile.png)

## Tech stack

| Layer    | Technology |
| -------- | ---------- |
| Frontend | React      |
| Backend  | Rust       |
| Database | PostgreSQL |

## Getting started

### Prerequisites

- [Git](https://git-scm.com)
- [Node.js](https://nodejs.org) (LTS version)
- [Rust](https://rustup.rs)
- [PostgreSQL](https://www.postgresql.org/download/) or [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### 1. Clone the repository

```bash
git clone https://github.com/ashux-abo/sauli.git sauli
cd sauli
```

The first command downloads the project into a folder named `sauli`. The second opens that folder.

### 2. Set up the database

Choose one option.

**Option A: Local PostgreSQL**

```bash
createdb sauli
```

This creates an empty database named `sauli`. If the command is not recognized, create the database in pgAdmin instead.

**Option B: Docker**

With Docker Desktop open, run:

```bash
docker compose up db
```

This starts PostgreSQL and creates the `sauli` database using the settings in `docker-compose.yml`. Keep this terminal open and use a new one for the next steps. Press Ctrl+C to stop the database. Your records are kept for the next run.

### 3. Configure the connection

Create a file named `.env` inside the `api` folder. It tells the server where to find the database.

If you chose Option A, add this line and replace `yourpassword` with your PostgreSQL password:

```
DATABASE_URL=postgres://postgres:yourpassword@localhost:5432/sauli
```

If you chose Option B, add this line:

```
DATABASE_URL=postgres://postgres:saulipassword@localhost:5432/sauli
```

The `saulipassword` value is for local development only. Do not commit your `.env` file.

### 4. Start the server

From the `sauli` folder:

```bash
cd api
cargo run
```

The first command opens the server folder. The second downloads the dependencies, builds the server, and starts it. The first run can take a few minutes.

### 5. Start the web app

Open a second terminal in the `sauli` folder and keep the server running.

```bash
cd web
npm install
npm run dev
```

The first command opens the web app folder, the second installs its packages, and the third starts the app. Open the link shown in your terminal, usually http://localhost:5173.

## Credits

Onboarding illustrations are from [Open Doodles](https://www.opendoodles.com/) by [Pablo Stanley](https://pablostanley.com/), released under CC0 1.0. See [`web/public/illustrations/LICENSE.md`](web/public/illustrations/LICENSE.md).

## License

Released under the MIT License. See [LICENSE](LICENSE) for details.
