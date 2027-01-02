# Sauli

Sauli is a web app that keeps a record of the things you lend to others and the things you borrow from them.

## The problem it solves

You lend a charger to a classmate. A friend borrows your book. You borrow money for lunch. A few weeks later, nobody remembers who has what, or when it was supposed to come back. Asking can feel awkward, especially when you are not sure yourself.

Sauli gives you one place to write it down, so you can check what you lent, what you still need to return, and who is involved.

Each person has their own account, chooses what Sauli should call them during a short onboarding, and only sees their own records.

## Features

- **Personal accounts** — create an account with email and password; people, entries, payments, and returns are private to that account.
- **Track money and items** — record whether you lent or borrowed, for how much or what item, and an optional due date.
- **See what needs attention** — the dashboard shows how much you're owed, how much you owe, your net balance, and records that are due soon or overdue.
- **Filter your records** — switch between all, "Owes you", and "You owe" on the Home page.
- **Manage friends** — add people as you create a record, and remove them from your friend list with a confirmation dialog.
- **Mark records as returned** — confirm a return and the record leaves your open list, while staying saved in the database.
- **Transaction logs** — Profile keeps a history of money and items returned, plus payments recorded in the database.
- **Three-step onboarding** — after signing up, choose what Sauli should call you for your dashboard greeting and profile, see how tracking works, and review your privacy before opening the dashboard.
- **Private account details** — Profile masks your email and password. Revealing your email requires typing a confirmation phrase, and updating your details asks for confirmation first.
- **Stored in PostgreSQL** — people, entries, returns, and payments persist even after you refresh or come back later.

## Screenshots

### Three-step onboarding

After registering with email and password, new users choose what Sauli should call them, see how tracking works, and review how their account stays private before opening the dashboard.

![Sauli onboarding asking what the user wants to be called, with an illustration](docs/screenshots/onboarding.png)

### Dashboard

An at-a-glance view of what you're owed, what you owe, your net balance, and the records that are due soon or overdue.

![Sauli dashboard showing summary totals and due reminders](docs/screenshots/dashboard.png)

### Home — records

Your open records, filterable by direction. Each card shows the person, amount or item, due date, and a **Returned** switch.

![Home page showing open records as cards with filters](docs/screenshots/home.png)

### Adding a record and managing friends

The **Add record** modal lets you pick an existing friend or add a new one. Hovering over a friend reveals a delete button for removing them from your list.

![Add record modal with the friend picker and entry form](docs/screenshots/add-record.png)

### Removing a friend

Clicking the delete button on a friend opens a confirmation dialog before removing them. Their past records stay in the database but are hidden from your lists.

![Remove friend confirmation dialog](docs/screenshots/remove-friend.png)

### Marking a record as returned

Selecting **Returned** opens a confirmation dialog. Confirming updates the record in the database, removes it from the open records list, and adds it to your transaction logs.

![Mark as returned confirmation dialog](docs/screenshots/return-confirm.png)

### Profile, account details, and transaction logs

Update your username, reveal or edit your masked email, set a new password, and review payments, returned money, and returned items in the transaction log.

![Profile page showing username, masked account details, and transaction logs](docs/screenshots/profile.png)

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

This starts PostgreSQL and creates the `sauli` database using the settings in `docker-compose.yml`. Keep that terminal open and use a new one for the next steps. Press Ctrl+C to stop it. Your records stay saved for the next run.

In step 3, use this line instead:

```
DATABASE_URL=postgres://postgres:saulipassword@localhost:5432/sauli
```

The password `saulipassword` is only for running the project on your own computer.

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

## Credits

Onboarding illustrations are from [Open Doodles](https://www.opendoodles.com/) by [Pablo Stanley](https://pablostanley.com/), released under CC0 1.0. See [`web/public/illustrations/LICENSE.md`](web/public/illustrations/LICENSE.md).

## License

Sauli is released under the MIT License. See the [LICENSE](LICENSE) file for the full text.
