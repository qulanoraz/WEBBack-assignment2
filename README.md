Assignment 2 – API Project

This project is a small full‑stack web application built with Node.js and Express. It shows a random user and related information (country details, exchange rates, and news headlines) using several public APIs. All business logic is implemented in the main server file (server.js), and the frontend only displays the data returned from the backend.

1. Project structure
   
assignment2/

├─ server.js          # core JS file with all logic

├─ package.json

├─ .env               # API keys (not committed to Git)

└─ public/

   ├─ index.html      # simple UI, static file
   
   └─ main.js         # frontend JS that calls backend endpoints

​

2. Setup instructions
   
- Install Node.js and npm

Make sure Node.js is installed (node -v, npm -v in terminal).

- Install dependencies

npm install

Main dependencies:

express – web server framework

node-fetch – HTTP client used to call external APIs from the backend

dotenv – loads API keys from .env file into process.env


- Create .env file

In the project root create .env:

REST_COUNTRIES_KEY=some-secret-value
EXCHANGE_API_KEY=YOUR_EXCHANGERATE_API_KEY_HERE
NEWS_API_KEY=YOUR_NEWSAPI_ORG_KEY_HERE


- Run the server

  node server.js



3. Features and API usage
3.1 Random User Generator API
External API: https://randomuser.me/api/.
​

Backend route: GET /api/random-user

Logic (in server.js):

The server sends a request to Random User API using node-fetch.

From the response, the server extracts only required fields:

First name, last name

Gender

Profile picture URL

Age and date of birth

City, country

Full street address (street number + street name)
​

The backend returns a cleaned JSON object to the frontend.

Frontend (main.js):

When the user clicks the “Get Random User” button, the browser calls /api/random-user.

The response is rendered in a user card (image and labeled fields). No business logic is in HTML.

3.2 REST Countries API
External API: REST Countries https://restcountries.com/v3.1/name/{country}.
​

Backend route: GET /api/country-info?country=COUNTRY_NAME

Logic:

The server receives the country name from query string (it comes from the random user’s country).

The server calls REST Countries and reads the response.

It extracts and returns only:

Country name

Capital city

Official language(s)

Currency code and currency name

URL of national flag image
​

The request uses a header with a key from process.env.REST_COUNTRIES_KEY to demonstrate usage of an API key stored in an environment variable.
​

Frontend:

After the random user is loaded, the client calls /api/country-info with that country name and shows the result in a separate “Country Info” card (including the flag image).

3.3 Exchange Rate API
External API: ExchangeRate‑API https://www.exchangerate-api.com/.
​

Backend route: GET /api/exchange?currency=CURRENCY_CODE

Logic:

The server reads the base currency (for example EUR) from query string.

It calls ExchangeRate‑API using the key EXCHANGE_API_KEY from .env.

From the response it reads conversion rates for:

USD (United States Dollar)

KZT (Kazakhstani Tenge)
​

It returns a small JSON object like:

base – base currency

usdRate – value of 1 base in USD

kztRate – value of 1 base in KZT

Example output: 1 EUR = 1.08 USD, 1 EUR = 495.20 KZT (numbers depend on real API).
​

Frontend:

After receiving country info, the client extracts the country’s main currency code and calls /api/exchange.

The result is displayed in the “Exchange Rates” card under the country information.

3.4 News API
External API: NewsAPI.org https://newsapi.org/.
​

Backend route: GET /api/news?countryName=COUNTRY_NAME

Logic:

The server reads countryName from query string.

It calls NewsAPI /v2/everything with query containing the country name, language en, and pageSize=5.

It uses the key from NEWS_API_KEY environment variable.

The server filters and returns an array of at most 5 news objects, each with:

Headline title

Image URL (if available)

Short description

Source URL to full article
​

Frontend:

After exchange rates are loaded, the client calls /api/news and shows the articles as simple cards with title, image, description and a link.

4. How the data flows
User clicks “Get Random User” in the browser.

Frontend requests /api/random-user → backend calls Random User API → cleaned user data is returned and displayed.

Using user.country, frontend calls /api/country-info.

From country info, frontend gets currency.code and calls /api/exchange.

Using the same country name, frontend calls /api/news.

All results are shown on the page in separate sections (user, country, exchange rates, news).

All external APIs are called only on the server side; the browser never sees the real API keys and only receives prepared JSON from Express.
​
