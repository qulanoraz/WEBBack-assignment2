require('dotenv').config();
const express = require('express');
const path = require('path');
const fetch = require('node-fetch');

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));

async function safeFetchJson(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

app.get('/api/random-user', async (req, res) => {
  try {
    const data = await safeFetchJson('https://randomuser.me/api/');
    const raw = data.results[0];

    const firstName = raw.name?.first || 'Unknown';
    const lastName = raw.name?.last || 'Unknown';
    const gender = raw.gender || 'Unknown';
    const picture = raw.picture?.large || '';
    const age = raw.dob?.age || null;
    const dob = raw.dob?.date || '';
    const city = raw.location?.city || 'Unknown';
    const country = raw.location?.country || 'Unknown';
    const streetName = raw.location?.street?.name || '';
    const streetNumber = raw.location?.street?.number || '';
    const address = `${streetNumber} ${streetName}`.trim();

    res.json({
      firstName,
      lastName,
      gender,
      picture,
      age,
      dob,
      city,
      country,
      address
    });
  } catch (err) {
    console.error('Error in /api/random-user:', err.message);
    res.status(500).json({ error: 'Failed to fetch random user' });
  }
});

app.get('/api/country-info', async (req, res) => {
  const countryName = req.query.country;
  if (!countryName) {
    return res.status(400).json({ error: 'Country name is required' });
  }

  try {
    const restCountriesKey = process.env.REST_COUNTRIES_KEY || 'demo-key';

    const url = `https://restcountries.com/v3.1/name/${encodeURIComponent(
      countryName
    )}?fullText=false`;

    const data = await safeFetchJson(url, {
      headers: {
        'x-api-key': restCountriesKey
      }
    });

    const country = data[0];

    const name = country?.name?.common || countryName;
    const capital = Array.isArray(country?.capital) ? country.capital[0] : 'Unknown';
    const languagesObj = country?.languages || {};
    const languages = Object.values(languagesObj);
    const currenciesObj = country?.currencies || {};
    const currencyCode = Object.keys(currenciesObj)[0] || 'N/A';
    const currencyName = currenciesObj[currencyCode]?.name || 'N/A';
    const flag = country?.flags?.png || country?.flags?.svg || '';

    res.json({
      name,
      capital,
      languages,
      currency: {
        code: currencyCode,
        name: currencyName
      },
      flag
    });
  } catch (err) {
    console.error('Error in /api/country-info:', err.message);
    res.status(500).json({ error: 'Failed to fetch country info' });
  }
});

app.get('/api/exchange', async (req, res) => {
  const baseCurrency = req.query.currency;
  if (!baseCurrency) {
    return res.status(400).json({ error: 'Currency is required' });
  }

  try {
    const exchangeKey = process.env.EXCHANGE_API_KEY;
    if (!exchangeKey) {
      return res.status(500).json({ error: 'Exchange API key missing on server' });
    }

    const url = `https://v6.exchangerate-api.com/v6/${exchangeKey}/latest/${encodeURIComponent(
      baseCurrency
    )}`;

    const data = await safeFetchJson(url);

    const usdRate = data.conversion_rates?.USD;
    const kztRate = data.conversion_rates?.KZT;

    if (!usdRate || !kztRate) {
      return res.status(500).json({ error: 'Rates for USD or KZT not available' });
    }

    res.json({
      base: baseCurrency,
      usdRate,
      kztRate
    });
  } catch (err) {
    console.error('Error in /api/exchange:', err.message);
    res.status(500).json({ error: 'Failed to fetch exchange rates' });
  }
});

app.get('/api/news', async (req, res) => {
  const countryName = req.query.countryName;
  if (!countryName) {
    return res.status(400).json({ error: 'countryName is required' });
  }

  try {
    const newsKey = process.env.NEWS_API_KEY;
    if (!newsKey) {
      return res.status(500).json({ error: 'News API key missing on server' });
    }

    const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(
      countryName
    )}&language=en&pageSize=5&apiKey=${newsKey}`;

    const data = await safeFetchJson(url);

    const articles = (data.articles || []).map((a) => ({
      title: a.title,
      image: a.urlToImage,
      description: a.description,
      url: a.url
    }));

    res.json({ countryName, articles });
  } catch (err) {
    console.error('Error in /api/news:', err.message);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});