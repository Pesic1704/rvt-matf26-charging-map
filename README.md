# EV Charger Map of Serbia

Project for the **Cloud Application Development** course at the Faculty of Mathematics, University of Belgrade.

A web application that shows electric vehicle chargers in Serbia on a map. Data comes from [Open Charge Map](https://openchargemap.org), and the AWS environment is emulated locally with MiniStack.

## Features

- Search chargers by town (Latin or Cyrillic, with or without diacritics)
- Data refreshes automatically every 5 minutes
- A popup with details for each charger ("N/A" for unknown values)
- Extension: show all chargers in Serbia
- Extension: markers colored by verification status, with a legend

The user interface is in Serbian.

## Architecture

| Component | Role |
|---|---|
| EventBridge | runs the sync every 5 minutes |
| Lambda `syncChargers` | downloads chargers and writes them to the database |
| DynamoDB | charger table with a `TownIndex` index for search by town |
| Lambda `getChargers` | returns chargers for a town, or all chargers |
| API Gateway | `GET /chargers` route |
| S3 | hosts the web page |

## Project structure

- `serverless.yml`: definition of all AWS resources
- `functions/`: Lambda functions and helper modules
- `web/`: web page (HTML, CSS, JavaScript, Leaflet)
- `scripts/upload-web.js`: uploads the page to S3
- `start.sh`: starts the whole application

## Running the app

You need Docker (with Docker Compose) and an Open Charge Map API key.

1. Clone the repository and open the project folder.
2. Create an account on openchargemap.org and register an application in your profile to get an API key.
3. Create a `.env` file and set your key as `OCM_API_KEY`:

   ```bash
   cp .env.example .env
   ```

4. Start the app:

   ```bash
   ./start.sh
   ```

5. Open the address printed at the end. It looks like this:

   ```
   http://ev-chargers-web-local.s3.localhost:4566/index.html?api=http://<id>.execute-api.localhost:4566
   ```

## API

- `GET /chargers?town=Beograd`: chargers in a town
- `GET /chargers`: all chargers

## Useful commands

```bash
./bin/npm run invoke -- syncChargers   # sync manually
./bin/npm run logs -- syncChargers     # view logs
./bin/npm run url                      # API address
docker compose down                    # shut down
```

After shutting down, run `./start.sh` again and use the new address it prints.

## Limitations

- A charger deleted from Open Charge Map stays in the database, because the sync only adds and updates records.
- A charger with no town and no Belgrade postcode appears only in the all-Serbia view.

## Author

Petar Pešić